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
public class CodeReviewAgentService {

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

    public CodeReviewAgentService(
            AiService aiService,
            AgentLogRepository agentLogRepository,
            WorkflowTaskRepository workflowTaskRepository
    ) {
        this.aiService = aiService;
        this.agentLogRepository = agentLogRepository;
        this.workflowTaskRepository = workflowTaskRepository;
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
            String output = aiService.generate(buildPrompt(
                    description, requirements, architecture, frontend,
                    backend, database, testing
            ));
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
            String testing
    ) {
        return """
                Produce a structured code review and review-readiness
                strategy. Use only the supplied project description and
                prerequisite agent outputs. Remain consistent with all
                supplied architecture and design outputs. Do not invent
                project-specific facts. Clearly distinguish confirmed
                inconsistencies in supplied outputs from risks,
                recommendations, missing requirements, and assumptions.
                Identify contradictions, classify and prioritize findings by
                severity where appropriate, and provide actionable
                recommendations. Do not modify source code. Do not claim
                source code was inspected when it was not supplied. Do not
                invent APIs, classes, components, tables, or dependencies.
                Clearly label assumptions and open questions.

                Use exactly these sections:
                1. Executive Review Summary
                2. Requirements Alignment Review
                3. Architecture Consistency Review
                4. Frontend Design Review
                5. Backend Design Review
                6. Database Design Review
                7. Testing Strategy Review
                8. API Contract Review
                9. Authentication / Authorization Review
                10. Validation / Error Handling Review
                11. Workflow / Agent Execution Review
                12. Data Integrity / Transaction Review
                13. Security Review
                14. Performance / Scalability Review
                15. Maintainability / Code Quality Review
                16. Dependency / Technology Review
                17. Potential Risks / Failure Modes
                18. Missing Requirements / Gaps
                19. Recommended Improvements
                20. Review Priority / Severity Classification
                21. Release Readiness Assessment
                22. Assumptions / Open Questions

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
                """.formatted(
                        description,
                        requirements,
                        architecture,
                        frontend,
                        backend,
                        database,
                        testing
                );
    }
}
