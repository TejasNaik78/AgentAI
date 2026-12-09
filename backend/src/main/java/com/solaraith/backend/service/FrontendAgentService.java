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
public class FrontendAgentService {

    private static final String ARCHITECTURE_OUTPUT_PREFIX =
            "Architecture proposal output:\n";
    private static final String OUTPUT_PREFIX =
            "Frontend implementation specification output:\n";

    private final AiService aiService;
    private final AgentLogRepository agentLogRepository;
    private final WorkflowTaskRepository workflowTaskRepository;

    public FrontendAgentService(
            AiService aiService,
            AgentLogRepository agentLogRepository,
            WorkflowTaskRepository workflowTaskRepository
    ) {
        this.aiService = aiService;
        this.agentLogRepository = agentLogRepository;
        this.workflowTaskRepository = workflowTaskRepository;
    }

    /**
     * Executes only a running FRONTEND task. Task transitions remain owned by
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
            String architecture = findArchitectureOutput(task);
            String output = aiService.generate(
                    buildPrompt(description, architecture), GenerationCapability.FRONTEND);
            if (output == null || output.isBlank()) {
                throw new IllegalStateException(
                        "AI provider returned blank frontend output"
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
            logError(task, "Frontend specification failed: "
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
                    "Frontend task context must not be null"
            );
        }

        if (task.getStage() != TaskStage.FRONTEND) {
            throw new IllegalArgumentException(
                    "Task must belong to the FRONTEND stage"
            );
        }

        if (task.getStatus() != TaskStatus.RUNNING) {
            throw new IllegalStateException(
                    "Frontend task must be RUNNING before execution"
            );
        }
    }

    private String findArchitectureOutput(WorkflowTask frontendTask) {
        WorkflowTask sourceTask = workflowTaskRepository
                .findByWorkflowRunIdAndStage(
                        frontendTask.getWorkflowRun().getId(),
                        TaskStage.ARCHITECTURE
                )
                .orElseThrow(() -> new IllegalArgumentException(
                        "Architecture task output is required"
                ));

        List<AgentLog> logs = agentLogRepository
                .findByWorkflowTaskIdOrderByTimestampAsc(
                        sourceTask.getId()
                );

        return logs.stream()
                .filter(log -> log.getLevel() == LogLevel.INFO)
                .map(AgentLog::getMessage)
                .filter(message -> message != null
                        && message.startsWith(ARCHITECTURE_OUTPUT_PREFIX))
                .map(message -> message.substring(
                        ARCHITECTURE_OUTPUT_PREFIX.length()
                ))
                .filter(output -> !output.isBlank())
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException(
                        "Architecture task output is required"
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

    private String buildPrompt(String description, String architecture) {
        return """
                Return one compact JSON object only, no markdown or code.
                Shape: {"title":"short product title","subtitle":"one sentence",
                "navigation":["Overview","Records","Activity"],
                "features":["short user-facing capability"],
                "theme":{"accent":"#6d5dfc"}}.
                Use at most 3 navigation items and 4 features. Use only the project
                idea and architecture below. Do not output source code, endpoints,
                dependencies, explanations, or invented capabilities.
                Idea: %s
                Architecture: %s
                """.formatted(description, architecture);
    }
}
