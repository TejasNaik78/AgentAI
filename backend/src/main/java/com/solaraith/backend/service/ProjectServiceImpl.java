package com.solaraith.backend.service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.solaraith.backend.dto.ProjectCreateRequest;
import com.solaraith.backend.dto.ProjectResponse;
import com.solaraith.backend.dto.ProjectUpdateRequest;
import com.solaraith.backend.entity.Project;
import com.solaraith.backend.entity.User;
import com.solaraith.backend.exception.ResourceNotFoundException;
import com.solaraith.backend.repository.ProjectRepository;
import com.solaraith.backend.repository.UserRepository;
import com.solaraith.backend.security.UserPrincipal;

@Service
public class ProjectServiceImpl implements ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    public ProjectServiceImpl(
            ProjectRepository projectRepository,
            UserRepository userRepository
    ) {
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional
    public ProjectResponse createProject(
            ProjectCreateRequest request,
            UserPrincipal userPrincipal
    ) {
        User owner = userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found with id: " + userPrincipal.getId()
                ));

        Project project = new Project(
                request.getName().trim(),
                request.getDescription() != null
                        ? request.getDescription().trim()
                        : null,
                owner
        );

        Project saved = projectRepository.save(project);

        return ProjectResponse.fromEntity(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectResponse> getProjects(
            UserPrincipal userPrincipal
    ) {
        return projectRepository.findByUserId(userPrincipal.getId())
                .stream()
                .map(ProjectResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public ProjectResponse getProjectById(
            UUID id,
            UserPrincipal userPrincipal
    ) {
        Project project = projectRepository
                .findByIdAndUserId(id, userPrincipal.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Project not found with id: " + id
                ));

        return ProjectResponse.fromEntity(project);
    }

    @Override
    @Transactional
    public ProjectResponse updateProject(
            UUID id,
            ProjectUpdateRequest request,
            UserPrincipal userPrincipal
    ) {
        Project project = projectRepository
                .findByIdAndUserId(id, userPrincipal.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Project not found with id: " + id
                ));

        project.setName(request.getName().trim());

        project.setDescription(
                request.getDescription() != null
                        ? request.getDescription().trim()
                        : null
        );

        if (request.getStatus() != null) {
            project.setStatus(request.getStatus());
        }

        Project updated = projectRepository.save(project);

        return ProjectResponse.fromEntity(updated);
    }

    @Override
    @Transactional
    public void deleteProject(
            UUID id,
            UserPrincipal userPrincipal
    ) {
        long deleted = projectRepository.deleteByIdAndUserId(
                id,
                userPrincipal.getId()
        );

        if (deleted == 0) {
            throw new ResourceNotFoundException(
                    "Project not found with id: " + id
            );
        }
    }
}