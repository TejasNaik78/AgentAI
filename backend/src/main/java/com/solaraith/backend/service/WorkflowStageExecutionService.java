package com.solaraith.backend.service;

import java.util.UUID;
import java.util.function.Function;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.solaraith.backend.entity.TaskStage;
import com.solaraith.backend.entity.TaskStatus;
import com.solaraith.backend.entity.WorkflowTask;
import com.solaraith.backend.exception.ResourceNotFoundException;
import com.solaraith.backend.repository.WorkflowTaskRepository;
import com.solaraith.backend.security.UserPrincipal;

@Service
public class WorkflowStageExecutionService {

    private final WorkflowTaskRepository workflowTaskRepository;
    private final WorkflowTaskService workflowTaskService;
    private final RequirementAgentService requirementAgentService;
    private final ArchitectureAgentService architectureAgentService;
    private final FrontendAgentService frontendAgentService;
    private final BackendAgentService backendAgentService;
    private final DatabaseAgentService databaseAgentService;
    private final TestingAgentService testingAgentService;
    private final CodeReviewAgentService codeReviewAgentService;
    private final DevOpsAgentService devOpsAgentService;
    private final WorkflowArtifactService artifacts;

    public WorkflowStageExecutionService(
            WorkflowTaskRepository workflowTaskRepository,
            WorkflowTaskService workflowTaskService,
            RequirementAgentService requirementAgentService,
            ArchitectureAgentService architectureAgentService,
            FrontendAgentService frontendAgentService,
            BackendAgentService backendAgentService,
            DatabaseAgentService databaseAgentService,
            TestingAgentService testingAgentService,
            CodeReviewAgentService codeReviewAgentService,
            DevOpsAgentService devOpsAgentService,
            WorkflowArtifactService artifacts
    ) {
        this.workflowTaskRepository = workflowTaskRepository;
        this.workflowTaskService = workflowTaskService;
        this.requirementAgentService = requirementAgentService;
        this.architectureAgentService = architectureAgentService;
        this.frontendAgentService = frontendAgentService;
        this.backendAgentService = backendAgentService;
        this.databaseAgentService = databaseAgentService;
        this.testingAgentService = testingAgentService;
        this.codeReviewAgentService = codeReviewAgentService;
        this.devOpsAgentService = devOpsAgentService;
        this.artifacts = artifacts;
    }

    @Transactional
    public void markRunning(UUID projectId, UUID workflowId, UserPrincipal userPrincipal, TaskStage stage) {
        WorkflowTask task = findTask(workflowId, stage);
        if (task.getStatus() == TaskStatus.WAITING) {
            workflowTaskService.updateTaskStatus(projectId, workflowId, task.getId(), TaskStatus.RUNNING, userPrincipal);
        }
    }

    private WorkflowTask findTask(UUID workflowId, TaskStage stage) {
        return workflowTaskRepository.findByWorkflowRunIdAndStage(workflowId, stage)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found for workflow stage: " + stage));
    }

    @Transactional(noRollbackFor = RuntimeException.class)
    public void executeStage(
            UUID projectId,
            UUID workflowId,
            UserPrincipal userPrincipal,
            TaskStage stage
    ) {
        WorkflowTask task = findTask(workflowId, stage);

        if (task.getStatus() == TaskStatus.COMPLETED) {
            return;
        }

        GenerationTaskContext.withTask(task, () -> {
            try {
                if (task.getStatus() == TaskStatus.WAITING) {
                    workflowTaskService.updateTaskStatus(
                            projectId, workflowId, task.getId(),
                            TaskStatus.RUNNING, userPrincipal
                    );
                    task.setStatus(TaskStatus.RUNNING);
                }

                String report = artifacts.savedReport(task).orElseGet(() -> agentFor(stage).apply(task));
                artifacts.generate(task, report);
                workflowTaskService.updateTaskStatus(
                        projectId, workflowId, task.getId(),
                        TaskStatus.COMPLETED, userPrincipal
                );
                task.setStatus(TaskStatus.COMPLETED);
                return null;
            } catch (RuntimeException exception) {
                if (task.getStatus() == TaskStatus.RUNNING) {
                    workflowTaskService.updateTaskStatus(
                            projectId, workflowId, task.getId(),
                            TaskStatus.FAILED, userPrincipal
                    );
                    task.setStatus(TaskStatus.FAILED);
                }
                throw exception;
            }
        });
    }

    private Function<WorkflowTask, String> agentFor(TaskStage stage) {
        return switch (stage) {
            case REQUIREMENT -> requirementAgentService::execute;
            case ARCHITECTURE -> architectureAgentService::execute;
            case FRONTEND -> frontendAgentService::execute;
            case BACKEND -> backendAgentService::execute;
            case DATABASE -> databaseAgentService::execute;
            case TESTING -> testingAgentService::execute;
            case CODE_REVIEW -> codeReviewAgentService::execute;
            case DEVOPS -> devOpsAgentService::execute;
        };
    }
}
