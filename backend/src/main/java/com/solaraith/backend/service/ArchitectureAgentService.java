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
public class ArchitectureAgentService {

    private static final String REQUIREMENT_OUTPUT_PREFIX =
            "Requirement analysis output:\n";
    private static final String OUTPUT_PREFIX =
            "Architecture proposal output:\n";

    private final AiService aiService;
    private final AgentLogRepository agentLogRepository;
    private final WorkflowTaskRepository workflowTaskRepository;

    public ArchitectureAgentService(
            AiService aiService,
            AgentLogRepository agentLogRepository,
            WorkflowTaskRepository workflowTaskRepository
    ) {
        this.aiService = aiService;
        this.agentLogRepository = agentLogRepository;
        this.workflowTaskRepository = workflowTaskRepository;
    }

    /**
     * Executes only a running ARCHITECTURE task. Task transitions remain
     * owned by WorkflowTaskService so this service cannot bypass validation.
     */
    public String execute(WorkflowTask task) {
        validateTask(task);

        Project project = task.getWorkflowRun().getProject();
        String description = project.getDescription();
        if (description == null || description.isBlank()) {
            throw new IllegalArgumentException(
                    "Project context must not be blank"
            );
        }

        String requirements = findRequirementOutput(task);

        try {
            String output = aiService.generate(
                    buildPrompt(description, requirements), GenerationCapability.ARCHITECTURE);
            if (output.isBlank()) {
                throw new IllegalStateException(
                        "AI provider returned blank architecture output"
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
                    "Architecture proposal failed: "
                            + exception.getMessage()
            ));
            throw exception;
        }
    }

    private void validateTask(WorkflowTask task) {
        if (task == null
                || task.getWorkflowRun() == null
                || task.getWorkflowRun().getProject() == null
                || task.getWorkflowRun().getId() == null) {
            throw new IllegalArgumentException(
                    "Architecture task context must not be null"
            );
        }

        if (task.getStage() != TaskStage.ARCHITECTURE) {
            throw new IllegalArgumentException(
                    "Task must belong to the ARCHITECTURE stage"
            );
        }

        if (task.getStatus() != TaskStatus.RUNNING) {
            throw new IllegalStateException(
                    "Architecture task must be RUNNING before execution"
            );
        }
    }

    private String findRequirementOutput(WorkflowTask architectureTask) {
        WorkflowTask requirementTask = workflowTaskRepository
                .findByWorkflowRunIdAndStage(
                        architectureTask.getWorkflowRun().getId(),
                        TaskStage.REQUIREMENT
                )
                .orElseThrow(() -> new IllegalArgumentException(
                        "Requirement task output is required"
                ));

        List<AgentLog> logs = agentLogRepository
                .findByWorkflowTaskIdOrderByTimestampAsc(
                        requirementTask.getId()
                );

        return logs.stream()
                .filter(log -> log.getLevel() == LogLevel.INFO)
                .map(AgentLog::getMessage)
                .filter(message -> message != null
                        && message.startsWith(REQUIREMENT_OUTPUT_PREFIX))
                .map(message -> message.substring(
                        REQUIREMENT_OUTPUT_PREFIX.length()
                ))
                .filter(output -> !output.isBlank())
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException(
                        "Requirement task output is required"
                ));
    }

    private String buildPrompt(String description, String requirements) {
        return """
                Produce a structured software architecture proposal for the
                supplied project context and requirement analysis. Derive
                recommendations from the supplied information only. Clearly
                distinguish supplied facts from recommendations, state
                assumptions explicitly, and identify architecture trade-offs.
                Keep the proposal concise (maximum 500 words). Prefer one simple
                Spring Boot application and PostgreSQL; avoid extra services,
                layers, or technologies unless a requirement needs them.
                Do not invent project-specific requirements.

                Start the proposal with two plain standalone lines in this form,
                using different values when the project requires them:
                API base path: /api
                Backend origin: http://localhost:8080
                List endpoint routes relative to the base path. Keep the Spring
                server context path equal to the API base path. For each protected
                route, state the HTTP authentication transport. Describe sign-in
                credentials separately from how later requests are authenticated.

                Use exactly these sections:
                1. System Architecture / Overall Design
                2. Major Components
                3. Component Responsibilities
                4. Frontend Architecture
                5. Backend Architecture
                6. Database / Data Layer Architecture
                7. API / Integration Boundaries
                8. Authentication / Authorization Approach
                9. Data Flow
                10. Deployment / Runtime Considerations
                11. Technology Choices and Rationale
                12. Architecture Risks / Trade-offs
                13. Assumptions / Open Questions
                14. Application Directory Structure
                15. Implementation Plan
                16. API Base Path

                Supplied project context:
                %s

                Requirement Agent output:
                %s
                """.formatted(description, requirements);
    }
}
