package com.solaraith.backend.service;

import org.springframework.stereotype.Service;

import com.solaraith.backend.entity.AgentLog;
import com.solaraith.backend.entity.LogLevel;
import com.solaraith.backend.entity.Project;
import com.solaraith.backend.entity.TaskStage;
import com.solaraith.backend.entity.TaskStatus;
import com.solaraith.backend.entity.WorkflowTask;
import com.solaraith.backend.repository.AgentLogRepository;

@Service
public class RequirementAgentService {

    private static final String OUTPUT_PREFIX =
            "Requirement analysis output:\n";

    private final AiService aiService;
    private final AgentLogRepository agentLogRepository;

    public RequirementAgentService(
            AiService aiService,
            AgentLogRepository agentLogRepository
    ) {
        this.aiService = aiService;
        this.agentLogRepository = agentLogRepository;
    }

    /**
     * Executes only a running REQUIREMENT task. Task status transitions remain
     * owned by WorkflowTaskService so this service cannot bypass validation.
     */
    public String execute(WorkflowTask task) {
        validateTask(task);

        Project project = task.getWorkflowRun().getProject();
        String description = project.getDescription();
        if (description == null || description.isBlank()) {
            throw new IllegalArgumentException(
                    "Project requirements must not be blank"
            );
        }

        try {
            String output = aiService.generate(buildPrompt(project.getName(), description), GenerationCapability.REQUIREMENTS);
            if (output.isBlank()) {
                throw new IllegalStateException(
                        "AI provider returned blank requirement output"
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
            AgentLog failureLog = new AgentLog(
                    null,
                    task,
                    LogLevel.ERROR,
                    "Requirement analysis failed: " + safeFailureMessage(exception)
            );
            failureLog.setFailureCategory(exception instanceof AiService.GenerationFailure failure
                    ? failure.category() : "REQUIREMENTS_AGENT");
            agentLogRepository.save(failureLog);
            throw exception;
        }
    }

    private String safeFailureMessage(RuntimeException exception) {
        if (exception instanceof AiService.GenerationFailure failure) {
            return failure.getMessage();
        }
        String message = exception.getMessage();
        return message == null || message.isBlank() ? "The generation request failed." : message;
    }

    private void validateTask(WorkflowTask task) {
        if (task == null
                || task.getWorkflowRun() == null
                || task.getWorkflowRun().getProject() == null) {
            throw new IllegalArgumentException(
                    "Requirement task context must not be null"
            );
        }

        if (task.getStage() != TaskStage.REQUIREMENT) {
            throw new IllegalArgumentException(
                    "Task must belong to the REQUIREMENT stage"
            );
        }

        if (task.getStatus() != TaskStatus.RUNNING) {
            throw new IllegalStateException(
                    "Requirement task must be RUNNING before execution"
            );
        }
    }

    private String buildPrompt(String projectName, String description) {
        return """
                Analyze this named project and summarize only requirements explicitly present in its description.
                Keep the answer concise, under 300 words. Do not invent features or repeat input.
                Return plain text using the exact section headings below; no JSON or code fences.

                Sections:
                1. Functional Requirements
                2. Non-Functional Requirements
                3. Actors / Users
                4. Core Use Cases and User Stories
                5. Business Rules / Constraints
                6. Assumptions
                7. Acceptance Criteria
                8. Ambiguities / Missing Information
                9. Feature Specifications

                Project name: %s

                Supplied project description and user instructions:
                %s
                """.formatted(projectName, description);
    }
}
