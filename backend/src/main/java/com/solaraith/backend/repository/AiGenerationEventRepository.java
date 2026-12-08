package com.solaraith.backend.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.solaraith.backend.entity.AiGenerationEvent;

public interface AiGenerationEventRepository extends JpaRepository<AiGenerationEvent, UUID> {
    List<AiGenerationEvent> findByWorkflowRunIdOrderByRequestedAtDesc(UUID workflowRunId);
}
