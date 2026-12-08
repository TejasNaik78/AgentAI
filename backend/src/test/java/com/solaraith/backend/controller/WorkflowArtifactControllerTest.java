package com.solaraith.backend.controller;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import com.solaraith.backend.exception.ResourceNotFoundException;
import com.solaraith.backend.repository.ProjectRepository;
import com.solaraith.backend.repository.WorkflowRunRepository;
import com.solaraith.backend.security.UserPrincipal;
import com.solaraith.backend.service.WorkflowArtifactService;
import com.solaraith.backend.service.WorkflowServiceImpl;
import org.junit.jupiter.api.Test;

class WorkflowArtifactControllerTest {
    @Test
    void crossAccountRequestsCannotBrowseOrDownloadArtifacts() {
        var projectId = UUID.randomUUID();
        var runId = UUID.randomUUID();
        var visitorId = UUID.randomUUID();
        var visitor = new UserPrincipal(visitorId, "visitor", "visitor@example.test", "unused", List.of());
        var projects = mock(ProjectRepository.class);
        var runs = mock(WorkflowRunRepository.class);
        var artifacts = mock(WorkflowArtifactService.class);
        when(projects.findByIdAndUserId(projectId, visitorId)).thenReturn(Optional.empty());
        var workflow = new WorkflowServiceImpl(runs, null, projects, null, artifacts);
        var controller = new WorkflowArtifactController(workflow, artifacts);

        assertThrows(ResourceNotFoundException.class, () -> controller.list(projectId, runId, visitor));
        assertThrows(ResourceNotFoundException.class, () -> controller.download(projectId, runId, visitor));

        verifyNoInteractions(runs, artifacts);
    }
}
