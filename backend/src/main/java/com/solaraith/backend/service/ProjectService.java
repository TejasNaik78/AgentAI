package com.solaraith.backend.service;

import com.solaraith.backend.dto.ProjectCreateRequest;
import com.solaraith.backend.dto.ProjectResponse;
import com.solaraith.backend.dto.ProjectUpdateRequest;
import com.solaraith.backend.security.UserPrincipal;

import java.util.List;
import java.util.UUID;

public interface ProjectService {

    ProjectResponse createProject(ProjectCreateRequest request, UserPrincipal userPrincipal);

    List<ProjectResponse> getProjects(UserPrincipal userPrincipal);

    ProjectResponse getProjectById(UUID id, UserPrincipal userPrincipal);

    ProjectResponse updateProject(UUID id, ProjectUpdateRequest request, UserPrincipal userPrincipal);

    void deleteProject(UUID id, UserPrincipal userPrincipal);
}
