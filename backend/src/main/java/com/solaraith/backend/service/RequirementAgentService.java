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
            String output = aiService.generate(buildPrompt(description));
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
            agentLogRepository.save(new AgentLog(
                    null,
                    task,
                    LogLevel.ERROR,
                    "Requirement analysis failed: "
                            + exception.getMessage()
            ));
            throw exception;
        }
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

    private String buildPrompt(String description) {
        return """
                Analyze the following project requirements and produce a
                structured requirements analysis. Derive every item only from
                the supplied description. Do not invent project-specific facts.
                Keep the result concise (maximum 350 words). Include only the
                core features the user explicitly requested; do not expand scope.
                Put unclear or missing information under Assumptions or
                Ambiguities / Missing Information.

                Use exactly these sections:
                1. Functional Requirements
                2. Non-Functional Requirements
                3. Actors / Users
                4. Core Use Cases and User Stories
                5. Business Rules / Constraints
                6. Assumptions
                7. Acceptance Criteria
                8. Ambiguities / Missing Information
                9. Feature Specifications

                Supplied project description:
                %s
                """.formatted(description);
    }
}
