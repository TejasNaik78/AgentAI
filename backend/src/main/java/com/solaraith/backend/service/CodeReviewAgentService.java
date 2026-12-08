package com.solaraith.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.solaraith.backend.entity.AgentLog;
import com.solaraith.backend.entity.LogLevel;
import com.solaraith.backend.entity.Project;
import com.solaraith.backend.entity.TaskStage;
import com.solaraith.backend.entity.TaskStatus;
import com.solaraith.backend.entity.WorkflowTask;
import com.solaraith.backend.repository.AgentLogRepository;
import com.solaraith.backend.repository.GeneratedFileRepository;
import com.solaraith.backend.repository.WorkflowTaskRepository;

@Service
public class CodeReviewAgentService {

    private static final int MAX_DESCRIPTION_CHARS = 500;
    private static final int MAX_EVIDENCE_CHARS = 600;
    private static final int MAX_SOURCE_EVIDENCE_CHARS = 3_500;
    private static final List<String> SOURCE_PATHS = List.of(
            "frontend/src/App.tsx", "frontend/src/api.ts", "frontend/src/styles.css",
            "backend/pom.xml", "backend/src/main/java/generated/app/Application.java",
            "backend/src/main/java/generated/app/ApplicationService.java",
            "backend/src/main/java/generated/app/ApiController.java",
            "backend/src/main/resources/db/migration/V1__initial.sql"
    );

    private static final String REQUIREMENT_OUTPUT_PREFIX =
            "Requirement analysis output:\n";
    private static final String ARCHITECTURE_OUTPUT_PREFIX =
            "Architecture proposal output:\n";
    private static final String FRONTEND_OUTPUT_PREFIX =
            "Frontend implementation specification output:\n";
    private static final String BACKEND_OUTPUT_PREFIX =
            "Backend implementation plan output:\n";
    private static final String DATABASE_OUTPUT_PREFIX =
            "Database design plan output:\n";
    private static final String TESTING_OUTPUT_PREFIX =
            "Testing strategy plan output:\n";
    private static final String OUTPUT_PREFIX =
            "Code review strategy output:\n";

    private final AiService aiService;
    private final AgentLogRepository agentLogRepository;
    private final WorkflowTaskRepository workflowTaskRepository;
    private final GeneratedFileRepository generatedFileRepository;

    public CodeReviewAgentService(
            AiService aiService,
            AgentLogRepository agentLogRepository,
            WorkflowTaskRepository workflowTaskRepository,
            GeneratedFileRepository generatedFileRepository
    ) {
        this.aiService = aiService;
        this.agentLogRepository = agentLogRepository;
        this.workflowTaskRepository = workflowTaskRepository;
        this.generatedFileRepository = generatedFileRepository;
    }

    /**
     * Executes only a running CODE_REVIEW task. This agent reviews supplied
     * evidence and never modifies source code.
     */
    public String execute(WorkflowTask task) {
        validateTask(task);

        Project project = task.getWorkflowRun().getProject();
        String description = project.getDescription();
        if (description == null || description.isBlank()) {
            logError(task, "Project context must not be blank");
            throw new IllegalArgumentException(
                    "Project context must not be blank"
            );
        }

        try {
            String requirements = findOutput(
                    task, TaskStage.REQUIREMENT,
                    REQUIREMENT_OUTPUT_PREFIX, "Requirement"
            );
            String architecture = findOutput(
                    task, TaskStage.ARCHITECTURE,
                    ARCHITECTURE_OUTPUT_PREFIX, "Architecture"
            );
            String frontend = findOutput(
                    task, TaskStage.FRONTEND,
                    FRONTEND_OUTPUT_PREFIX, "Frontend"
            );
            String backend = findOutput(
                    task, TaskStage.BACKEND,
                    BACKEND_OUTPUT_PREFIX, "Backend"
            );
            String database = findOutput(
                    task, TaskStage.DATABASE,
                    DATABASE_OUTPUT_PREFIX, "Database"
            );
            String testing = findOutput(
                    task, TaskStage.TESTING,
                    TESTING_OUTPUT_PREFIX, "Testing"
            );
            String sourceEvidence = sourceEvidence(task);
            String output = aiService.generate(buildPrompt(
                    excerpt(description, MAX_DESCRIPTION_CHARS),
                    excerpt(requirements, MAX_EVIDENCE_CHARS),
                    excerpt(architecture, MAX_EVIDENCE_CHARS),
                    excerpt(frontend, MAX_EVIDENCE_CHARS),
                    excerpt(backend, MAX_EVIDENCE_CHARS),
                    excerpt(database, MAX_EVIDENCE_CHARS),
                    excerpt(testing, MAX_EVIDENCE_CHARS),
                    sourceEvidence
            ), GenerationCapability.CODE_REVIEW);
            if (output == null || output.isBlank()) {
                throw new IllegalStateException(
                        "AI provider returned blank code review output"
                );
            }
            agentLogRepository.save(new AgentLog(
                    null, task, LogLevel.INFO, OUTPUT_PREFIX + output
            ));
            return output;
        } catch (RuntimeException exception) {
            logError(task, "Code review generation failed: "
                    + exception.getMessage());
            throw exception;
        }
    }

    private void validateTask(WorkflowTask task) {
        if (task == null
                || task.getWorkflowRun() == null
                || task.getWorkflowRun().getProject() == null
                || task.getWorkflowRun().getId() == null) {
            throw new IllegalArgumentException(
                    "Code review task context must not be null"
            );
        }
        if (task.getStage() != TaskStage.CODE_REVIEW) {
            throw new IllegalArgumentException(
                    "Task must belong to the CODE_REVIEW stage"
            );
        }
        if (task.getStatus() != TaskStatus.RUNNING) {
            throw new IllegalStateException(
                    "Code review task must be RUNNING before execution"
            );
        }
    }

    private String findOutput(
            WorkflowTask reviewTask,
            TaskStage stage,
            String prefix,
            String agentName
    ) {
        WorkflowTask sourceTask = workflowTaskRepository
                .findByWorkflowRunIdAndStage(
                        reviewTask.getWorkflowRun().getId(), stage
                )
                .orElseThrow(() -> new IllegalArgumentException(
                        agentName + " task output is required"
                ));
        if (sourceTask.getStatus() != TaskStatus.COMPLETED) {
            throw new IllegalArgumentException(
                    agentName + " task must be completed"
            );
        }

        List<AgentLog> logs = agentLogRepository
                .findByWorkflowTaskIdOrderByTimestampAsc(sourceTask.getId());
        return logs.stream()
                .filter(log -> log.getLevel() == LogLevel.INFO)
                .map(AgentLog::getMessage)
                .filter(message -> message != null
                        && message.startsWith(prefix))
                .map(message -> message.substring(prefix.length()))
                .filter(output -> !output.isBlank())
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException(
                        agentName + " task output is required"
                ));
    }

    private void logError(WorkflowTask task, String message) {
        agentLogRepository.save(new AgentLog(
                null, task, LogLevel.ERROR, message
        ));
    }

    private String buildPrompt(
            String description,
            String requirements,
            String architecture,
            String frontend,
            String backend,
            String database,
            String testing,
            String sourceEvidence
    ) {
        return """
                Review persisted agent summaries and the actual saved source excerpts below. The excerpts are partial; do not claim to have reviewed files not shown. Do not modify source code.
                Keep this handoff under 250 words. Report concrete defects, inconsistencies, security risks, and missing decisions with path and evidence. Do not invent facts.
                Use these sections: Summary; Findings (severity and evidence); Actions; Open questions; Readiness.

                Supplied project description:
                %s

                Requirement Agent output:
                %s

                Architecture Agent output:
                %s

                Frontend Agent output:
                %s

                Backend Agent output:
                %s

                Database Agent output:
                %s

                Testing Agent output:
                %s

                Persisted generated source excerpts:
                %s
                """.formatted(
                        description,
                        requirements,
                        architecture,
                        frontend,
                        backend,
                        database,
                        testing,
                        sourceEvidence
                );
    }

    private String sourceEvidence(WorkflowTask task) {
        var files = generatedFileRepository.findByWorkflowRunId(task.getWorkflowRun().getId()).stream()
                .filter(file -> SOURCE_PATHS.contains(file.getPath()))
                .sorted(java.util.Comparator.comparingInt(file -> SOURCE_PATHS.indexOf(file.getPath())))
                .toList();
        if (files.isEmpty()) return "(No selected source files were persisted for this workflow.)";
        StringBuilder evidence = new StringBuilder();
        for (var file : files) {
            if (evidence.length() >= MAX_SOURCE_EVIDENCE_CHARS) break;
            int remaining = MAX_SOURCE_EVIDENCE_CHARS - evidence.length();
            int contentLimit = Math.max(0, remaining - file.getPath().length() - 10);
            if (contentLimit == 0) break;
            String content = file.getContent() == null ? "" : file.getContent();
            evidence.append("\n--- ").append(file.getPath()).append(" ---\n")
                    .append(content, 0, Math.min(content.length(), contentLimit));
            if (content.length() > contentLimit) evidence.append("\n[excerpt truncated]");
        }
        return evidence.toString();
    }

    private String excerpt(String value, int maximum) {
        if (value == null || value.length() <= maximum) return value == null ? "" : value;
        return value.substring(0, maximum) + "\n[excerpt omitted to keep the review request within its context budget]";
    }
}
