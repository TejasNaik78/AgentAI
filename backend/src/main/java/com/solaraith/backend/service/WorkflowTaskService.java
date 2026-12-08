package com.solaraith.backend.service;

import java.util.List;
import java.util.UUID;

import com.solaraith.backend.dto.WorkflowTaskResponse;
import com.solaraith.backend.entity.TaskStatus;
import com.solaraith.backend.security.UserPrincipal;

public interface WorkflowTaskService {

    List<WorkflowTaskResponse> getWorkflowTasks(
            UUID projectId,
            UUID workflowId,
            UserPrincipal userPrincipal
    );

    WorkflowTaskResponse updateTaskStatus(
            UUID projectId,
            UUID workflowId,
            UUID taskId,
            TaskStatus status,
            UserPrincipal userPrincipal
    );
}