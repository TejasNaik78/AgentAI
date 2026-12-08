package com.solaraith.backend.repository;

import com.solaraith.backend.entity.TaskStage;
import com.solaraith.backend.entity.TaskStatus;
import com.solaraith.backend.entity.WorkflowTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface WorkflowTaskRepository extends JpaRepository<WorkflowTask, UUID> {
    List<WorkflowTask> findByWorkflowRunId(UUID workflowRunId);
    Optional<WorkflowTask> findByWorkflowRunIdAndStage(UUID workflowRunId, TaskStage stage);
    List<WorkflowTask> findByWorkflowRunIdAndStatus(UUID workflowRunId, TaskStatus status);
}
