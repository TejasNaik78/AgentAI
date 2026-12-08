package com.solaraith.backend.dto;

import com.solaraith.backend.entity.ProjectStatus;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ProjectUpdateRequest {

    @NotBlank(message = "Project name is required")
    @Size(
        min = 1,
        max = 150,
        message = "Project name must be between 1 and 150 characters"
    )
    private String name;

    private String description;

    private ProjectStatus status;

    public ProjectUpdateRequest() {
    }

    public ProjectUpdateRequest(
            String name,
            String description,
            ProjectStatus status
    ) {
        this.name = name;
        this.description = description;
        this.status = status;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public ProjectStatus getStatus() {
        return status;
    }

    public void setStatus(ProjectStatus status) {
        this.status = status;
    }
}