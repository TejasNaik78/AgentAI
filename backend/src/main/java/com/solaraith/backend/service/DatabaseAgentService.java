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
import com.solaraith.backend.repository.WorkflowTaskRepository;

@Service
public class DatabaseAgentService {

    private static final String ARCHITECTURE_OUTPUT_PREFIX =
            "Architecture proposal output:\n";
    private static final String BACKEND_OUTPUT_PREFIX =
            "Backend implementation plan output:\n";
    private static final String OUTPUT_PREFIX =
            "Database design plan output:\n";

    private final AiService aiService;
    private final AgentLogRepository agentLogRepository;
    private final WorkflowTaskRepository workflowTaskRepository;

    public DatabaseAgentService(
            AiService aiService,
            AgentLogRepository agentLogRepository,
            WorkflowTaskRepository workflowTaskRepository
    ) {
        this.aiService = aiService;
        this.agentLogRepository = agentLogRepository;
        this.workflowTaskRepository = workflowTaskRepository;
    }

    /**
     * Executes only a running DATABASE task. Task transitions remain owned by
     * WorkflowTaskService so this service cannot bypass validation.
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
            String architecture = findOutput(
                    task,
                    TaskStage.ARCHITECTURE,
                    ARCHITECTURE_OUTPUT_PREFIX,
                    "Architecture"
            );
            String backend = findOutput(
                    task,
                    TaskStage.BACKEND,
                    BACKEND_OUTPUT_PREFIX,
                    "Backend"
            );
            String output = aiService.generate(
                    buildPrompt(description, architecture, backend), GenerationCapability.DATABASE);
            if (output == null || output.isBlank()) {
                throw new IllegalStateException(
                        "AI provider returned blank database output"
                );
            }
            agentLogRepository.save(new AgentLog(
                    null,
                    task,
                    LogLevel.INFO,
                    OUTPUT_PREFIX + output
            ));
            return output;
        } catch (RuntimeException exception) {
            logError(task, "Database design plan failed: "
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
                    "Database task context must not be null"
            );
        }
        if (task.getStage() != TaskStage.DATABASE) {
            throw new IllegalArgumentException(
                    "Task must belong to the DATABASE stage"
            );
        }
        if (task.getStatus() != TaskStatus.RUNNING) {
            throw new IllegalStateException(
                    "Database task must be RUNNING before execution"
            );
        }
    }

    private String findOutput(
            WorkflowTask databaseTask,
            TaskStage stage,
            String prefix,
            String agentName
    ) {
        WorkflowTask sourceTask = workflowTaskRepository
                .findByWorkflowRunIdAndStage(
                        databaseTask.getWorkflowRun().getId(),
                        stage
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
                null,
                task,
                LogLevel.ERROR,
                message
        ));
    }

    private String buildPrompt(
            String description,
            String architecture,
            String backend
    ) {
        return """
                Write a concise database plan, maximum 80 words. Keep the
                schema minimal: only tables and columns required by explicit
                project operations. Reuse the supplied API contract and backend
                design; do not invent entities, audit fields, indexes, or
                infrastructure. Summarize tables/relationships, keys and
                constraints, and migration notes. No repeated prose.

                Project requirements:
                %s

                Architecture:
                %s

                Backend plan:
                %s
                """.formatted(excerpt(description, 400), excerpt(architecture, 700), excerpt(backend, 600));
    }

    private String excerpt(String value, int maxChars) {
        if (value == null || value.isBlank()) return "(not supplied)";
        String compact = value.replaceAll("\\s+", " ").strip();
        return compact.length() <= maxChars ? compact : compact.substring(0, maxChars) + " [shortened]";
    }
}
