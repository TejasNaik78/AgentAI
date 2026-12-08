package com.solaraith.backend.service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import com.solaraith.backend.dto.WorkflowResponse;
import com.solaraith.backend.dto.WorkflowStartResponse;
import com.solaraith.backend.dto.WorkflowTaskResponse;
import com.solaraith.backend.entity.Project;
import com.solaraith.backend.entity.TaskStage;
import com.solaraith.backend.entity.TaskStatus;
import com.solaraith.backend.entity.WorkflowRun;
import com.solaraith.backend.entity.WorkflowStatus;
import com.solaraith.backend.entity.WorkflowTask;
import com.solaraith.backend.exception.DuplicateResourceException;
import com.solaraith.backend.exception.ResourceNotFoundException;
import com.solaraith.backend.repository.ProjectRepository;
import com.solaraith.backend.repository.WorkflowRunRepository;
import com.solaraith.backend.repository.WorkflowTaskRepository;
import com.solaraith.backend.security.UserPrincipal;

@Service
public class WorkflowServiceImpl implements WorkflowService {

    private final WorkflowRunRepository workflowRunRepository;
    private final WorkflowTaskRepository workflowTaskRepository;
    private final ProjectRepository projectRepository;
    private final WorkflowExecutionService workflowExecutionService;
    private final WorkflowArtifactService workflowArtifacts;

    public WorkflowServiceImpl(
            WorkflowRunRepository workflowRunRepository,
            WorkflowTaskRepository workflowTaskRepository,
            ProjectRepository projectRepository,
            WorkflowExecutionService workflowExecutionService,
            WorkflowArtifactService workflowArtifacts
    ) {
        this.workflowRunRepository = workflowRunRepository;
        this.workflowTaskRepository = workflowTaskRepository;
        this.projectRepository = projectRepository;
        this.workflowExecutionService = workflowExecutionService;
        this.workflowArtifacts = workflowArtifacts;
    }

    @Override
    @Transactional
    public WorkflowResponse createWorkflow(
            UUID projectId,
            UserPrincipal userPrincipal
    ) {
        Project project = getOwnedProject(projectId, userPrincipal);

        WorkflowRun workflowRun = new WorkflowRun(project);

        /*
         * Create one task for every engineering stage.
         *
         * Every task starts in WAITING state.
         */
        for (TaskStage stage : TaskStage.values()) {
            WorkflowTask task = new WorkflowTask(workflowRun, stage);
            workflowRun.getTasks().add(task);
        }

        WorkflowRun saved = workflowRunRepository.save(workflowRun);

        return WorkflowResponse.fromEntity(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<WorkflowResponse> getWorkflows(
            UUID projectId,
            UserPrincipal userPrincipal
    ) {
        getOwnedProject(projectId, userPrincipal);

        return workflowRunRepository.findByProjectId(projectId)
                .stream()
                .map(WorkflowResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public WorkflowResponse getWorkflowById(
            UUID projectId,
            UUID workflowId,
            UserPrincipal userPrincipal
    ) {
        getOwnedProject(projectId, userPrincipal);

        WorkflowRun workflowRun = workflowRunRepository.findById(workflowId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Workflow not found with id: " + workflowId
                ));

        if (!workflowRun.getProject().getId().equals(projectId)) {
            throw new ResourceNotFoundException(
                    "Workflow not found with id: " + workflowId
            );
        }

        return WorkflowResponse.fromEntity(workflowRun);
    }

    @Override
    @Transactional
    public WorkflowResponse updateWorkflowStatus(
            UUID projectId,
            UUID workflowId,
            WorkflowStatus status,
            UserPrincipal userPrincipal
    ) {
        getOwnedProject(projectId, userPrincipal);

        WorkflowRun workflowRun = workflowRunRepository.findById(workflowId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Workflow not found with id: " + workflowId
                ));

        if (!workflowRun.getProject().getId().equals(projectId)) {
            throw new ResourceNotFoundException(
                    "Workflow not found with id: " + workflowId
            );
        }

        if (status == null) {
            throw new IllegalArgumentException(
                    "Workflow status must not be null"
            );
        }

        workflowRun.setStatus(status);

        WorkflowRun updated = workflowRunRepository.save(workflowRun);

        return WorkflowResponse.fromEntity(updated);
    }

    @Override
    @Transactional
    public WorkflowStartResponse startWorkflow(
            UUID projectId,
            UUID workflowId,
            UserPrincipal userPrincipal
    ) {
        return startWorkflow(projectId, workflowId, userPrincipal, false);
    }

    @Override
    @Transactional
    public WorkflowStartResponse startWorkflow(UUID projectId, UUID workflowId, UserPrincipal userPrincipal,
            boolean externalAiConsent) {
        Project project = getOwnedProject(projectId, userPrincipal);
        WorkflowRun workflowRun = getLockedWorkflowForProject(project, workflowId);

        if (workflowRun.getStatus() != WorkflowStatus.PENDING) {
            throw new DuplicateResourceException(
                    "Workflow cannot be started from status: "
                            + workflowRun.getStatus()
            );
        }

        WorkflowTask firstTask = workflowTaskRepository
                .findByWorkflowRunIdAndStage(
                        workflowId,
                        TaskStage.REQUIREMENT
                )
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Requirement task not found for workflow: "
                                + workflowId
                ));

        if (firstTask.getStatus() != TaskStatus.WAITING) {
            throw new DuplicateResourceException(
                    "Requirement task cannot be started from status: "
                            + firstTask.getStatus()
            );
        }

        return queue(workflowRun, firstTask, userPrincipal, externalAiConsent);
    }

    @Override
    @Transactional
    public WorkflowStartResponse retryWorkflow(UUID projectId, UUID workflowId, UserPrincipal userPrincipal) {
        return retryWorkflow(projectId, workflowId, userPrincipal, false);
    }

    @Override
    @Transactional
    public WorkflowStartResponse retryWorkflow(UUID projectId, UUID workflowId, UserPrincipal userPrincipal,
            boolean externalAiConsent) {
        Project project = getOwnedProject(projectId, userPrincipal);
        WorkflowRun run = getLockedWorkflowForProject(project, workflowId);
        if (run.getStatus() != WorkflowStatus.FAILED) {
            throw new DuplicateResourceException("Only failed workflows can be retried");
        }
        List<WorkflowTask> failed = workflowTaskRepository.findByWorkflowRunIdAndStatus(workflowId, TaskStatus.FAILED);
        if (failed.size() != 1) {
            throw new DuplicateResourceException("Workflow must have exactly one failed stage to retry");
        }
        var resumeTask = failed.getFirst();
        var invalidStage = workflowArtifacts.invalidCompletedStage(workflowId, run.getTasks());
        if (invalidStage.isPresent() && invalidStage.get().ordinal() < resumeTask.getStage().ordinal()) {
            TaskStage repair = invalidStage.get();
            for (WorkflowTask task : run.getTasks()) {
                if (task.getStage().ordinal() > repair.ordinal()
                        && task.getStatus() == TaskStatus.COMPLETED) {
                    task.setStatus(TaskStatus.WAITING);
                    workflowTaskRepository.save(task);
                }
            }
            resumeTask.setStatus(TaskStatus.WAITING);
            workflowTaskRepository.save(resumeTask);
            resumeTask = run.getTasks().stream().filter(task -> task.getStage() == repair).findFirst().orElseThrow();
            resumeTask.setStatus(TaskStatus.WAITING);
            workflowTaskRepository.save(resumeTask);
        }
        return queue(run, resumeTask, userPrincipal, externalAiConsent);
    }

    private WorkflowStartResponse queue(WorkflowRun workflowRun, WorkflowTask firstTask, UserPrincipal userPrincipal,
            boolean externalAiConsent) {
        UUID projectId = workflowRun.getProject().getId();
        UUID workflowId = workflowRun.getId();
        workflowRun.setStatus(WorkflowStatus.RUNNING);
        workflowRun.setExternalAiConsent(workflowRun.isExternalAiConsent() || externalAiConsent);
        firstTask.setStatus(TaskStatus.RUNNING);

        WorkflowRun savedWorkflow = workflowRunRepository.save(workflowRun);
        WorkflowTask savedTask = workflowTaskRepository.save(firstTask);

        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                workflowExecutionService.executeWorkflow(projectId, workflowId, userPrincipal,
                        workflowRun.isExternalAiConsent());
            }
        });

        return new WorkflowStartResponse(
                WorkflowResponse.fromEntity(savedWorkflow),
                WorkflowTaskResponse.fromEntity(savedTask)
        );
    }

    private WorkflowRun getLockedWorkflowForProject(
            Project project,
            UUID workflowId
    ) {
        WorkflowRun workflowRun = workflowRunRepository.findByIdForUpdate(workflowId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Workflow not found with id: " + workflowId
                ));

        if (!workflowRun.getProject().getId().equals(project.getId())) {
            throw new ResourceNotFoundException(
                    "Workflow not found with id: " + workflowId
            );
        }

        return workflowRun;
    }

    private Project getOwnedProject(
            UUID projectId,
            UserPrincipal userPrincipal
    ) {
        return projectRepository.findByIdAndUserId(
                        projectId,
                        userPrincipal.getId()
                )
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Project not found with id: " + projectId
                ));
    }
}
