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
class DevOpsAgentServiceTest {

    private static final TaskStage[] PREREQUISITES = {
            TaskStage.REQUIREMENT, TaskStage.ARCHITECTURE,
            TaskStage.FRONTEND, TaskStage.BACKEND,
            TaskStage.DATABASE, TaskStage.TESTING,
            TaskStage.CODE_REVIEW
    };
    private static final String[] PREFIXES = {
            "Requirement analysis output:\n",
            "Architecture proposal output:\n",
            "Frontend implementation specification output:\n",
            "Backend implementation plan output:\n",
            "Database design plan output:\n",
            "Testing strategy plan output:\n",
            "Code review strategy output:\n"
    };

    @Mock private AiService aiService;
    @Mock private AgentLogRepository agentLogRepository;
    @Mock private WorkflowTaskRepository workflowTaskRepository;

    private WorkflowRun workflowRun;
    private WorkflowTask devOpsTask;
    private WorkflowTask[] sourceTasks;

    @BeforeEach
    void setUp() {
        Project project = new Project(
                "Solaraith",
                "Users manage software projects and run AI workflows.",
                new User()
        );
        workflowRun = new WorkflowRun(project);
        workflowRun.setId(UUID.randomUUID());
        sourceTasks = new WorkflowTask[PREREQUISITES.length];
        for (int i = 0; i < PREREQUISITES.length; i++) {
            sourceTasks[i] = task(PREREQUISITES[i], TaskStatus.COMPLETED);
        }
        devOpsTask = task(TaskStage.DEVOPS, TaskStatus.RUNNING);
    }

    @Test
    void validInputUsesAllEvidenceRequestsSectionsAndPersistsInfo() {
        stubAllOutputs();
        when(aiService.generate(any(), eq(GenerationCapability.DEVOPS))).thenReturn("A DevOps strategy");

        assertEquals("A DevOps strategy", service().execute(devOpsTask));

        ArgumentCaptor<String> prompt = ArgumentCaptor.forClass(String.class);
        verify(aiService).generate(prompt.capture(), eq(GenerationCapability.DEVOPS));
        String value = prompt.getValue();
        assertTrue(value.contains(
                "Users manage software projects and run AI workflows."
        ));
        for (TaskStage stage : PREREQUISITES) {
            assertTrue(value.contains(stage.name().toLowerCase()
                    + " evidence"));
        }
        for (int i = 1; i <= 28; i++) {
            assertTrue(value.contains(i + "."));
        }
        assertTrue(value.contains("OLLAMA_BASE_URL"));
        assertTrue(value.contains("OLLAMA_MODEL"));
        assertTrue(value.contains("Never request or output actual"));
        assertTrue(value.contains("execute commands"));
        assertTrue(value.contains("Do not claim"));
        assertTrue(value.contains("localhost"));
        assertTrue(value.contains("paid AI APIs"));

        ArgumentCaptor<AgentLog> log = ArgumentCaptor.forClass(AgentLog.class);
        verify(agentLogRepository).save(log.capture());
        assertEquals(LogLevel.INFO, log.getValue().getLevel());
        assertEquals(devOpsTask, log.getValue().getWorkflowTask());
    }

    @Test
    void blankProjectContextIsRejected() {
        devOpsTask.getWorkflowRun().getProject().setDescription(" ");

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(devOpsTask)
        );
        verify(aiService, never()).generate(any(), eq(GenerationCapability.DEVOPS));
    }

    @Test
    void missingEachPrerequisiteIsRejected() {
        for (int missing = 0; missing < PREREQUISITES.length; missing++) {
            for (int index = 0; index < missing; index++) {
                stubOutput(index);
            }
            when(workflowTaskRepository.findByWorkflowRunIdAndStage(
                    workflowRun.getId(), PREREQUISITES[missing]
            )).thenReturn(Optional.empty());

            assertThrows(
                    IllegalArgumentException.class,
                    () -> service().execute(devOpsTask)
            );
            verify(aiService, never()).generate(any(), eq(GenerationCapability.DEVOPS));
            org.mockito.Mockito.clearInvocations(
                    aiService, agentLogRepository, workflowTaskRepository
            );
        }
    }

    @Test
    void blankPrerequisiteOutputIsRejected() {
        stubAllOutputs();
        for (int index = 0; index < PREREQUISITES.length; index++) {
            when(agentLogRepository.findByWorkflowTaskIdOrderByTimestampAsc(
                    sourceTasks[index].getId()
            )).thenReturn(List.of(new AgentLog(
                    null, sourceTasks[index], LogLevel.INFO,
                    PREFIXES[index] + " "
            )));

            assertThrows(
                    IllegalArgumentException.class,
                    () -> service().execute(devOpsTask)
            );
            verify(aiService, never()).generate(any(), eq(GenerationCapability.DEVOPS));
            if (index < PREREQUISITES.length - 1) {
                stubOutput(index);
            }
            org.mockito.Mockito.clearInvocations(
                    aiService, agentLogRepository, workflowTaskRepository
            );
        }
    }

    @Test
    void blankAiOutputIsRejectedAndLogged() {
        stubAllOutputs();
        when(aiService.generate(any(), eq(GenerationCapability.DEVOPS))).thenReturn(" ");

        assertThrows(
                IllegalStateException.class,
                () -> service().execute(devOpsTask)
        );
        verifyErrorLog();
    }

    @Test
    void aiFailureIsLoggedAndPropagated() {
        stubAllOutputs();
        RuntimeException failure = new RuntimeException("provider unavailable");
        when(aiService.generate(any(), eq(GenerationCapability.DEVOPS))).thenThrow(failure);

        assertEquals(
                failure,
                assertThrows(
                        RuntimeException.class,
                        () -> service().execute(devOpsTask)
                )
        );
        verifyErrorLog();
    }

    @Test
    void invalidTaskStateIsRejected() {
        devOpsTask.setStatus(TaskStatus.WAITING);

        assertThrows(
                IllegalStateException.class,
                () -> service().execute(devOpsTask)
        );
        verify(aiService, never()).generate(any(), eq(GenerationCapability.DEVOPS));
    }

    private void stubAllOutputs() {
        for (int index = 0; index < PREREQUISITES.length; index++) {
            stubOutput(index);
        }
    }

    private void stubOutput(int index) {
        when(workflowTaskRepository.findByWorkflowRunIdAndStage(
                eq(workflowRun.getId()), eq(PREREQUISITES[index])
        )).thenReturn(Optional.of(sourceTasks[index]));
        when(agentLogRepository.findByWorkflowTaskIdOrderByTimestampAsc(
                sourceTasks[index].getId()
        )).thenReturn(List.of(new AgentLog(
                null, sourceTasks[index], LogLevel.INFO,
                PREFIXES[index] + PREREQUISITES[index].name().toLowerCase()
                        + " evidence"
        )));
    }

    private void verifyErrorLog() {
        ArgumentCaptor<AgentLog> log = ArgumentCaptor.forClass(AgentLog.class);
        verify(agentLogRepository).save(log.capture());
        assertEquals(LogLevel.ERROR, log.getValue().getLevel());
        assertEquals(devOpsTask, log.getValue().getWorkflowTask());
    }

    private WorkflowTask task(TaskStage stage, TaskStatus status) {
        WorkflowTask task = new WorkflowTask(workflowRun, stage);
        task.setId(UUID.randomUUID());
        task.setStatus(status);
        return task;
    }

    private DevOpsAgentService service() {
        return new DevOpsAgentService(
                aiService, agentLogRepository, workflowTaskRepository
        );
    }
}
