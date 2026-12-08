package com.solaraith.backend.repository;

import com.solaraith.backend.entity.WorkflowRun;
import com.solaraith.backend.entity.WorkflowStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface WorkflowRunRepository extends JpaRepository<WorkflowRun, UUID> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select w from WorkflowRun w where w.id = :id")
    Optional<WorkflowRun> findByIdForUpdate(@Param("id") UUID id);

    List<WorkflowRun> findByProjectId(UUID projectId);
    List<WorkflowRun> findByProjectIdAndStatus(UUID projectId, WorkflowStatus status);
}
