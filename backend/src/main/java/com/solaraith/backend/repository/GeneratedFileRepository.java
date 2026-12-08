package com.solaraith.backend.repository;

import com.solaraith.backend.entity.GeneratedFile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface GeneratedFileRepository extends JpaRepository<GeneratedFile, UUID> {
    List<GeneratedFile> findByProjectId(UUID projectId);
    List<GeneratedFile> findByWorkflowRunId(UUID workflowRunId);
    Optional<GeneratedFile> findByProjectIdAndPath(UUID projectId, String path);
}
