package com.solaraith.backend.repository;

import com.solaraith.backend.entity.Agent;
import com.solaraith.backend.entity.TaskStage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface AgentRepository extends JpaRepository<Agent, UUID> {
    Optional<Agent> findByName(String name);
    Optional<Agent> findByStage(TaskStage stage);
}
