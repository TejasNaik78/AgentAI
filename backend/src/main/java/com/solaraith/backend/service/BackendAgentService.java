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
public class BackendAgentService {

    private static final String ARCHITECTURE_OUTPUT_PREFIX =
            "Architecture proposal output:\n";
    private static final String FRONTEND_OUTPUT_PREFIX =
            "Frontend implementation specification output:\n";
    private static final String OUTPUT_PREFIX =
            "Backend implementation plan output:\n";

    private final AiService aiService;
    private final AgentLogRepository agentLogRepository;
    private final WorkflowTaskRepository workflowTaskRepository;

    public BackendAgentService(
            AiService aiService,
            AgentLogRepository agentLogRepository,
            WorkflowTaskRepository workflowTaskRepository
    ) {
        this.aiService = aiService;
        this.agentLogRepository = agentLogRepository;
        this.workflowTaskRepository = workflowTaskRepository;
    }

    /**
     * Executes only a running BACKEND task. Task transitions remain owned by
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
            String frontend = findOutput(
                    task,
                    TaskStage.FRONTEND,
                    FRONTEND_OUTPUT_PREFIX,
                    "Frontend"
            );
            String output = aiService.generate(
                    buildPrompt(description, architecture, frontend), GenerationCapability.BACKEND);
            if (output == null || output.isBlank()) {
                throw new IllegalStateException(
                        "AI provider returned blank backend output"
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
            logError(task, "Backend implementation plan failed: "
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
                    "Backend task context must not be null"
            );
        }
        if (task.getStage() != TaskStage.BACKEND) {
            throw new IllegalArgumentException(
                    "Task must belong to the BACKEND stage"
            );
        }
        if (task.getStatus() != TaskStatus.RUNNING) {
            throw new IllegalStateException(
                    "Backend task must be RUNNING before execution"
            );
        }
    }

    private String findOutput(
            WorkflowTask backendTask,
            TaskStage stage,
            String prefix,
            String agentName
    ) {
        WorkflowTask sourceTask = workflowTaskRepository
                .findByWorkflowRunIdAndStage(
                        backendTask.getWorkflowRun().getId(),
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
            String frontend
    ) {
        return """
                Write a concise backend plan, maximum 100 words. Implement only
                requested operations. Prefer one Spring Boot application with
                a REST controller, service, and PostgreSQL; no extra services,
                frameworks, or abstractions. Follow the supplied contract and
                architecture exactly. Summarize only: API operations, validation
                and authentication, persistence, errors, and open assumptions.
                Do not repeat the supplied documents or invent features.

                Project requirements:
                %s

                Architecture (shortened if needed):
                %s

                Frontend API needs (shortened if needed):
                %s
                """.formatted(excerpt(description, 500), excerpt(architecture, 800), excerpt(frontend, 700));
    }

    private String excerpt(String value, int maxChars) {
        if (value == null || value.isBlank()) return "(not supplied)";
        String compact = value.replaceAll("\\s+", " ").strip();
        return compact.length() <= maxChars ? compact : compact.substring(0, maxChars) + " [shortened]";
    }
}
