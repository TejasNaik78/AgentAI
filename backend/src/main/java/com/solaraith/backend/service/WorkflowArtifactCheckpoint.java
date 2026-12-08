package com.solaraith.backend.service;

import java.util.Locale;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Pattern;

import com.solaraith.backend.entity.Agent;
import com.solaraith.backend.entity.AgentLog;
import com.solaraith.backend.entity.LogLevel;
import com.solaraith.backend.entity.GeneratedFile;
import com.solaraith.backend.entity.TaskStage;
import com.solaraith.backend.exception.ResourceNotFoundException;
import com.solaraith.backend.repository.AgentRepository;
import com.solaraith.backend.repository.AgentLogRepository;
import com.solaraith.backend.repository.WorkflowTaskRepository;
import com.solaraith.backend.repository.GeneratedFileRepository;
import com.solaraith.backend.repository.WorkflowRunRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;

@Service
public class WorkflowArtifactCheckpoint {
    private static final Pattern BEARER_CREDENTIAL =
            Pattern.compile("(?i)\\bBearer\\s+[A-Za-z0-9._~+/-]+=*");
    private static final Pattern SECRET_ASSIGNMENT = Pattern.compile(
            "(?i)(^|[^A-Za-z0-9_])([A-Za-z0-9_-]*(?:password|passwd|secret|token|api[_-]?key|authorization)[A-Za-z0-9_-]*)(\\s*[:=]\\s*)(?:\"[^\"]*\"|'[^']*'|[^\\s,;]+)");
    private static final Pattern URL_CREDENTIALS =
            Pattern.compile("(?<=://)[^/@\\s]+@");
    private static final int MAX_DIAGNOSTIC_CHARS = 1200;

    public record FailureDiagnostic(
            String artifactPath,
            String category,
            String reason,
            String modelName,
            Integer promptTokens,
            Integer completionTokens,
            String terminationReason,
            Long generationDurationMs,
            GeneratedFile.GenerationSource generationSource
    ) {}

    private final GeneratedFileRepository files;
    private final AgentRepository agents;
    private final WorkflowRunRepository runs;
    private final WorkflowTaskRepository tasks;
    private final AgentLogRepository logs;
    private final TransactionTemplate transaction;

    public WorkflowArtifactCheckpoint(GeneratedFileRepository files, AgentRepository agents,
            WorkflowRunRepository runs, WorkflowTaskRepository tasks, AgentLogRepository logs,
            PlatformTransactionManager transactions) {
        this.files = files;
        this.agents = agents;
        this.runs = runs;
        this.tasks = tasks;
        this.logs = logs;
        transaction = new TransactionTemplate(transactions);
        transaction.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    public void save(UUID workflowId, TaskStage stage, String path, String content) {
        save(workflowId, stage, path, content, GeneratedFile.GenerationSource.AI);
    }

    public void save(UUID workflowId, TaskStage stage, String path, String content,
            GeneratedFile.GenerationSource source) {
        save(workflowId, stage, path, content, source, null);
    }

    public void save(UUID workflowId, TaskStage stage, String path, String content,
            String dependencyFingerprint) {
        save(workflowId, stage, path, content, GeneratedFile.GenerationSource.AI, dependencyFingerprint);
    }

    public void save(UUID workflowId, TaskStage stage, String path, String content,
            GeneratedFile.GenerationSource source, String dependencyFingerprint) {
        persist(workflowId, stage, path, content, null, source, dependencyFingerprint);
    }

    public void replaceInvalid(UUID workflowId, TaskStage stage, String path, String content, String expectedPrevious) {
        replaceInvalid(workflowId, stage, path, content, expectedPrevious, GeneratedFile.GenerationSource.AI);
    }

    public void replaceInvalid(UUID workflowId, TaskStage stage, String path, String content, String expectedPrevious,
            GeneratedFile.GenerationSource source) {
        replaceInvalid(workflowId, stage, path, content, expectedPrevious, source, null);
    }

    public void replaceInvalid(UUID workflowId, TaskStage stage, String path, String content, String expectedPrevious,
            String dependencyFingerprint) {
        replaceInvalid(workflowId, stage, path, content, expectedPrevious,
                GeneratedFile.GenerationSource.AI, dependencyFingerprint);
    }

    public void replaceInvalid(UUID workflowId, TaskStage stage, String path, String content, String expectedPrevious,
            GeneratedFile.GenerationSource source, String dependencyFingerprint) {
        persist(workflowId, stage, path, content, java.util.Objects.requireNonNull(expectedPrevious), source,
                dependencyFingerprint);
    }

    public void recordFailure(UUID workflowId, TaskStage stage, FailureDiagnostic diagnostic) {
        transaction.executeWithoutResult(status -> {
            var task = tasks.findByWorkflowRunIdAndStage(workflowId, stage)
                    .orElseThrow(() -> new ResourceNotFoundException("Workflow task not found"));
            int attempt = Math.toIntExact(
                    logs.countByWorkflowTaskIdAndArtifactPath(task.getId(), diagnostic.artifactPath()) + 1
            );
            var entry = new AgentLog(null, task, LogLevel.ERROR, sanitizeReason(diagnostic.reason()));
            entry.setArtifactPath(diagnostic.artifactPath());
            entry.setAttemptNumber(attempt);
            entry.setFailureCategory(diagnostic.category());
            entry.setModelName(safeLabel(diagnostic.modelName()));
            entry.setPromptTokens(nonNegative(diagnostic.promptTokens()));
            entry.setCompletionTokens(nonNegative(diagnostic.completionTokens()));
            entry.setTerminationReason(safeLabel(diagnostic.terminationReason()));
            entry.setGenerationDurationMs(nonNegative(diagnostic.generationDurationMs()));
            entry.setGenerationSource(diagnostic.generationSource());
            logs.save(entry);
        });
    }

    public Optional<String> latestFailureReason(UUID workflowId, TaskStage stage, String artifactPath) {
        return tasks.findByWorkflowRunIdAndStage(workflowId, stage)
                .flatMap(task -> logs
                        .findFirstByWorkflowTaskIdAndArtifactPathAndFailureCategoryIsNotNullOrderByTimestampDesc(
                                task.getId(),
                                artifactPath
                        ))
                .map(AgentLog::getMessage);
    }

    public static String sanitizeReason(String reason) {
        String value = reason == null || reason.isBlank() ? "Generation failed without a diagnostic message." : reason;
        value = BEARER_CREDENTIAL.matcher(value).replaceAll("Bearer [REDACTED]");
        value = SECRET_ASSIGNMENT.matcher(value).replaceAll("$1$2$3[REDACTED]");
        value = URL_CREDENTIALS.matcher(value).replaceAll("[REDACTED]@");
        return value.length() <= MAX_DIAGNOSTIC_CHARS
                ? value
                : value.substring(0, MAX_DIAGNOSTIC_CHARS);
    }

    private String safeLabel(String value) {
        if (value == null || !value.matches("[A-Za-z0-9._:-]{1,100}")) {
            return null;
        }
        return value;
    }

    private Integer nonNegative(Integer value) {
        return value == null || value < 0 ? null : value;
    }

    private Long nonNegative(Long value) {
        return value == null || value < 0 ? null : value;
    }

    // The lock spans the commit so concurrent workflows share the catalog entry in this server.
    private synchronized void persist(UUID workflowId, TaskStage stage, String path, String content,
            String expectedPrevious, GeneratedFile.GenerationSource source, String dependencyFingerprint) {
        transaction.executeWithoutResult(status -> {
            var run = runs.findById(workflowId).orElseThrow(() ->
                    new ResourceNotFoundException("Workflow not found"));
            String normalized = path.toLowerCase(Locale.ROOT);
            for (GeneratedFile existing : files.findByWorkflowRunId(workflowId)) {
                String previous = existing.getPath().toLowerCase(Locale.ROOT);
                if (existing.getPath().equals(path) && expectedPrevious != null
                        && expectedPrevious.equals(existing.getContent())
                        && existing.getAgent() != null && existing.getAgent().getStage() == stage) {
                    var sourceTask = tasks.findByWorkflowRunIdAndStage(workflowId, stage)
                            .orElseThrow(() -> new ResourceNotFoundException("Artifact revision task not found"));
                    var archive = new AgentLog(existing.getAgent(), sourceTask, LogLevel.INFO,
                            "Archived artifact revision " + existing.getVersion() + " for " + path
                                    + "\n" + existing.getContent());
                    archive.setGenerationSource(existing.getGenerationSource());
                    logs.save(archive);
                    existing.setContent(content);
                    existing.setVersion(existing.getVersion() + 1);
                    existing.setGenerationSource(source);
                    existing.setDependencyFingerprint(dependencyFingerprint);
                    files.save(existing);
                    return;
                }
                if (previous.equals(normalized) || previous.startsWith(normalized + "/")
                        || normalized.startsWith(previous + "/")) {
                    throw new IllegalStateException("Artifact path conflicts with an existing checkpoint: " + path);
                }
            }

            if (expectedPrevious != null) {
                throw new IllegalStateException("The checkpoint changed before repair: " + path);
            }
            Agent agent = agents.findByStage(stage).orElseGet(() ->
                    agents.save(new Agent(stage.name(), stage, "Solaraith workflow stage")));
            int extension = path.lastIndexOf('.');
            String language = extension < 0 ? null : path.substring(extension + 1);
            var file = new GeneratedFile(run.getProject(), path, language, content, 1);
            file.setWorkflowRun(run);
            file.setAgent(agent);
            file.setGenerationSource(source);
            file.setDependencyFingerprint(dependencyFingerprint);
            files.save(file);
        });
    }
}
