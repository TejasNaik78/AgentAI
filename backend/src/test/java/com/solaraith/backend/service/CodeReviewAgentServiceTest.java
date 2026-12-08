package com.solaraith.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.solaraith.backend.entity.AgentLog;
import com.solaraith.backend.entity.GeneratedFile;
import com.solaraith.backend.entity.LogLevel;
import com.solaraith.backend.entity.Project;
import com.solaraith.backend.entity.TaskStage;
import com.solaraith.backend.entity.TaskStatus;
import com.solaraith.backend.entity.User;
import com.solaraith.backend.entity.WorkflowRun;
import com.solaraith.backend.entity.WorkflowTask;
import com.solaraith.backend.repository.AgentLogRepository;
import com.solaraith.backend.repository.GeneratedFileRepository;
import com.solaraith.backend.repository.WorkflowTaskRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class CodeReviewAgentServiceTest {

    private static final TaskStage[] PREREQUISITES = {
            TaskStage.REQUIREMENT, TaskStage.ARCHITECTURE,
            TaskStage.FRONTEND, TaskStage.BACKEND,
            TaskStage.DATABASE, TaskStage.TESTING
    };
    private static final String[] PREFIXES = {
            "Requirement analysis output:\n",
            "Architecture proposal output:\n",
            "Frontend implementation specification output:\n",
            "Backend implementation plan output:\n",
            "Database design plan output:\n",
            "Testing strategy plan output:\n"
    };

    @Mock private AiService aiService;
    @Mock private AgentLogRepository agentLogRepository;
    @Mock private WorkflowTaskRepository workflowTaskRepository;
    @Mock private GeneratedFileRepository generatedFileRepository;

    private WorkflowRun workflowRun;
    private WorkflowTask reviewTask;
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
        reviewTask = task(TaskStage.CODE_REVIEW, TaskStatus.RUNNING);
    }

    @Test
    void validInputUsesAllEvidenceRequestsSectionsAndPersistsInfo() {
        stubAllOutputs();
        when(aiService.generate(any(), eq(GenerationCapability.CODE_REVIEW))).thenReturn("A review strategy");

        assertEquals("A review strategy", service().execute(reviewTask));

        ArgumentCaptor<String> prompt = ArgumentCaptor.forClass(String.class);
        verify(aiService).generate(prompt.capture(), eq(GenerationCapability.CODE_REVIEW));
        String value = prompt.getValue();
        assertTrue(value.contains(
                "Users manage software projects and run AI workflows."
        ));
        for (TaskStage stage : PREREQUISITES) {
            assertTrue(value.contains(stage.name().toLowerCase()
                    + " evidence"));
        }
        assertTrue(value.contains("actual saved source excerpts"));
        assertTrue(value.contains("partial; do not claim to have reviewed files not shown"));
        assertTrue(value.contains("Do not modify source code"));
        assertTrue(value.contains("inconsistencies"));

        ArgumentCaptor<AgentLog> log = ArgumentCaptor.forClass(AgentLog.class);
        verify(agentLogRepository).save(log.capture());
        assertEquals(LogLevel.INFO, log.getValue().getLevel());
        assertEquals(reviewTask, log.getValue().getWorkflowTask());
    }

    @Test
    void reviewsPersistedGeneratedSourceRatherThanOnlyAgentSummaries() {
        stubAllOutputs();
        GeneratedFile file = new GeneratedFile();
        file.setPath("backend/src/main/java/generated/app/ApiController.java");
        file.setContent("class ApiController { /* concrete saved source evidence */ }");
        when(generatedFileRepository.findByWorkflowRunId(workflowRun.getId())).thenReturn(List.of(file));
        when(aiService.generate(any(), eq(GenerationCapability.CODE_REVIEW))).thenReturn("Review findings");

        service().execute(reviewTask);

        ArgumentCaptor<String> prompt = ArgumentCaptor.forClass(String.class);
        verify(aiService).generate(prompt.capture(), eq(GenerationCapability.CODE_REVIEW));
        assertTrue(prompt.getValue().contains("backend/src/main/java/generated/app/ApiController.java"));
        assertTrue(prompt.getValue().contains("concrete saved source evidence"));
    }

    @Test
    void largePrerequisiteReportsAreBoundedBeforeSendingToAi() {
        String large = "confirmed evidence ".repeat(2_000);
        for (int i = 0; i < PREREQUISITES.length; i++) {
            when(workflowTaskRepository.findByWorkflowRunIdAndStage(
                    eq(workflowRun.getId()), eq(PREREQUISITES[i])
            )).thenReturn(Optional.of(sourceTasks[i]));
            when(agentLogRepository.findByWorkflowTaskIdOrderByTimestampAsc(
                    sourceTasks[i].getId()
            )).thenReturn(List.of(new AgentLog(
                    null, sourceTasks[i], LogLevel.INFO, PREFIXES[i] + large
            )));
        }
        when(aiService.generate(any(), eq(GenerationCapability.CODE_REVIEW))).thenReturn("Concise review summary");

        service().execute(reviewTask);

        ArgumentCaptor<String> prompt = ArgumentCaptor.forClass(String.class);
        verify(aiService).generate(prompt.capture(), eq(GenerationCapability.CODE_REVIEW));
        assertTrue(prompt.getValue().length() < 7_500);
        assertTrue(prompt.getValue().contains("[excerpt omitted to keep the review request"));
        assertTrue(prompt.getValue().contains("under 250 words"));
    }

    @Test
    void blankProjectContextIsRejected() {
        reviewTask.getWorkflowRun().getProject().setDescription(" ");

        assertThrows(
                IllegalArgumentException.class,
                () -> service().execute(reviewTask)
        );
        verify(aiService, never()).generate(any(), eq(GenerationCapability.CODE_REVIEW));
    }

    @Test
    void missingEachPrerequisiteIsRejected() {
        for (int missing = 0; missing < PREREQUISITES.length; missing++) {
            stubOutputsBefore(missing);
            when(workflowTaskRepository.findByWorkflowRunIdAndStage(
                    workflowRun.getId(), PREREQUISITES[missing]
            )).thenReturn(Optional.empty());

            assertThrows(
                    IllegalArgumentException.class,
                    () -> service().execute(reviewTask)
            );
            verify(aiService, never()).generate(any(), eq(GenerationCapability.CODE_REVIEW));
            clearInvocations();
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
                    () -> service().execute(reviewTask)
            );
            verify(aiService, never()).generate(any(), eq(GenerationCapability.CODE_REVIEW));
            if (index < PREREQUISITES.length - 1) {
                stubOutput(index);
            }
            clearInvocations();
        }
    }

    @Test
    void blankAiOutputIsRejectedAndLogged() {
        stubAllOutputs();
        when(aiService.generate(any(), eq(GenerationCapability.CODE_REVIEW))).thenReturn(" ");

        assertThrows(
                IllegalStateException.class,
                () -> service().execute(reviewTask)
        );
        verifyErrorLog();
    }

    @Test
    void aiFailureIsLoggedAndPropagated() {
        stubAllOutputs();
        RuntimeException failure = new RuntimeException("provider unavailable");
        when(aiService.generate(any(), eq(GenerationCapability.CODE_REVIEW))).thenThrow(failure);

        assertEquals(
                failure,
                assertThrows(
                        RuntimeException.class,
                        () -> service().execute(reviewTask)
                )
        );
        verifyErrorLog();
    }

    @Test
    void invalidTaskStateIsRejected() {
        reviewTask.setStatus(TaskStatus.WAITING);

        assertThrows(
                IllegalStateException.class,
                () -> service().execute(reviewTask)
        );
        verify(aiService, never()).generate(any(), eq(GenerationCapability.CODE_REVIEW));
    }

    private void stubAllOutputs() {
        lenient().when(generatedFileRepository.findByWorkflowRunId(workflowRun.getId())).thenReturn(List.of());
        for (int i = 0; i < PREREQUISITES.length; i++) {
            stubOutput(i);
        }
    }

    private void stubOutputsBefore(int missing) {
        for (int i = 0; i < missing; i++) {
            stubOutput(i);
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

    private void clearInvocations() {
        org.mockito.Mockito.clearInvocations(
                aiService, agentLogRepository, workflowTaskRepository, generatedFileRepository
        );
    }

    private void verifyErrorLog() {
        ArgumentCaptor<AgentLog> log = ArgumentCaptor.forClass(AgentLog.class);
        verify(agentLogRepository).save(log.capture());
        assertEquals(LogLevel.ERROR, log.getValue().getLevel());
        assertEquals(reviewTask, log.getValue().getWorkflowTask());
    }

    private WorkflowTask task(TaskStage stage, TaskStatus status) {
        WorkflowTask task = new WorkflowTask(workflowRun, stage);
        task.setId(UUID.randomUUID());
        task.setStatus(status);
        return task;
    }

    private CodeReviewAgentService service() {
        return new CodeReviewAgentService(
                aiService, agentLogRepository, workflowTaskRepository, generatedFileRepository
        );
    }
}
