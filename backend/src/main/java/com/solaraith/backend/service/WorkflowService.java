package com.solaraith.backend.service;

import com.solaraith.backend.dto.WorkflowResponse;
import com.solaraith.backend.dto.WorkflowStartResponse;
import com.solaraith.backend.entity.WorkflowStatus;
import com.solaraith.backend.security.UserPrincipal;

import java.util.List;
import java.util.UUID;

public interface WorkflowService {

    WorkflowResponse createWorkflow(
            UUID projectId,
            UserPrincipal userPrincipal
    );

    List<WorkflowResponse> getWorkflows(
            UUID projectId,
            UserPrincipal userPrincipal
    );

    WorkflowResponse getWorkflowById(
            UUID projectId,
            UUID workflowId,
            UserPrincipal userPrincipal
    );

    WorkflowResponse updateWorkflowStatus(
            UUID projectId,
            UUID workflowId,
            WorkflowStatus status,
            UserPrincipal userPrincipal
    );

    WorkflowStartResponse retryWorkflow(UUID projectId, UUID workflowId, UserPrincipal userPrincipal);

    WorkflowStartResponse retryWorkflow(UUID projectId, UUID workflowId, UserPrincipal userPrincipal, boolean externalAiConsent);

    WorkflowStartResponse startWorkflow(
            UUID projectId,
            UUID workflowId,
            UserPrincipal userPrincipal
    );

    WorkflowStartResponse startWorkflow(UUID projectId, UUID workflowId, UserPrincipal userPrincipal, boolean externalAiConsent);
}
