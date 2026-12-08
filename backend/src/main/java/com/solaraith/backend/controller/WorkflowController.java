package com.solaraith.backend.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.solaraith.backend.dto.WorkflowResponse;
import com.solaraith.backend.dto.WorkflowStartResponse;
import com.solaraith.backend.entity.WorkflowStatus;
import com.solaraith.backend.security.UserPrincipal;
import com.solaraith.backend.exception.DuplicateResourceException;
import com.solaraith.backend.service.WorkflowService;

@RestController
@RequestMapping("/projects/{projectId}/workflows")
public class WorkflowController {

    private final WorkflowService workflowService;

    public WorkflowController(WorkflowService workflowService) {
        this.workflowService = workflowService;
    }

    @PostMapping
    public ResponseEntity<WorkflowResponse> createWorkflow(
            @PathVariable UUID projectId,
            @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        WorkflowResponse response = workflowService.createWorkflow(
                projectId,
                userPrincipal
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @GetMapping
    public ResponseEntity<List<WorkflowResponse>> getWorkflows(
            @PathVariable UUID projectId,
            @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        List<WorkflowResponse> workflows = workflowService.getWorkflows(
                projectId,
                userPrincipal
        );

        return ResponseEntity.ok(workflows);
    }

    @GetMapping("/{workflowId}")
    public ResponseEntity<WorkflowResponse> getWorkflowById(
            @PathVariable UUID projectId,
            @PathVariable UUID workflowId,
            @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        WorkflowResponse response = workflowService.getWorkflowById(
                projectId,
                workflowId,
                userPrincipal
        );

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{workflowId}/status")
    public ResponseEntity<WorkflowResponse> updateWorkflowStatus(
            @PathVariable UUID projectId,
            @PathVariable UUID workflowId,
            @RequestParam WorkflowStatus status,
            @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        if (status == WorkflowStatus.COMPLETED) {
            throw new DuplicateResourceException("Completion is recorded by workflow execution");
        }
        WorkflowResponse response = workflowService.updateWorkflowStatus(
                projectId,
                workflowId,
                status,
                userPrincipal
        );

        return ResponseEntity.ok(response);
    }

    @PostMapping("/{workflowId}/retry")
    public WorkflowStartResponse retryWorkflow(
            @PathVariable UUID projectId,
            @PathVariable UUID workflowId,
            @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        return workflowService.retryWorkflow(projectId, workflowId, userPrincipal);
    }

    @PostMapping("/{workflowId}/start")
    public ResponseEntity<WorkflowStartResponse> startWorkflow(
            @PathVariable UUID projectId,
            @PathVariable UUID workflowId,
            @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        WorkflowStartResponse response = workflowService.startWorkflow(
                projectId,
                workflowId,
                userPrincipal
        );

        return ResponseEntity.ok(response);
    }
}