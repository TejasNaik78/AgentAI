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
public class DevOpsAgentService {

    private static final String[] OUTPUT_PREFIXES = {
            "Requirement analysis output:\n",
            "Architecture proposal output:\n",
            "Frontend implementation specification output:\n",
            "Backend implementation plan output:\n",
            "Database design plan output:\n",
            "Testing strategy plan output:\n",
            "Code review strategy output:\n"
    };
    private static final TaskStage[] PREREQUISITE_STAGES = {
            TaskStage.REQUIREMENT, TaskStage.ARCHITECTURE,
            TaskStage.FRONTEND, TaskStage.BACKEND,
            TaskStage.DATABASE, TaskStage.TESTING,
            TaskStage.CODE_REVIEW
    };
    private static final String OUTPUT_PREFIX =
            "DevOps strategy plan output:\n";

    private final AiService aiService;
    private final AgentLogRepository agentLogRepository;
    private final WorkflowTaskRepository workflowTaskRepository;

    public DevOpsAgentService(
            AiService aiService,
            AgentLogRepository agentLogRepository,
            WorkflowTaskRepository workflowTaskRepository
    ) {
        this.aiService = aiService;
        this.agentLogRepository = agentLogRepository;
        this.workflowTaskRepository = workflowTaskRepository;
    }

    /**
     * Executes only a running DEVOPS task. This service only produces a plan;
     * deployment and infrastructure changes remain outside its scope.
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
            String[] outputs = new String[PREREQUISITE_STAGES.length];
            for (int index = 0; index < PREREQUISITE_STAGES.length; index++) {
                outputs[index] = findOutput(
                        task,
                        PREREQUISITE_STAGES[index],
                        OUTPUT_PREFIXES[index],
                        PREREQUISITE_STAGES[index].name()
                );
            }
            String output = aiService.generate(buildPrompt(
                    description,
                    outputs[0],
                    outputs[1],
                    outputs[2],
                    outputs[3],
                    outputs[4],
                    outputs[5],
                    outputs[6]
            ), GenerationCapability.DEVOPS);
            if (output == null || output.isBlank()) {
                throw new IllegalStateException(
                        "AI provider returned blank DevOps output"
                );
            }
            agentLogRepository.save(new AgentLog(
                    null, task, LogLevel.INFO, OUTPUT_PREFIX + output
            ));
            return output;
        } catch (RuntimeException exception) {
            logError(task, "DevOps strategy generation failed: "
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
                    "DevOps task context must not be null"
            );
        }
        if (task.getStage() != TaskStage.DEVOPS) {
            throw new IllegalArgumentException(
                    "Task must belong to the DEVOPS stage"
            );
        }
        if (task.getStatus() != TaskStatus.RUNNING) {
            throw new IllegalStateException(
                    "DevOps task must be RUNNING before execution"
            );
        }
    }

    private String findOutput(
            WorkflowTask devOpsTask,
            TaskStage stage,
            String prefix,
            String agentName
    ) {
        WorkflowTask sourceTask = workflowTaskRepository
                .findByWorkflowRunIdAndStage(
                        devOpsTask.getWorkflowRun().getId(), stage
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
            String codeReview
    ) {
        return """
                Give local run/build instructions only (max 100 words). No
                cloud deployment is configured: explicitly say deployment is
                not performed. Never claim commands were run. Include only
                required environment variables, safe startup order, and simple
                verification commands. Use placeholders for secrets. Preserve
                the existing React/Vite, Spring Boot, and PostgreSQL stack.
                Requirements: %s
                Architecture: %s
                UI: %s
                Backend: %s
                Database: %s
                Validation plan: %s
                Review: %s
                """.formatted(
                        requirements,
                        architecture,
                        frontend,
                        backend,
                        database,
                        testing,
                        codeReview
                );
    }
}
