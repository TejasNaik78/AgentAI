package com.solaraith.backend.service;

import static org.mockito.Mockito.inOrder;

import java.util.UUID;

import com.solaraith.backend.entity.TaskStage;
import com.solaraith.backend.security.UserPrincipal;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InOrder;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class WorkflowExecutionServiceTest {

    @Mock private WorkflowStageExecutionService stageExecutionService;

    private final UUID projectId = UUID.randomUUID();
    private final UUID workflowId = UUID.randomUUID();
    private final UserPrincipal user = new UserPrincipal(
            UUID.randomUUID(), "owner", "owner@example.com", "password",
            java.util.Collections.emptyList()
    );
    @Test
    void executesAllStagesInOrder() {
        service().executeWorkflow(projectId, workflowId, user);

        InOrder order = inOrder(
                stageExecutionService
        );
        for (TaskStage stage : TaskStage.values()) {
            order.verify(stageExecutionService).markRunning(projectId, workflowId, user, stage);
            order.verify(stageExecutionService).executeStage(
                    projectId, workflowId, user, stage
            );
        }
    }

    private WorkflowExecutionService service() {
        return new WorkflowExecutionService(stageExecutionService);
    }
}
