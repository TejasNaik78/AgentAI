package com.solaraith.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.solaraith.backend.entity.AgentLog;
import com.solaraith.backend.entity.LogLevel;
import com.solaraith.backend.entity.Project;
import com.solaraith.backend.entity.TaskStage;
import com.solaraith.backend.entity.TaskStatus;
import com.solaraith.backend.entity.User;
import com.solaraith.backend.entity.WorkflowRun;
import com.solaraith.backend.entity.WorkflowTask;
import com.solaraith.backend.repository.AgentLogRepository;
import com.solaraith.backend.repository.WorkflowTaskRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ArchitectureAgentServiceTest {

    @Mock
    private AiService aiService;

    @Mock
    private AgentLogRepository agentLogRepository;

    @Mock
    private WorkflowTaskRepository workflowTaskRepository;

    private Project project;
    private WorkflowRun workflowRun;
    private WorkflowTask requirementTask;
    private WorkflowTask architectureTask;

    @BeforeEach
    void setUp() {
        project = new Project(
                "Internship platform",
                "Students can discover internships and track applications.",
                new User()
        );

        workflowRun = new WorkflowRun(project);
        workflowRun.setId(UUID.randomUUID());

        requirementTask = new WorkflowTask(
                workflowRun,
                TaskStage.REQUIREMENT
        );
        requirementTask.setId(UUID.randomUUID());
        requirementTask.setStatus(TaskStatus.COMPLETED);

        architectureTask = new WorkflowTask(
                workflowRun,
                TaskStage.ARCHITECTURE
        );
        architectureTask.setId(UUID.randomUUID());
        architectureTask.setStatus(TaskStatus.RUNNING);
    }

    @Test
    void executeCallsAiServiceWithRequirementOutputAndPersistsResult() {
        stubRequirementOutput();
        when(aiService.generate(any(), eq(GenerationCapability.ARCHITECTURE))).thenReturn(
                "1. Architecture Overview\n- Modular platform"
        );

        String output = service().execute(architectureTask);

        assertEquals(
                "1. Architecture Overview\n- Modular platform",
                output
        );
        ArgumentCaptor<String> promptCaptor = ArgumentCaptor.forClass(
                String.class
        );
        verify(aiService).generate(promptCaptor.capture(), eq(GenerationCapability.ARCHITECTURE));
        assertTrue(promptCaptor.getValue().contains("Discover internships"));
        assertTrue(promptCaptor.getValue().contains("API base path: /api"));
        assertTrue(promptCaptor.getValue().contains("Backend origin: http://localhost:8080"));
        assertTrue(promptCaptor.getValue().contains("component/data-flow summary"));
        assertTrue(promptCaptor.getValue().contains("at most 160 words"));

        ArgumentCaptor<AgentLog> logCaptor = ArgumentCaptor.forClass(
                AgentLog.class
        );
        verify(agentLogRepository).save(logCaptor.capture());
        assertEquals(LogLevel.INFO, logCaptor.getValue().getLevel());
        assertEquals(TaskStatus.RUNNING, architectureTask.getStatus());
    }

    @Test
    void executeRejectsMissingRequirementOutput() {
        when(workflowTaskRepository.findByWorkflowRunIdAndStage(
                workflowRun.getId(),
                TaskStage.REQUIREMENT
        )).thenReturn(Optional.empty());

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(architectureTask)
        );

        verify(aiService, never()).generate(any(), eq(GenerationCapability.ARCHITECTURE));
        verify(agentLogRepository, never()).save(any());
    }

    @Test
    void executeRejectsBlankRequirementOutput() {
        when(workflowTaskRepository.findByWorkflowRunIdAndStage(
                workflowRun.getId(),
                TaskStage.REQUIREMENT
        )).thenReturn(Optional.of(requirementTask));
        when(agentLogRepository.findByWorkflowTaskIdOrderByTimestampAsc(
                requirementTask.getId()
        )).thenReturn(List.of(new AgentLog(
                null,
                requirementTask,
                LogLevel.INFO,
                "Requirement analysis output:\n "
        )));

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(architectureTask)
        );

        verify(aiService, never()).generate(any(), eq(GenerationCapability.ARCHITECTURE));
        verify(agentLogRepository, never()).save(any());
    }

    @Test
    void executeRejectsBlankProjectContext() {
        project.setDescription(" ");

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(architectureTask)
        );

        verify(aiService, never()).generate(any(), eq(GenerationCapability.ARCHITECTURE));
        verify(workflowTaskRepository, never())
                .findByWorkflowRunIdAndStage(any(), any());
    }

    @Test
    void executeRejectsWrongStage() {
        architectureTask.setStage(TaskStage.REQUIREMENT);

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(architectureTask)
        );

        verify(aiService, never()).generate(any(), eq(GenerationCapability.ARCHITECTURE));
    }

    @Test
    void executeRejectsTaskThatIsNotRunning() {
        architectureTask.setStatus(TaskStatus.WAITING);

        assertThrows(
                IllegalStateException.class,
                () -> service().execute(architectureTask)
        );

        verify(aiService, never()).generate(any(), eq(GenerationCapability.ARCHITECTURE));
    }

    @Test
    void executeLogsAndPropagatesAiServiceFailure() {
        stubRequirementOutput();
        RuntimeException failure = new RuntimeException("provider unavailable");
        when(aiService.generate(any(), eq(GenerationCapability.ARCHITECTURE))).thenThrow(failure);

        assertEquals(
                failure,
                assertThrows(
                        RuntimeException.class,
                        () -> service().execute(architectureTask)
                )
        );

        ArgumentCaptor<AgentLog> logCaptor = ArgumentCaptor.forClass(
                AgentLog.class
        );
        verify(agentLogRepository).save(logCaptor.capture());
        assertEquals(LogLevel.ERROR, logCaptor.getValue().getLevel());
        assertEquals(TaskStatus.RUNNING, architectureTask.getStatus());
    }

    @Test
    void executeRejectsBlankGeneratedOutputAndLogsFailure() {
        stubRequirementOutput();
        when(aiService.generate(any(), eq(GenerationCapability.ARCHITECTURE))).thenReturn(" \n ");

        assertThrows(
                IllegalStateException.class,
                () -> service().execute(architectureTask)
        );

        ArgumentCaptor<AgentLog> logCaptor = ArgumentCaptor.forClass(
                AgentLog.class
        );
        verify(agentLogRepository).save(logCaptor.capture());
        assertEquals(LogLevel.ERROR, logCaptor.getValue().getLevel());
    }

    private void stubRequirementOutput() {
        when(workflowTaskRepository.findByWorkflowRunIdAndStage(
                eq(workflowRun.getId()),
                eq(TaskStage.REQUIREMENT)
        )).thenReturn(Optional.of(requirementTask));
        when(agentLogRepository.findByWorkflowTaskIdOrderByTimestampAsc(
                requirementTask.getId()
        )).thenReturn(List.of(new AgentLog(
                null,
                requirementTask,
                LogLevel.INFO,
                "Requirement analysis output:\n"
                        + "1. Functional Requirements\n"
                        + "- Discover internships"
        )));
    }

    private ArchitectureAgentService service() {
        return new ArchitectureAgentService(
                aiService,
                agentLogRepository,
                workflowTaskRepository
        );
    }
}
