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
class DatabaseAgentServiceTest {

    private static final String ARCHITECTURE_OUTPUT =
            "Architecture proposal output:\n"
                    + "The system uses REST services and PostgreSQL.";
    private static final String BACKEND_OUTPUT =
            "Backend implementation plan output:\n"
                    + "The backend exposes project APIs.";

    @Mock
    private AiService aiService;
    @Mock
    private AgentLogRepository agentLogRepository;
    @Mock
    private WorkflowTaskRepository workflowTaskRepository;

    private WorkflowRun workflowRun;
    private WorkflowTask architectureTask;
    private WorkflowTask backendTask;
    private WorkflowTask databaseTask;

    @BeforeEach
    void setUp() {
        Project project = new Project(
                "Solaraith",
                "Users manage software projects and run AI workflows.",
                new User()
        );
        workflowRun = new WorkflowRun(project);
        workflowRun.setId(UUID.randomUUID());
        architectureTask = task(
                TaskStage.ARCHITECTURE,
                TaskStatus.COMPLETED
        );
        backendTask = task(TaskStage.BACKEND, TaskStatus.COMPLETED);
        databaseTask = task(TaskStage.DATABASE, TaskStatus.RUNNING);
    }

    @Test
    void validInputUsesAllContextRequestsConcisePlanAndPersistsInfo() {
        stubPrerequisites();
        when(aiService.generate(any(), eq(GenerationCapability.DATABASE))).thenReturn("A database design plan");

        assertEquals(
                "A database design plan",
                service().execute(databaseTask)
        );

        ArgumentCaptor<String> prompt = ArgumentCaptor.forClass(String.class);
        verify(aiService).generate(prompt.capture(), eq(GenerationCapability.DATABASE));
        String value = prompt.getValue();
        String normalizedPrompt = value.replaceAll("\\s+", " ");
        assertTrue(value.contains(
                "Users manage software projects and run AI workflows."
        ));
        assertTrue(value.contains(
                "The system uses REST services and PostgreSQL."
        ));
        assertTrue(value.contains(
                "The backend exposes project APIs."
        ));
        assertTrue(normalizedPrompt.contains("maximum 80 words"));
        assertTrue(normalizedPrompt.contains("only tables and columns required by explicit project operations"));
        assertTrue(normalizedPrompt.contains("tables/relationships, keys and constraints, and migration notes"));

        ArgumentCaptor<AgentLog> log = ArgumentCaptor.forClass(AgentLog.class);
        verify(agentLogRepository).save(log.capture());
        assertEquals(LogLevel.INFO, log.getValue().getLevel());
        assertEquals(databaseTask, log.getValue().getWorkflowTask());
    }

    @Test
    void blankProjectContextIsRejected() {
        databaseTask.getWorkflowRun().getProject().setDescription(" ");

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(databaseTask)
        );
        verify(aiService, never()).generate(any(), eq(GenerationCapability.DATABASE));
    }

    @Test
    void missingArchitectureOutputIsRejectedAndLogged() {
        when(workflowTaskRepository.findByWorkflowRunIdAndStage(
                workflowRun.getId(), TaskStage.ARCHITECTURE
        )).thenReturn(Optional.empty());

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(databaseTask)
        );
        verify(aiService, never()).generate(any(), eq(GenerationCapability.DATABASE));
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
                () -> service().execute(databaseTask)
        );
        verify(aiService, never()).generate(any(), eq(GenerationCapability.DATABASE));
        verifyErrorLog();
    }

    @Test
    void missingBackendOutputIsRejectedAndLogged() {
        stubArchitectureOutput();
        when(workflowTaskRepository.findByWorkflowRunIdAndStage(
                workflowRun.getId(), TaskStage.BACKEND
        )).thenReturn(Optional.empty());

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(databaseTask)
        );
        verify(aiService, never()).generate(any(), eq(GenerationCapability.DATABASE));
        verifyErrorLog();
    }

    @Test
    void blankBackendOutputIsRejectedAndLogged() {
        stubArchitectureOutput();
        stubTaskOutput(
                backendTask,
                TaskStage.BACKEND,
                "Backend implementation plan output:\n "
        );

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(databaseTask)
        );
        verify(aiService, never()).generate(any(), eq(GenerationCapability.DATABASE));
        verifyErrorLog();
    }

    @Test
    void blankAiOutputIsRejectedAndLogged() {
        stubPrerequisites();
        when(aiService.generate(any(), eq(GenerationCapability.DATABASE))).thenReturn(" ");

        assertThrows(
                IllegalStateException.class,
                () -> service().execute(databaseTask)
        );
        verifyErrorLog();
    }

    @Test
    void aiFailureIsLoggedAndPropagated() {
        stubPrerequisites();
        RuntimeException failure = new RuntimeException("provider unavailable");
        when(aiService.generate(any(), eq(GenerationCapability.DATABASE))).thenThrow(failure);

        assertEquals(
                failure,
                assertThrows(
                        RuntimeException.class,
                        () -> service().execute(databaseTask)
                )
        );
        verifyErrorLog();
    }

    @Test
    void invalidTaskStateIsRejected() {
        databaseTask.setStatus(TaskStatus.WAITING);

        assertThrows(
                IllegalStateException.class,
                () -> service().execute(databaseTask)
        );
        verify(aiService, never()).generate(any(), eq(GenerationCapability.DATABASE));
    }

    private void stubPrerequisites() {
        stubArchitectureOutput();
        stubTaskOutput(backendTask, TaskStage.BACKEND, BACKEND_OUTPUT);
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
        assertEquals(databaseTask, log.getValue().getWorkflowTask());
    }

    private WorkflowTask task(TaskStage stage, TaskStatus status) {
        WorkflowTask task = new WorkflowTask(workflowRun, stage);
        task.setId(UUID.randomUUID());
        task.setStatus(status);
        return task;
    }

    private DatabaseAgentService service() {
        return new DatabaseAgentService(
                aiService,
                agentLogRepository,
                workflowTaskRepository
        );
    }
}
