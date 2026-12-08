package com.solaraith.backend.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.solaraith.backend.dto.WorkflowTaskResponse;
import com.solaraith.backend.entity.TaskStatus;
import com.solaraith.backend.security.UserPrincipal;
import com.solaraith.backend.exception.DuplicateResourceException;
import com.solaraith.backend.service.WorkflowTaskService;

@RestController
@RequestMapping("/projects/{projectId}/workflows/{workflowId}/tasks")
public class WorkflowTaskController {

    private final WorkflowTaskService workflowTaskService;

    public WorkflowTaskController(
            WorkflowTaskService workflowTaskService
    ) {
        this.workflowTaskService = workflowTaskService;
    }

    @GetMapping
    public ResponseEntity<List<WorkflowTaskResponse>> getWorkflowTasks(
            @PathVariable UUID projectId,
            @PathVariable UUID workflowId,
            @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        List<WorkflowTaskResponse> tasks =
                workflowTaskService.getWorkflowTasks(
                        projectId,
                        workflowId,
                        userPrincipal
                );

        return ResponseEntity.ok(tasks);
    }

    @PutMapping("/{taskId}/status")
    public ResponseEntity<WorkflowTaskResponse> updateTaskStatus(
            @PathVariable UUID projectId,
            @PathVariable UUID workflowId,
            @PathVariable UUID taskId,
            @RequestParam TaskStatus status,
            @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        if (status == TaskStatus.COMPLETED) {
            throw new DuplicateResourceException("Completion is recorded by workflow execution");
        }
        WorkflowTaskResponse task = workflowTaskService.updateTaskStatus(
                projectId,
                workflowId,
                taskId,
                status,
                userPrincipal
        );

        return ResponseEntity.ok(task);
    }
}