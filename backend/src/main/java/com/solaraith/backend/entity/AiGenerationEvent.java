package com.solaraith.backend.entity;

import java.time.LocalDateTime;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

/** One observed provider-generation attempt; token fields remain null when the provider omits usage. */
@Entity
@Table(name = "ai_generation_events")
public class AiGenerationEvent {
    public enum Outcome { STARTED, SUCCEEDED, FAILED }

    @Id
    @Column(nullable = false, updatable = false)
    private UUID id;

    @Column(name = "workflow_run_id", nullable = false, updatable = false)
    private UUID workflowRunId;

    @Column(name = "workflow_task_id", nullable = false, updatable = false)
    private UUID workflowTaskId;

    @Column(name = "agent_name", nullable = false, length = 40, updatable = false)
    private String agentName;

    @Column(nullable = false, length = 40, updatable = false)
    private String provider;

    @Column(name = "model_name", nullable = false, length = 128, updatable = false)
    private String modelName;

    @Column(name = "artifact_path", length = 500, updatable = false)
    private String artifactPath;

    @Column(name = "requested_at", nullable = false, updatable = false)
    private LocalDateTime requestedAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Column(name = "duration_ms")
    private Long durationMs;

    @Column(name = "http_status")
    private Integer httpStatus;

    @Column(name = "input_tokens")
    private Integer inputTokens;

    @Column(name = "output_tokens")
    private Integer outputTokens;

    @Column(name = "total_tokens")
    private Integer totalTokens;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Outcome outcome = Outcome.STARTED;

    @Column(name = "error_category", length = 50)
    private String errorCategory;

    @Column(name = "error_details", length = 600)
    private String errorDetails;

    protected AiGenerationEvent() {}

    public AiGenerationEvent(UUID id, UUID workflowRunId, UUID workflowTaskId, String agentName,
            String provider, String modelName, String artifactPath) {
        this.id = id;
        this.workflowRunId = workflowRunId;
        this.workflowTaskId = workflowTaskId;
        this.agentName = agentName;
        this.provider = provider;
        this.modelName = modelName;
        this.artifactPath = artifactPath;
        this.outcome = Outcome.STARTED;
    }

    @PrePersist
    protected void onCreate() {
        if (requestedAt == null) requestedAt = LocalDateTime.now();
    }

    public UUID getId() { return id; }
    public UUID getWorkflowRunId() { return workflowRunId; }
    public UUID getWorkflowTaskId() { return workflowTaskId; }
    public String getAgentName() { return agentName; }
    public String getProvider() { return provider; }
    public String getModelName() { return modelName; }
    public String getArtifactPath() { return artifactPath; }
    public LocalDateTime getRequestedAt() { return requestedAt; }
    public LocalDateTime getCompletedAt() { return completedAt; }
    public Long getDurationMs() { return durationMs; }
    public Integer getHttpStatus() { return httpStatus; }
    public Integer getInputTokens() { return inputTokens; }
    public Integer getOutputTokens() { return outputTokens; }
    public Integer getTotalTokens() { return totalTokens; }
    public Outcome getOutcome() { return outcome; }
    public String getErrorCategory() { return errorCategory; }
    public String getErrorDetails() { return errorDetails; }

    public void complete(LocalDateTime completedAt, long durationMs, Integer httpStatus,
            Integer inputTokens, Integer outputTokens, Outcome outcome,
            String errorCategory, String errorDetails) {
        this.completedAt = completedAt;
        this.durationMs = durationMs;
        this.httpStatus = httpStatus;
        this.inputTokens = inputTokens;
        this.outputTokens = outputTokens;
        this.totalTokens = inputTokens == null || outputTokens == null ? null : inputTokens + outputTokens;
        this.outcome = outcome;
        this.errorCategory = errorCategory;
        this.errorDetails = errorDetails == null ? null
                : errorDetails.substring(0, Math.min(errorDetails.length(), 600));
    }
}
