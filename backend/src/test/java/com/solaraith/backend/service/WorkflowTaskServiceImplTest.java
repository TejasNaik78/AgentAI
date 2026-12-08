package com.solaraith.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.when;

import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.solaraith.backend.entity.Project;
import com.solaraith.backend.entity.AgentLog;
import com.solaraith.backend.entity.LogLevel;
import com.solaraith.backend.entity.TaskStage;
import com.solaraith.backend.entity.TaskStatus;
import com.solaraith.backend.entity.WorkflowRun;
import com.solaraith.backend.entity.WorkflowStatus;
import com.solaraith.backend.entity.WorkflowTask;
import com.solaraith.backend.exception.DuplicateResourceException;
import com.solaraith.backend.exception.ResourceNotFoundException;
import com.solaraith.backend.repository.AgentLogRepository;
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
class WorkflowTaskServiceImplTest {

    private final UUID userId = UUID.randomUUID();
    private final UUID projectId = UUID.randomUUID();
    private final UUID workflowId = UUID.randomUUID();
    private final UUID taskId = UUID.randomUUID();
    private final UserPrincipal userPrincipal = new UserPrincipal(
            userId,
            "owner",
            "owner@example.com",
            "password",
            Collections.emptyList()
    );

    @Mock
    private ProjectRepository projectRepository;

    @Mock
    private WorkflowRunRepository workflowRunRepository;

    @Mock
    private WorkflowTaskRepository workflowTaskRepository;

    @Mock
    private AgentLogRepository agentLogRepository;

    private Project project;
    private WorkflowRun workflowRun;
    private WorkflowTask task;

    @BeforeEach
    void setUp() {
        project = new Project();
        project.setId(projectId);

        workflowRun = new WorkflowRun();
        workflowRun.setId(workflowId);
        workflowRun.setProject(project);
        workflowRun.setStatus(WorkflowStatus.RUNNING);

        task = new WorkflowTask();
        task.setId(taskId);
        task.setWorkflowRun(workflowRun);
        task.setStage(TaskStage.REQUIREMENT);
        task.setStatus(TaskStatus.WAITING);

        when(projectRepository.findByIdAndUserId(projectId, userId))
                .thenReturn(Optional.of(project));
        lenient().when(workflowRunRepository.findById(workflowId))
                .thenReturn(Optional.of(workflowRun));
        lenient().when(workflowTaskRepository.findById(taskId))
                .thenReturn(Optional.of(task));
        lenient().when(workflowTaskRepository.save(task)).thenReturn(task);
    }

    @Test
    void waitingToRunningSucceeds() {
        update(TaskStatus.RUNNING);

        assertEquals(TaskStatus.RUNNING, task.getStatus());
    }

    @Test
    void runningToCompletedSucceeds() {
        task.setStatus(TaskStatus.RUNNING);
        update(TaskStatus.COMPLETED);

        assertEquals(TaskStatus.COMPLETED, task.getStatus());
    }

    @Test
    void runningToFailedSucceeds() {
        task.setStatus(TaskStatus.RUNNING);
        update(TaskStatus.FAILED);

        assertEquals(TaskStatus.FAILED, task.getStatus());
    }

    @Test
    void waitingToCompletedIsRejected() {
        assertThrows(
                DuplicateResourceException.class,
                () -> update(TaskStatus.COMPLETED)
        );
    }

    @Test
    void completedToRunningIsRejected() {
        task.setStatus(TaskStatus.COMPLETED);

        assertThrows(
                DuplicateResourceException.class,
                () -> update(TaskStatus.RUNNING)
        );
    }

    @Test
    void failedToRunningIsRejected() {
        task.setStatus(TaskStatus.FAILED);

        assertThrows(
                DuplicateResourceException.class,
                () -> update(TaskStatus.RUNNING)
        );
    }

    @Test
    void allTasksCompletedCompletesWorkflow() {
        task.setStatus(TaskStatus.RUNNING);
        List<WorkflowTask> tasks = completedTasks();
        when(workflowTaskRepository.findByWorkflowRunId(workflowId))
                .thenReturn(tasks);

        update(TaskStatus.COMPLETED);

        assertEquals(WorkflowStatus.COMPLETED, workflowRun.getStatus());
        verify(workflowRunRepository).save(workflowRun);
    }

    @Test
    void anyFailedTaskFailsWorkflow() {
        task.setStatus(TaskStatus.RUNNING);
        List<WorkflowTask> tasks = List.of(
                completedTask(TaskStage.REQUIREMENT),
                failedTask(TaskStage.ARCHITECTURE)
        );
        when(workflowTaskRepository.findByWorkflowRunId(workflowId))
                .thenReturn(tasks);

        update(TaskStatus.FAILED);

        assertEquals(WorkflowStatus.FAILED, workflowRun.getStatus());
        verify(workflowRunRepository).save(workflowRun);
    }

    @Test
    void ownedWorkflowTasksExposeLatestPersistedFailureReason() {
        when(workflowTaskRepository.findByWorkflowRunId(workflowId)).thenReturn(List.of(task));
        var diagnostic = new AgentLog(null, task, LogLevel.ERROR, "Unexpected import node-fetch");
        diagnostic.setFailureCategory("VALIDATION");
        when(agentLogRepository.findFirstByWorkflowTaskIdAndFailureCategoryIsNotNullOrderByTimestampDesc(taskId))
                .thenReturn(Optional.of(diagnostic));

        var response = service().getWorkflowTasks(projectId, workflowId, userPrincipal).getFirst();

        assertEquals("Unexpected import node-fetch", response.getFailureReason());
        verify(projectRepository).findByIdAndUserId(projectId, userId);
    }

    @Test
    void failureDetailsRemainProtectedByProjectOwnership() {
        when(projectRepository.findByIdAndUserId(projectId, userId)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service().getWorkflowTasks(projectId, workflowId, userPrincipal));

        verify(workflowRunRepository, never()).findById(workflowId);
        verify(agentLogRepository, never())
                .findFirstByWorkflowTaskIdAndFailureCategoryIsNotNullOrderByTimestampDesc(taskId);
    }

    private void update(TaskStatus status) {
        service().updateTaskStatus(
                projectId,
                workflowId,
                taskId,
                status,
                userPrincipal
        );
    }

    private List<WorkflowTask> completedTasks() {
        return List.of(
                completedTask(TaskStage.REQUIREMENT),
                completedTask(TaskStage.ARCHITECTURE),
                completedTask(TaskStage.FRONTEND),
                completedTask(TaskStage.BACKEND),
                completedTask(TaskStage.DATABASE),
                completedTask(TaskStage.TESTING),
                completedTask(TaskStage.CODE_REVIEW),
                completedTask(TaskStage.DEVOPS)
        );
    }

    private WorkflowTask completedTask(TaskStage stage) {
        WorkflowTask completed = new WorkflowTask();
        completed.setWorkflowRun(workflowRun);
        completed.setStage(stage);
        completed.setStatus(TaskStatus.COMPLETED);
        return completed;
    }

    private WorkflowTask failedTask(TaskStage stage) {
        WorkflowTask failed = completedTask(stage);
        failed.setStatus(TaskStatus.FAILED);
        return failed;
    }

    private WorkflowTaskServiceImpl service() {
        return new WorkflowTaskServiceImpl(
                projectRepository,
                workflowRunRepository,
                workflowTaskRepository,
                agentLogRepository
        );
    }
}
