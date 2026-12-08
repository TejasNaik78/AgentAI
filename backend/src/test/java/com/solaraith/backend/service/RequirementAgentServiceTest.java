package com.solaraith.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.UUID;

import com.solaraith.backend.entity.AgentLog;
import com.solaraith.backend.entity.Project;
import com.solaraith.backend.entity.TaskStage;
import com.solaraith.backend.entity.TaskStatus;
import com.solaraith.backend.entity.User;
import com.solaraith.backend.entity.WorkflowRun;
import com.solaraith.backend.entity.WorkflowTask;
import com.solaraith.backend.repository.AgentLogRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class RequirementAgentServiceTest {

    @Mock
    private AiService aiService;

    @Mock
    private AgentLogRepository agentLogRepository;

    private Project project;
    private WorkflowTask task;

    @BeforeEach
    void setUp() {
        project = new Project(
                "Internship platform",
                "Students can discover internships and track applications.",
                new User()
        );

        WorkflowRun workflowRun = new WorkflowRun(project);
        workflowRun.setId(UUID.randomUUID());

        task = new WorkflowTask(workflowRun, TaskStage.REQUIREMENT);
        task.setId(UUID.randomUUID());
        task.setStatus(TaskStatus.RUNNING);
    }

    @Test
    void executeCallsAiServiceAndPersistsGeneratedOutput() {
        when(aiService.generate(any(), eq(GenerationCapability.REQUIREMENTS))).thenReturn(
                "1. Functional Requirements\n- Discover internships"
        );

        String output = service().execute(task);

        assertEquals(
                "1. Functional Requirements\n- Discover internships",
                output
        );
        verify(aiService).generate(argThat(prompt ->
                prompt.contains(project.getName())
                        && prompt.contains(project.getDescription())
                        && prompt.contains("1. Functional Requirements")
                        && prompt.contains("2. Non-Functional Requirements")
                        && prompt.contains("3. Actors / Users")
                        && prompt.contains("4. Core Use Cases")
                        && prompt.contains("5. Business Rules / Constraints")
                        && prompt.contains("6. Assumptions")
                        && prompt.contains("7. Acceptance Criteria")
                        && prompt.contains(
                                "8. Ambiguities / Missing Information"
                        )
        ), eq(GenerationCapability.REQUIREMENTS));
        ArgumentCaptor<AgentLog> logCaptor = ArgumentCaptor.forClass(
                AgentLog.class
        );
        verify(agentLogRepository).save(logCaptor.capture());
        assertEquals("INFO", logCaptor.getValue().getLevel().name());
        assertEquals(
                TaskStatus.RUNNING,
                task.getStatus()
        );
    }

    @Test
    void executeRejectsBlankDescriptionWithoutCallingAiService() {
        project.setDescription(" ");

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(task)
        );

        verify(aiService, never()).generate(any(), eq(GenerationCapability.REQUIREMENTS));
        verify(agentLogRepository, never()).save(any());
    }

    @Test
    void executeLogsAndPropagatesAiServiceFailure() {
        RuntimeException failure = new RuntimeException("provider unavailable");
        when(aiService.generate(any(), eq(GenerationCapability.REQUIREMENTS))).thenThrow(failure);

        assertEquals(
                failure,
                assertThrows(
                        RuntimeException.class,
                        () -> service().execute(task)
                )
        );

        ArgumentCaptor<AgentLog> logCaptor = ArgumentCaptor.forClass(
                AgentLog.class
        );
        verify(agentLogRepository).save(logCaptor.capture());
        assertEquals("ERROR", logCaptor.getValue().getLevel().name());
        assertEquals("REQUIREMENTS_AGENT", logCaptor.getValue().getFailureCategory());
        assertEquals(TaskStatus.RUNNING, task.getStatus());
    }

    @Test
    void executeRejectsBlankGeneratedOutputAndLogsFailure() {
        when(aiService.generate(any(), eq(GenerationCapability.REQUIREMENTS))).thenReturn(" \n ");

        assertThrows(
                IllegalStateException.class,
                () -> service().execute(task)
        );

        ArgumentCaptor<AgentLog> logCaptor = ArgumentCaptor.forClass(
                AgentLog.class
        );
        verify(agentLogRepository).save(logCaptor.capture());
        assertEquals("ERROR", logCaptor.getValue().getLevel().name());
    }

    @Test
    void executeRejectsTaskThatIsNotRunningRequirementTask() {
        task.setStatus(TaskStatus.WAITING);

        assertThrows(
                IllegalStateException.class,
                () -> service().execute(task)
        );

        verify(aiService, never()).generate(any(), eq(GenerationCapability.REQUIREMENTS));
    }

    private RequirementAgentService service() {
        return new RequirementAgentService(
                aiService,
                agentLogRepository
        );
    }
}
