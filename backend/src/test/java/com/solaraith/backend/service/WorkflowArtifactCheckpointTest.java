package com.solaraith.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.solaraith.backend.entity.Agent;
import com.solaraith.backend.entity.AgentLog;
import com.solaraith.backend.entity.WorkflowTask;
import com.solaraith.backend.entity.GeneratedFile;
import com.solaraith.backend.entity.Project;
import com.solaraith.backend.entity.TaskStage;
import com.solaraith.backend.entity.WorkflowRun;
import com.solaraith.backend.repository.AgentRepository;
import com.solaraith.backend.repository.AgentLogRepository;
import com.solaraith.backend.repository.WorkflowTaskRepository;
import com.solaraith.backend.repository.GeneratedFileRepository;
import com.solaraith.backend.repository.WorkflowRunRepository;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.TransactionStatus;

class WorkflowArtifactCheckpointTest {
    private final GeneratedFileRepository files = mock(GeneratedFileRepository.class);
    private final AgentRepository agents = mock(AgentRepository.class);
    private final WorkflowRunRepository runs = mock(WorkflowRunRepository.class);
    private final WorkflowTaskRepository tasks = mock(WorkflowTaskRepository.class);
    private final AgentLogRepository logs = mock(AgentLogRepository.class);
    private final PlatformTransactionManager transactions = mock(PlatformTransactionManager.class);
    private final TransactionStatus transaction = mock(TransactionStatus.class);
    private final WorkflowArtifactCheckpoint checkpoint = new WorkflowArtifactCheckpoint(files, agents, runs, tasks, logs, transactions);

    private WorkflowRun run() {
        var run = new WorkflowRun(new Project());
        run.setId(UUID.randomUUID());
        when(transactions.getTransaction(any())).thenReturn(transaction);
        when(runs.findById(run.getId())).thenReturn(Optional.of(run));
        return run;
    }

    @Test
    void commitsToTheRequestedWorkflowAndAssociatesTheGeneratingAgent() {
        var run = run();
        var agent = new Agent("FRONTEND", TaskStage.FRONTEND, "Frontend");
        when(agents.findByStage(TaskStage.FRONTEND)).thenReturn(Optional.of(agent));

        checkpoint.save(run.getId(), TaskStage.FRONTEND, "frontend/src/main.tsx", "export {};", "dependency-hash");

        var record = ArgumentCaptor.forClass(GeneratedFile.class);
        verify(files).save(record.capture());
        assertSame(run.getProject(), record.getValue().getProject());
        assertSame(run, record.getValue().getWorkflowRun());
        assertSame(agent, record.getValue().getAgent());
        assertEquals("tsx", record.getValue().getLanguage());
        assertEquals(1, record.getValue().getVersion());
        assertEquals(GeneratedFile.GenerationSource.AI, record.getValue().getGenerationSource());
        assertEquals("dependency-hash", record.getValue().getDependencyFingerprint());
        verify(transactions).commit(transaction);
    }

    @Test
    void blocksCaseInsensitiveDuplicatePathsBeforeSaving() {
        var run = run();
        when(files.findByWorkflowRunId(run.getId())).thenReturn(List.of(
                new GeneratedFile(run.getProject(), "frontend/src/main.tsx", "tsx", "export {};", 1)));

        assertThrows(IllegalStateException.class,
                () -> checkpoint.save(run.getId(), TaskStage.FRONTEND, "frontend/src/Main.tsx", "export {};"));

        verifyNoInteractions(agents);
        verify(transactions).rollback(transaction);
    }
    @Test
    void archivesInvalidContentBeforeSavingAValidatedRevision() {
        var run = run();
        var task = new WorkflowTask(run, TaskStage.ARCHITECTURE);
        var agent = new Agent("ARCHITECTURE", TaskStage.ARCHITECTURE, "Architecture");
        var path = "docs/application-contract.md";
        var file = new GeneratedFile(run.getProject(), path, "md", "invalid contract", 1);
        file.setGenerationSource(GeneratedFile.GenerationSource.DETERMINISTIC);
        file.setWorkflowRun(run);
        file.setAgent(agent);
        when(files.findByWorkflowRunId(run.getId())).thenReturn(List.of(file));
        when(tasks.findByWorkflowRunIdAndStage(run.getId(), TaskStage.ARCHITECTURE)).thenReturn(Optional.of(task));

        checkpoint.replaceInvalid(run.getId(), TaskStage.ARCHITECTURE, path, "valid contract", "invalid contract",
                GeneratedFile.GenerationSource.DETERMINISTIC, "dependency-hash");

        var archive = ArgumentCaptor.forClass(AgentLog.class);
        verify(logs).save(archive.capture());
        assertSame(task, archive.getValue().getWorkflowTask());
        assertEquals("Archived artifact revision 1 for " + path + "\ninvalid contract",
                archive.getValue().getMessage());
        assertEquals(GeneratedFile.GenerationSource.DETERMINISTIC, archive.getValue().getGenerationSource());
        assertEquals(2, file.getVersion());
        assertEquals("valid contract", file.getContent());
        assertEquals(GeneratedFile.GenerationSource.DETERMINISTIC, file.getGenerationSource());
        assertEquals("dependency-hash", file.getDependencyFingerprint());
        verify(transactions).commit(transaction);
    }

    @Test
    void persistsSanitizedFailureDiagnosticsInAnIndependentTransaction() {
        var run = run();
        var task = new WorkflowTask(run, TaskStage.FRONTEND);
        task.setId(UUID.randomUUID());
        when(tasks.findByWorkflowRunIdAndStage(run.getId(), TaskStage.FRONTEND))
                .thenReturn(Optional.of(task));
        when(logs.countByWorkflowTaskIdAndArtifactPath(task.getId(), "frontend/src/api.ts"))
                .thenReturn(2L);

        checkpoint.recordFailure(run.getId(), TaskStage.FRONTEND,
                new WorkflowArtifactCheckpoint.FailureDiagnostic(
                        "frontend/src/api.ts",
                        "VALIDATION",
                        "Unexpected token=secret-value",
                        "llama3.2",
                        120,
                        30,
                        "stop",
                        850L,
                        GeneratedFile.GenerationSource.AI
                ));

        var saved = ArgumentCaptor.forClass(AgentLog.class);
        verify(logs).save(saved.capture());
        assertSame(task, saved.getValue().getWorkflowTask());
        assertEquals("frontend/src/api.ts", saved.getValue().getArtifactPath());
        assertEquals(3, saved.getValue().getAttemptNumber());
        assertEquals("VALIDATION", saved.getValue().getFailureCategory());
        assertEquals("Unexpected token=[REDACTED]", saved.getValue().getMessage());
        assertEquals("llama3.2", saved.getValue().getModelName());
        assertEquals(120, saved.getValue().getPromptTokens());
        assertEquals(30, saved.getValue().getCompletionTokens());
        assertEquals("stop", saved.getValue().getTerminationReason());
        assertEquals(850L, saved.getValue().getGenerationDurationMs());
        assertEquals(GeneratedFile.GenerationSource.AI, saved.getValue().getGenerationSource());

        var definition = ArgumentCaptor.forClass(TransactionDefinition.class);
        verify(transactions).getTransaction(definition.capture());
        assertEquals(TransactionDefinition.PROPAGATION_REQUIRES_NEW,
                definition.getValue().getPropagationBehavior());
        verify(transactions).commit(transaction);
    }

    @Test
    void redactsSecretsInEnvironmentVariableNamesAndBearerHeaders() {
        assertEquals(
                "SPRING_DATASOURCE_PASSWORD=[REDACTED], JWT_SECRET=[REDACTED], "
                        + "Authorization: [REDACTED], Bearer [REDACTED]",
                WorkflowArtifactCheckpoint.sanitizeReason(
                        "SPRING_DATASOURCE_PASSWORD=db-secret, JWT_SECRET=jwt-value, "
                                + "Authorization: bearer-value, Bearer eyJhbGciOi.test"
                )
        );
    }

}
