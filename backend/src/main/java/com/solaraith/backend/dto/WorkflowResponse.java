package com.solaraith.backend.dto;

import com.solaraith.backend.entity.WorkflowRun;
import com.solaraith.backend.entity.WorkflowStatus;

import java.time.LocalDateTime;
import java.util.UUID;

public class WorkflowResponse {

    private UUID id;
    private UUID projectId;
    private WorkflowStatus status;
    private boolean externalAiConsent;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public WorkflowResponse() {
    }

    public WorkflowResponse(
            UUID id,
            UUID projectId,
            WorkflowStatus status,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {
        this(id, projectId, status, false, createdAt, updatedAt);
    }

    public WorkflowResponse(UUID id, UUID projectId, WorkflowStatus status, boolean externalAiConsent,
            LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.id = id;
        this.projectId = projectId;
        this.status = status;
        this.externalAiConsent = externalAiConsent;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public static WorkflowResponse fromEntity(WorkflowRun workflowRun) {
        return new WorkflowResponse(
                workflowRun.getId(),
                workflowRun.getProject().getId(),
                workflowRun.getStatus(),
                workflowRun.isExternalAiConsent(),
                workflowRun.getCreatedAt(),
                workflowRun.getUpdatedAt()
        );
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getProjectId() {
        return projectId;
    }

    public void setProjectId(UUID projectId) {
        this.projectId = projectId;
    }

    public WorkflowStatus getStatus() {
        return status;
    }

    public void setStatus(WorkflowStatus status) {
        this.status = status;
    }

    public boolean isExternalAiConsent() { return externalAiConsent; }

    public void setExternalAiConsent(boolean externalAiConsent) { this.externalAiConsent = externalAiConsent; }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
