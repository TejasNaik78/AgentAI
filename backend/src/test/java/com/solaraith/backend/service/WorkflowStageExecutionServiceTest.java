package com.solaraith.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;
import java.util.UUID;

import com.solaraith.backend.entity.Project;
import com.solaraith.backend.entity.TaskStage;
import com.solaraith.backend.entity.TaskStatus;
import com.solaraith.backend.entity.WorkflowRun;
import com.solaraith.backend.entity.WorkflowTask;
import com.solaraith.backend.repository.WorkflowTaskRepository;
import com.solaraith.backend.security.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class WorkflowStageExecutionServiceTest {

    @Mock private WorkflowTaskRepository workflowTaskRepository;
    @Mock private WorkflowTaskService workflowTaskService;
    @Mock private RequirementAgentService requirementAgentService;
    @Mock private ArchitectureAgentService architectureAgentService;
    @Mock private FrontendAgentService frontendAgentService;
    @Mock private BackendAgentService backendAgentService;
    @Mock private DatabaseAgentService databaseAgentService;
    @Mock private TestingAgentService testingAgentService;
    @Mock private CodeReviewAgentService codeReviewAgentService;
    @Mock private DevOpsAgentService devOpsAgentService;
    @Mock private WorkflowArtifactService artifacts;

    private final UUID projectId = UUID.randomUUID();
    private final UUID workflowId = UUID.randomUUID();
    private final UUID taskId = UUID.randomUUID();
    private final UserPrincipal user = new UserPrincipal(
            UUID.randomUUID(), "owner", "owner@example.com", "password",
            java.util.Collections.emptyList()
    );
    private WorkflowTask task;

    @BeforeEach
    void setUp() {
        Project project = new Project();
        WorkflowRun workflowRun = new WorkflowRun(project);
        workflowRun.setId(workflowId);
        task = new WorkflowTask(workflowRun, TaskStage.REQUIREMENT);
        task.setId(taskId);
        task.setStatus(TaskStatus.RUNNING);
        when(workflowTaskRepository.findByWorkflowRunIdAndStage(
                workflowId, TaskStage.REQUIREMENT
        )).thenReturn(Optional.of(task));
    }

    @Test
    void reloadsManagedContextAndPersistsSuccessfulRequirementOutput() {
        when(requirementAgentService.execute(task)).thenReturn("output");

        service().executeStage(
                projectId, workflowId, user, TaskStage.REQUIREMENT
        );

        verify(requirementAgentService).execute(task);
        verify(workflowTaskService).updateTaskStatus(
                projectId, workflowId, taskId,
                TaskStatus.COMPLETED, user
        );
        assertEquals(TaskStatus.COMPLETED, task.getStatus());
    }

    @Test
    void failsTheStageWhenArtifactValidationFails() {
        when(requirementAgentService.execute(task)).thenReturn("output");
        doThrow(new IllegalArgumentException("Invalid artifact"))
                .when(artifacts).generate(task, "output");

        assertThrows(IllegalArgumentException.class, () ->
                service().executeStage(projectId, workflowId, user, TaskStage.REQUIREMENT));

        verify(workflowTaskService, never()).updateTaskStatus(
                projectId, workflowId, taskId, TaskStatus.COMPLETED, user);
        assertEquals(TaskStatus.FAILED, task.getStatus());
    }

    @Test
    void marksRequirementFailedAndStopsOnAgentFailure() {
        RuntimeException failure = new RuntimeException("AI failed");
        when(requirementAgentService.execute(task)).thenThrow(failure);

        assertThrows(
                RuntimeException.class,
                () -> service().executeStage(
                        projectId, workflowId, user, TaskStage.REQUIREMENT
                )
        );

        verify(workflowTaskService).updateTaskStatus(
                eq(projectId), eq(workflowId), eq(taskId),
                eq(TaskStatus.FAILED), eq(user)
        );
        verify(architectureAgentService, never()).execute(any());
        assertEquals(TaskStatus.FAILED, task.getStatus());
    }

    @Test
    void transitionsWaitingTaskBeforeAgentValidation() {
        task.setStatus(TaskStatus.WAITING);
        when(requirementAgentService.execute(task)).thenReturn("output");

        service().executeStage(
                projectId, workflowId, user, TaskStage.REQUIREMENT
        );

        verify(workflowTaskService).updateTaskStatus(
                projectId, workflowId, taskId,
                TaskStatus.RUNNING, user
        );
        verify(requirementAgentService).execute(task);
    }

    @Test
    void skipsCompletedStagesWhenResuming() {
        task.setStatus(TaskStatus.COMPLETED);
        service().executeStage(projectId, workflowId, user, TaskStage.REQUIREMENT);
        org.mockito.Mockito.verifyNoInteractions(requirementAgentService, artifacts, workflowTaskService);
    }

    private WorkflowStageExecutionService service() {
        return new WorkflowStageExecutionService(
                workflowTaskRepository,
                workflowTaskService,
                requirementAgentService,
                architectureAgentService,
                frontendAgentService,
                backendAgentService,
                databaseAgentService,
                testingAgentService,
                codeReviewAgentService,
                devOpsAgentService, artifacts
        );
    }
}
