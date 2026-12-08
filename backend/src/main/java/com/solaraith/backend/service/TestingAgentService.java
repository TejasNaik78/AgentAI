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
public class TestingAgentService {

    private static final int MAX_PROMPT_CHARS = 4000;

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
    private static final String OUTPUT_PREFIX =
            "Testing strategy plan output:\n";

    private final AiService aiService;
    private final AgentLogRepository agentLogRepository;
    private final WorkflowTaskRepository workflowTaskRepository;

    public TestingAgentService(
            AiService aiService,
            AgentLogRepository agentLogRepository,
            WorkflowTaskRepository workflowTaskRepository
    ) {
        this.aiService = aiService;
        this.agentLogRepository = agentLogRepository;
        this.workflowTaskRepository = workflowTaskRepository;
    }

    /**
     * Executes only a running TESTING task. Task transitions remain owned by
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
            String output = aiService.generate(buildPrompt(
                    description,
                    requirements,
                    architecture,
                    frontend,
                    backend,
                    database
            ), GenerationCapability.TESTING);
            if (output == null || output.isBlank()) {
                throw new IllegalStateException(
                        "AI provider returned blank testing output"
                );
            }
            agentLogRepository.save(new AgentLog(
                    null, task, LogLevel.INFO, OUTPUT_PREFIX + output
            ));
            return output;
        } catch (RuntimeException exception) {
            logError(task, "Testing strategy generation failed: "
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
                    "Testing task context must not be null"
            );
        }
        if (task.getStage() != TaskStage.TESTING) {
            throw new IllegalArgumentException(
                    "Task must belong to the TESTING stage"
            );
        }
        if (task.getStatus() != TaskStatus.RUNNING) {
            throw new IllegalStateException(
                    "Testing task must be RUNNING before execution"
            );
        }
    }

    private String findOutput(
            WorkflowTask testingTask,
            TaskStage stage,
            String prefix,
            String agentName
    ) {
        WorkflowTask sourceTask = workflowTaskRepository
                .findByWorkflowRunIdAndStage(
                        testingTask.getWorkflowRun().getId(), stage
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
            String database
    ) {
        String prompt = """
                Produce a concise testing plan, maximum 220 words. Use only
                facts in these inputs; do not repeat documents or invent
                features. Cover only relevant unit, integration, API, UI,
                database, security, and edge-case checks. Tests must use
                isolated test data and must not modify production data.

                Use exactly these sections:
                1. Testing Strategy / Overall Approach
                2. Unit Testing Strategy
                3. Integration Testing Strategy
                4. API / Backend Testing
                5. Frontend Testing
                6. Database Testing
                7. Authentication / Authorization Testing
                8. Validation and Error-Handling Tests
                9. Workflow / Agent Execution Testing
                10. Positive Test Scenarios
                11. Negative Test Scenarios
                12. Edge Cases
                13. Regression Testing
                14. Performance / Load Testing Considerations
                15. Security Testing Considerations
                16. Test Data Strategy
                17. Test Environment Requirements
                18. Automation / CI Testing Strategy
                19. Acceptance / Release Criteria
                20. Assumptions / Open Questions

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
                """.formatted(
                        excerpt(description, 300),
                        excerpt(requirements, 400),
                        excerpt(architecture, 350),
                        excerpt(frontend, 350),
                        excerpt(backend, 350),
                        excerpt(database, 300)
                );
        return prompt.length() <= MAX_PROMPT_CHARS
                ? prompt
                : prompt.substring(0, MAX_PROMPT_CHARS - 20) + "\n[context shortened]";
    }

    private String excerpt(String value, int maxChars) {
        if (value == null || value.isBlank()) return "(not supplied)";
        String compact = value.replaceAll("\\s+", " ").strip();
        return compact.length() <= maxChars ? compact : compact.substring(0, maxChars) + " [shortened]";
    }
}
