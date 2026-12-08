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
class FrontendAgentServiceTest {

    private static final String ARCHITECTURE_OUTPUT =
            "Architecture proposal output:\n"
                    + "The application uses a dashboard and REST API.";

    @Mock
    private AiService aiService;

    @Mock
    private AgentLogRepository agentLogRepository;

    @Mock
    private WorkflowTaskRepository workflowTaskRepository;

    private WorkflowRun workflowRun;
    private WorkflowTask architectureTask;
    private WorkflowTask frontendTask;

    @BeforeEach
    void setUp() {
        Project project = new Project(
                "Internship platform",
                "Students discover internships and track applications.",
                new User()
        );
        workflowRun = new WorkflowRun(project);
        workflowRun.setId(UUID.randomUUID());

        architectureTask = task(
                TaskStage.ARCHITECTURE,
                TaskStatus.COMPLETED
        );
        frontendTask = task(TaskStage.FRONTEND, TaskStatus.RUNNING);
    }

    @Test
    void validInputUsesBothSourcesRequestsAllSectionsAndPersistsInfo() {
        stubArchitectureOutput();
        when(aiService.generate(any(), eq(GenerationCapability.FRONTEND))).thenReturn("A frontend plan");

        assertEquals("A frontend plan", service().execute(frontendTask));

        ArgumentCaptor<String> promptCaptor = ArgumentCaptor.forClass(
                String.class
        );
        verify(aiService).generate(promptCaptor.capture(), eq(GenerationCapability.FRONTEND));
        String prompt = promptCaptor.getValue();
        assertTrue(prompt.contains(
                "Students discover internships and track applications."
        ));
        assertTrue(prompt.contains(
                "The application uses a dashboard and REST API."
        ));
        List<String> sections = List.of(
                "1. Frontend Architecture / Overall UI Structure",
                "2. Page / Screen Structure",
                "3. Component Hierarchy",
                "4. Component Responsibilities",
                "5. User Interaction Flows",
                "6. State Management",
                "7. API Integration Requirements",
                "8. Authentication / Authorization UI Considerations",
                "9. Form / Validation Requirements",
                "10. Loading / Error / Empty States",
                "11. Responsive Design Considerations",
                "12. Accessibility Considerations",
                "13. Technology / Implementation Recommendations",
                "14. Assumptions / Open Questions"
        );
        sections.forEach(section -> assertTrue(prompt.contains(section)));

        ArgumentCaptor<AgentLog> logCaptor = ArgumentCaptor.forClass(
                AgentLog.class
        );
        verify(agentLogRepository).save(logCaptor.capture());
        assertEquals(LogLevel.INFO, logCaptor.getValue().getLevel());
        assertEquals(frontendTask, logCaptor.getValue().getWorkflowTask());
    }

    @Test
    void blankAiOutputIsRejectedAndLoggedAsError() {
        stubArchitectureOutput();
        when(aiService.generate(any(), eq(GenerationCapability.FRONTEND))).thenReturn("  ");

        assertThrows(
                IllegalStateException.class,
                () -> service().execute(frontendTask)
        );

        verifyErrorLog();
    }

    @Test
    void aiFailureIsLoggedAndPropagated() {
        stubArchitectureOutput();
        RuntimeException failure = new RuntimeException("provider unavailable");
        when(aiService.generate(any(), eq(GenerationCapability.FRONTEND))).thenThrow(failure);

        assertEquals(
                failure,
                assertThrows(
                        RuntimeException.class,
                        () -> service().execute(frontendTask)
                )
        );

        verifyErrorLog();
    }

    @Test
    void blankProjectDescriptionIsRejectedWithoutCallingAi() {
        frontendTask.getWorkflowRun().getProject().setDescription(" ");

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(frontendTask)
        );

        verify(aiService, never()).generate(any(), eq(GenerationCapability.FRONTEND));
    }

    @Test
    void missingArchitectureTaskIsRejectedWithoutCallingAi() {
        when(workflowTaskRepository.findByWorkflowRunIdAndStage(
                workflowRun.getId(),
                TaskStage.ARCHITECTURE
        )).thenReturn(Optional.empty());

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(frontendTask)
        );

        verify(aiService, never()).generate(any(), eq(GenerationCapability.FRONTEND));
        verifyErrorLog();
    }

    @Test
    void blankArchitectureOutputIsRejectedWithoutCallingAi() {
        when(workflowTaskRepository.findByWorkflowRunIdAndStage(
                workflowRun.getId(),
                TaskStage.ARCHITECTURE
        )).thenReturn(Optional.of(architectureTask));
        when(agentLogRepository.findByWorkflowTaskIdOrderByTimestampAsc(
                architectureTask.getId()
        )).thenReturn(List.of(new AgentLog(
                null,
                architectureTask,
                LogLevel.INFO,
                "Architecture proposal output:\n "
        )));

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(frontendTask)
        );

        verify(aiService, never()).generate(any(), eq(GenerationCapability.FRONTEND));
        verifyErrorLog();
    }

    @Test
    void invalidTaskStageIsRejected() {
        frontendTask.setStage(TaskStage.ARCHITECTURE);

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(frontendTask)
        );

        verify(aiService, never()).generate(any(), eq(GenerationCapability.FRONTEND));
    }

    @Test
    void invalidTaskStatusIsRejected() {
        frontendTask.setStatus(TaskStatus.WAITING);

        assertThrows(
                IllegalStateException.class,
                () -> service().execute(frontendTask)
        );

        verify(aiService, never()).generate(any(), eq(GenerationCapability.FRONTEND));
    }

    private void stubArchitectureOutput() {
        when(workflowTaskRepository.findByWorkflowRunIdAndStage(
                eq(workflowRun.getId()),
                eq(TaskStage.ARCHITECTURE)
        )).thenReturn(Optional.of(architectureTask));
        when(agentLogRepository.findByWorkflowTaskIdOrderByTimestampAsc(
                architectureTask.getId()
        )).thenReturn(List.of(new AgentLog(
                null,
                architectureTask,
                LogLevel.INFO,
                ARCHITECTURE_OUTPUT
        )));
    }

    private void verifyErrorLog() {
        ArgumentCaptor<AgentLog> logCaptor = ArgumentCaptor.forClass(
                AgentLog.class
        );
        verify(agentLogRepository).save(logCaptor.capture());
        assertEquals(LogLevel.ERROR, logCaptor.getValue().getLevel());
        assertEquals(frontendTask, logCaptor.getValue().getWorkflowTask());
    }

    private WorkflowTask task(TaskStage stage, TaskStatus status) {
        WorkflowTask task = new WorkflowTask(workflowRun, stage);
        task.setId(UUID.randomUUID());
        task.setStatus(status);
        return task;
    }

    private FrontendAgentService service() {
        return new FrontendAgentService(
                aiService,
                agentLogRepository,
                workflowTaskRepository
        );
    }
}
