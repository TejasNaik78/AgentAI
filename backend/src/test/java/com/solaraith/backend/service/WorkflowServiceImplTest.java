package com.solaraith.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Collections;
import java.util.Optional;
import java.util.UUID;

import com.solaraith.backend.dto.WorkflowStartResponse;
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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class WorkflowServiceImplTest {

    private final UUID userId = UUID.randomUUID();
    private final UUID projectId = UUID.randomUUID();
    private final UUID workflowId = UUID.randomUUID();
    private final UserPrincipal userPrincipal = new UserPrincipal(
            userId,
            "owner",
            "owner@example.com",
            "password",
            Collections.emptyList()
    );

    @Mock
    private WorkflowRunRepository workflowRunRepository;

    @Mock
    private WorkflowTaskRepository workflowTaskRepository;

    @Mock
    private ProjectRepository projectRepository;

    @Mock private WorkflowExecutionService workflowExecutionService;

    private Project project;
    private WorkflowRun workflowRun;
    private WorkflowTask requirementTask;

    @BeforeEach
    void setUp() {
        project = new Project();
        project.setId(projectId);

        workflowRun = new WorkflowRun();
        workflowRun.setId(workflowId);
        workflowRun.setProject(project);
        workflowRun.setStatus(WorkflowStatus.PENDING);

        requirementTask = new WorkflowTask();
        requirementTask.setId(UUID.randomUUID());
        requirementTask.setWorkflowRun(workflowRun);
        requirementTask.setStage(TaskStage.REQUIREMENT);
        requirementTask.setStatus(TaskStatus.WAITING);
    }

    @Test
    void startWorkflowReturnsAfterSchedulingExecution() {
        stubOwnedWorkflow();
        when(workflowTaskRepository.findByWorkflowRunIdAndStage(
                workflowId,
                TaskStage.REQUIREMENT
        )).thenReturn(Optional.of(requirementTask));
        when(workflowRunRepository.save(workflowRun)).thenReturn(workflowRun);
        when(workflowTaskRepository.save(requirementTask))
                .thenReturn(requirementTask);
        org.springframework.transaction.support.TransactionSynchronizationManager.initSynchronization();
        WorkflowStartResponse response;
        try {
            response = service().startWorkflow(projectId, workflowId, userPrincipal);
            org.mockito.Mockito.verifyNoInteractions(workflowExecutionService);
            org.springframework.transaction.support.TransactionSynchronizationManager
                    .getSynchronizations().forEach(
                            org.springframework.transaction.support.TransactionSynchronization::afterCommit);
        } finally {
            org.springframework.transaction.support.TransactionSynchronizationManager.clearSynchronization();
        }

        assertEquals(WorkflowStatus.RUNNING, workflowRun.getStatus());
        assertEquals(TaskStatus.RUNNING, requirementTask.getStatus());
        assertEquals(WorkflowStatus.RUNNING, response.getWorkflow().getStatus());
        assertEquals(TaskStatus.RUNNING.name(),
                response.getFirstTask().getStatus());
        verify(workflowExecutionService).executeWorkflow(
                projectId, workflowId, userPrincipal, false
        );
    }

    @Test
    void startWorkflowRejectsAlreadyRunningWorkflow() {
        workflowRun.setStatus(WorkflowStatus.RUNNING);
        stubOwnedWorkflow();

        assertThrows(
                DuplicateResourceException.class,
                () -> service().startWorkflow(
                        projectId,
                        workflowId,
                        userPrincipal
                )
        );
    }

    @Test
    void startWorkflowRejectsCompletedWorkflow() {
        workflowRun.setStatus(WorkflowStatus.COMPLETED);
        stubOwnedWorkflow();

        assertThrows(
                DuplicateResourceException.class,
                () -> service().startWorkflow(
                        projectId,
                        workflowId,
                        userPrincipal
                )
        );
    }

    @Test
    void startWorkflowRejectsFailedWorkflow() {
        workflowRun.setStatus(WorkflowStatus.FAILED);
        stubOwnedWorkflow();

        assertThrows(
                DuplicateResourceException.class,
                () -> service().startWorkflow(
                        projectId,
                        workflowId,
                        userPrincipal
                )
        );
    }

    @Test
    void startWorkflowRejectsNonWaitingRequirementTask() {
        requirementTask.setStatus(TaskStatus.COMPLETED);
        stubOwnedWorkflow();
        when(workflowTaskRepository.findByWorkflowRunIdAndStage(
                workflowId,
                TaskStage.REQUIREMENT
        )).thenReturn(Optional.of(requirementTask));

        assertThrows(
                DuplicateResourceException.class,
                () -> service().startWorkflow(
                        projectId,
                        workflowId,
                        userPrincipal
                )
        );
    }

    @Test
    void startWorkflowRejectsProjectNotOwnedByUser() {
        when(projectRepository.findByIdAndUserId(projectId, userId))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> service().startWorkflow(
                        projectId,
                        workflowId,
                        userPrincipal
                )
        );
    }

    @Test
    void startWorkflowRejectsWorkflowFromAnotherProject() {
        Project anotherProject = new Project();
        anotherProject.setId(UUID.randomUUID());
        workflowRun.setProject(anotherProject);
        stubOwnedWorkflow();

        assertThrows(
                ResourceNotFoundException.class,
                () -> service().startWorkflow(
                        projectId,
                        workflowId,
                        userPrincipal
                )
        );
    }

    @Test
    void startWorkflowRejectsInvalidWorkflowId() {
        when(projectRepository.findByIdAndUserId(projectId, userId))
                .thenReturn(Optional.of(project));
        when(workflowRunRepository.findByIdForUpdate(workflowId))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> service().startWorkflow(
                        projectId,
                        workflowId,
                        userPrincipal
                )
        );
    }

    @Test
    void retriesOnlyTheFailedStageAndRejectsAnotherRetryWhileRunning() {
        stubOwnedWorkflow();
        workflowRun.setStatus(WorkflowStatus.FAILED);
        requirementTask.setStatus(TaskStatus.FAILED);
        when(workflowTaskRepository.findByWorkflowRunIdAndStatus(workflowId, TaskStatus.FAILED))
                .thenReturn(java.util.List.of(requirementTask));
        when(workflowRunRepository.save(workflowRun)).thenReturn(workflowRun);
        when(workflowTaskRepository.save(requirementTask)).thenReturn(requirementTask);

        var service = service();
        org.springframework.transaction.support.TransactionSynchronizationManager.initSynchronization();
        try {
            service.retryWorkflow(projectId, workflowId, userPrincipal);
            assertEquals(WorkflowStatus.RUNNING, workflowRun.getStatus());
            assertEquals(TaskStatus.RUNNING, requirementTask.getStatus());
            assertThrows(DuplicateResourceException.class,
                    () -> service.retryWorkflow(projectId, workflowId, userPrincipal));
            org.mockito.Mockito.verifyNoInteractions(workflowExecutionService);
            org.springframework.transaction.support.TransactionSynchronizationManager.getSynchronizations()
                    .forEach(org.springframework.transaction.support.TransactionSynchronization::afterCommit);
        } finally {
            org.springframework.transaction.support.TransactionSynchronizationManager.clearSynchronization();
        }
        verify(workflowRunRepository, org.mockito.Mockito.times(2)).findByIdForUpdate(workflowId);
        verify(workflowExecutionService).executeWorkflow(projectId, workflowId, userPrincipal, false);
    }

    @Test
    void retryRejectsUnownedProjectsAndWorkflowsFromAnotherProject() {
        when(projectRepository.findByIdAndUserId(projectId, userId)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class,
                () -> service().retryWorkflow(projectId, workflowId, userPrincipal));

        Project anotherProject = new Project();
        anotherProject.setId(UUID.randomUUID());
        workflowRun.setProject(anotherProject);
        workflowRun.setStatus(WorkflowStatus.FAILED);
        stubOwnedProject();
        when(workflowRunRepository.findByIdForUpdate(workflowId)).thenReturn(Optional.of(workflowRun));
        assertThrows(ResourceNotFoundException.class,
                () -> service().retryWorkflow(projectId, workflowId, userPrincipal));
    }

    @Test
    void retriesInvalidFrontendBeforeTheFailedBackendWithoutResettingRequirements() {
        stubOwnedWorkflow();
        workflowRun.setStatus(WorkflowStatus.FAILED);
        requirementTask.setStatus(TaskStatus.COMPLETED);
        var architecture = task(TaskStage.ARCHITECTURE, TaskStatus.COMPLETED);
        var frontend = new WorkflowTask(workflowRun, TaskStage.FRONTEND);
        frontend.setId(UUID.randomUUID());
        frontend.setStatus(TaskStatus.COMPLETED);
        var backend = new WorkflowTask(workflowRun, TaskStage.BACKEND);
        backend.setId(UUID.randomUUID());
        backend.setStatus(TaskStatus.FAILED);
        workflowRun.getTasks().addAll(java.util.List.of(requirementTask, architecture, frontend, backend));
        when(workflowTaskRepository.findByWorkflowRunIdAndStatus(workflowId, TaskStatus.FAILED))
                .thenReturn(java.util.List.of(backend));
        when(artifacts.invalidCompletedStage(workflowId, workflowRun.getTasks()))
                .thenReturn(Optional.of(TaskStage.FRONTEND));
        when(workflowRunRepository.save(workflowRun)).thenReturn(workflowRun);
        when(workflowTaskRepository.save(frontend)).thenReturn(frontend);
        when(workflowTaskRepository.save(backend)).thenReturn(backend);

        org.springframework.transaction.support.TransactionSynchronizationManager.initSynchronization();
        try {
            var response = service().retryWorkflow(projectId, workflowId, userPrincipal);
            assertEquals(frontend.getId(), response.getFirstTask().getId());
            assertEquals(TaskStatus.COMPLETED, requirementTask.getStatus());
            assertEquals(TaskStatus.COMPLETED, architecture.getStatus());
            assertEquals(TaskStatus.RUNNING, frontend.getStatus());
            assertEquals(TaskStatus.WAITING, backend.getStatus());
            verify(workflowTaskRepository).save(backend);
        } finally {
            org.springframework.transaction.support.TransactionSynchronizationManager.clearSynchronization();
        }
    }

    @Test
    void reopensEarliestInvalidStageAndInvalidatesCompletedDependents() {
        stubOwnedWorkflow();
        workflowRun.setStatus(WorkflowStatus.FAILED);
        requirementTask.setStatus(TaskStatus.COMPLETED);
        var architecture = task(TaskStage.ARCHITECTURE, TaskStatus.COMPLETED);
        var frontend = task(TaskStage.FRONTEND, TaskStatus.COMPLETED);
        var backend = task(TaskStage.BACKEND, TaskStatus.COMPLETED);
        var database = task(TaskStage.DATABASE, TaskStatus.FAILED);
        var testing = task(TaskStage.TESTING, TaskStatus.WAITING);
        workflowRun.getTasks().addAll(java.util.List.of(
                requirementTask, architecture, frontend, backend, database, testing));
        when(workflowTaskRepository.findByWorkflowRunIdAndStatus(workflowId, TaskStatus.FAILED))
                .thenReturn(java.util.List.of(database));
        when(artifacts.invalidCompletedStage(workflowId, workflowRun.getTasks()))
                .thenReturn(Optional.of(TaskStage.ARCHITECTURE));
        when(workflowRunRepository.save(workflowRun)).thenReturn(workflowRun);
        when(workflowTaskRepository.save(org.mockito.ArgumentMatchers.any(WorkflowTask.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        org.springframework.transaction.support.TransactionSynchronizationManager.initSynchronization();
        try {
            var response = service().retryWorkflow(projectId, workflowId, userPrincipal);
            assertEquals(architecture.getId(), response.getFirstTask().getId());
            assertEquals(TaskStatus.COMPLETED, requirementTask.getStatus());
            assertEquals(TaskStatus.RUNNING, architecture.getStatus());
            assertEquals(TaskStatus.WAITING, frontend.getStatus());
            assertEquals(TaskStatus.WAITING, backend.getStatus());
            assertEquals(TaskStatus.WAITING, database.getStatus());
            assertEquals(TaskStatus.WAITING, testing.getStatus());
            verify(workflowTaskRepository).save(frontend);
            verify(workflowTaskRepository).save(backend);
        } finally {
            org.springframework.transaction.support.TransactionSynchronizationManager.clearSynchronization();
        }
    }

    private WorkflowTask task(TaskStage stage, TaskStatus status) {
        var task = new WorkflowTask(workflowRun, stage);
        task.setId(UUID.randomUUID());
        task.setStatus(status);
        return task;
    }

    private void stubOwnedWorkflow() {
        stubOwnedProject();
        when(workflowRunRepository.findByIdForUpdate(workflowId))
                .thenReturn(Optional.of(workflowRun));
    }

    private void stubOwnedProject() {
        when(projectRepository.findByIdAndUserId(projectId, userId)).thenReturn(Optional.of(project));
    }

    private final WorkflowArtifactService artifacts = org.mockito.Mockito.mock(WorkflowArtifactService.class);

    private WorkflowServiceImpl service() {
        return new WorkflowServiceImpl(
                workflowRunRepository, workflowTaskRepository, projectRepository,
                workflowExecutionService, artifacts
        );
    }
}
