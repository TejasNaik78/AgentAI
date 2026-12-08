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
class BackendAgentServiceTest {

    private static final String ARCHITECTURE_OUTPUT =
            "Architecture proposal output:\n"
                    + "The system uses REST services and PostgreSQL.";
    private static final String FRONTEND_OUTPUT =
            "Frontend implementation specification output:\n"
                    + "The UI uses dashboard screens and API clients.";

    @Mock
    private AiService aiService;
    @Mock
    private AgentLogRepository agentLogRepository;
    @Mock
    private WorkflowTaskRepository workflowTaskRepository;

    private WorkflowRun workflowRun;
    private WorkflowTask architectureTask;
    private WorkflowTask frontendTask;
    private WorkflowTask backendTask;

    @BeforeEach
    void setUp() {
        Project project = new Project(
                "Solaraith",
                "Users manage software projects and run AI workflows.",
                new User()
        );
        workflowRun = new WorkflowRun(project);
        workflowRun.setId(UUID.randomUUID());
        architectureTask = task(TaskStage.ARCHITECTURE);
        frontendTask = task(TaskStage.FRONTEND);
        backendTask = task(TaskStage.BACKEND);
        backendTask.setStatus(TaskStatus.RUNNING);
    }

    @Test
    void validInputUsesAllContextRequestsConcisePlanAndPersistsInfo() {
        stubPrerequisites();
        when(aiService.generate(any(), eq(GenerationCapability.BACKEND))).thenReturn("A backend plan");

        assertEquals("A backend plan", service().execute(backendTask));

        ArgumentCaptor<String> prompt = ArgumentCaptor.forClass(String.class);
        verify(aiService).generate(prompt.capture(), eq(GenerationCapability.BACKEND));
        String value = prompt.getValue();
        String normalizedPrompt = value.replaceAll("\\s+", " ");
        assertTrue(value.contains(
                "Users manage software projects and run AI workflows."
        ));
        assertTrue(value.contains(
                "The system uses REST services and PostgreSQL."
        ));
        assertTrue(value.contains(
                "The UI uses dashboard screens and API clients."
        ));
        assertTrue(normalizedPrompt.contains("maximum 100 words"));
        assertTrue(normalizedPrompt.contains("API operations, validation and authentication, persistence, errors, and open assumptions"));

        ArgumentCaptor<AgentLog> log = ArgumentCaptor.forClass(AgentLog.class);
        verify(agentLogRepository).save(log.capture());
        assertEquals(LogLevel.INFO, log.getValue().getLevel());
        assertEquals(backendTask, log.getValue().getWorkflowTask());
    }

    @Test
    void blankProjectContextIsRejected() {
        backendTask.getWorkflowRun().getProject().setDescription(" ");

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(backendTask)
        );
        verify(aiService, never()).generate(any(), eq(GenerationCapability.BACKEND));
    }

    @Test
    void missingArchitectureOutputIsRejectedAndLogged() {
        when(workflowTaskRepository.findByWorkflowRunIdAndStage(
                workflowRun.getId(), TaskStage.ARCHITECTURE
        )).thenReturn(Optional.empty());

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(backendTask)
        );
        verify(aiService, never()).generate(any(), eq(GenerationCapability.BACKEND));
        verifyErrorLog();
    }

    @Test
    void blankArchitectureOutputIsRejectedAndLogged() {
        stubTaskOutput(
                architectureTask,
                TaskStage.ARCHITECTURE,
                "Architecture proposal output:\n "
        );

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(backendTask)
        );
        verify(aiService, never()).generate(any(), eq(GenerationCapability.BACKEND));
        verifyErrorLog();
    }

    @Test
    void missingFrontendOutputIsRejectedAndLogged() {
        stubArchitectureOutput();
        when(workflowTaskRepository.findByWorkflowRunIdAndStage(
                workflowRun.getId(), TaskStage.FRONTEND
        )).thenReturn(Optional.empty());

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(backendTask)
        );
        verify(aiService, never()).generate(any(), eq(GenerationCapability.BACKEND));
        verifyErrorLog();
    }

    @Test
    void blankFrontendOutputIsRejectedAndLogged() {
        stubArchitectureOutput();
        stubTaskOutput(
                frontendTask,
                TaskStage.FRONTEND,
                "Frontend implementation specification output:\n "
        );

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(backendTask)
        );
        verify(aiService, never()).generate(any(), eq(GenerationCapability.BACKEND));
        verifyErrorLog();
    }

    @Test
    void blankAiOutputIsRejectedAndLogged() {
        stubPrerequisites();
        when(aiService.generate(any(), eq(GenerationCapability.BACKEND))).thenReturn(" ");

        assertThrows(
                IllegalStateException.class,
                () -> service().execute(backendTask)
        );
        verifyErrorLog();
    }

    @Test
    void aiFailureIsLoggedAndPropagated() {
        stubPrerequisites();
        RuntimeException failure = new RuntimeException("provider unavailable");
        when(aiService.generate(any(), eq(GenerationCapability.BACKEND))).thenThrow(failure);

        assertEquals(
                failure,
                assertThrows(
                        RuntimeException.class,
                        () -> service().execute(backendTask)
                )
        );
        verifyErrorLog();
    }

    @Test
    void invalidTaskStateIsRejected() {
        backendTask.setStatus(TaskStatus.WAITING);

        assertThrows(
                IllegalStateException.class,
                () -> service().execute(backendTask)
        );
        verify(aiService, never()).generate(any(), eq(GenerationCapability.BACKEND));
    }

    private void stubPrerequisites() {
        stubArchitectureOutput();
        stubTaskOutput(
                frontendTask,
                TaskStage.FRONTEND,
                FRONTEND_OUTPUT
        );
    }

    private void stubArchitectureOutput() {
        stubTaskOutput(
                architectureTask,
                TaskStage.ARCHITECTURE,
                ARCHITECTURE_OUTPUT
        );
    }

    private void stubTaskOutput(
            WorkflowTask sourceTask,
            TaskStage stage,
            String message
    ) {
        when(workflowTaskRepository.findByWorkflowRunIdAndStage(
                eq(workflowRun.getId()), eq(stage)
        )).thenReturn(Optional.of(sourceTask));
        when(agentLogRepository.findByWorkflowTaskIdOrderByTimestampAsc(
                sourceTask.getId()
        )).thenReturn(List.of(new AgentLog(
                null, sourceTask, LogLevel.INFO, message
        )));
    }

    private void verifyErrorLog() {
        ArgumentCaptor<AgentLog> log = ArgumentCaptor.forClass(AgentLog.class);
        verify(agentLogRepository).save(log.capture());
        assertEquals(LogLevel.ERROR, log.getValue().getLevel());
        assertEquals(backendTask, log.getValue().getWorkflowTask());
    }

    private WorkflowTask task(TaskStage stage) {
        WorkflowTask task = new WorkflowTask(workflowRun, stage);
        task.setId(UUID.randomUUID());
        task.setStatus(TaskStatus.COMPLETED);
        return task;
    }

    private BackendAgentService service() {
        return new BackendAgentService(
                aiService,
                agentLogRepository,
                workflowTaskRepository
        );
    }
}
