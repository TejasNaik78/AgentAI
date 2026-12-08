package com.solaraith.backend.dto;

import java.time.LocalDateTime;
import java.util.UUID;

import com.solaraith.backend.entity.AiGenerationEvent;

/** Safe, read-only telemetry for one provider generation attempt. */
public record AiGenerationActivityResponse(
        UUID requestId,
        UUID workflowTaskId,
        String agentName,
        String provider,
        String model,
        String artifactPath,
        LocalDateTime requestedAt,
        LocalDateTime completedAt,
        Long durationMs,
        Integer httpStatus,
        Integer inputTokens,
        Integer outputTokens,
        Integer totalTokens,
        AiGenerationEvent.Outcome outcome,
        String errorCategory,
        String errorDetails
) {
    public static AiGenerationActivityResponse from(AiGenerationEvent event) {
        return new AiGenerationActivityResponse(event.getId(), event.getWorkflowTaskId(), event.getAgentName(),
                event.getProvider(), event.getModelName(), event.getArtifactPath(), event.getRequestedAt(),
                event.getCompletedAt(), event.getDurationMs(), event.getHttpStatus(), event.getInputTokens(),
                event.getOutputTokens(), event.getTotalTokens(), event.getOutcome(), event.getErrorCategory(),
                event.getErrorDetails());
    }
}
