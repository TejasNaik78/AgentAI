package com.solaraith.backend.controller;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

import com.solaraith.backend.exception.ResourceNotFoundException;
import com.solaraith.backend.security.UserPrincipal;
import com.solaraith.backend.service.WorkflowArtifactService;
import com.solaraith.backend.service.WorkflowArtifactService.Artifact;
import com.solaraith.backend.service.WorkflowService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/projects/{projectId}/workflows/{workflowId}/artifacts")
public class WorkflowArtifactController {
    private final WorkflowService workflows;
    private final WorkflowArtifactService artifacts;

    public WorkflowArtifactController(WorkflowService workflows, WorkflowArtifactService artifacts) {
        this.workflows = workflows;
        this.artifacts = artifacts;
    }

    @GetMapping
    public List<Artifact> list(
            @PathVariable UUID projectId, @PathVariable UUID workflowId,
            @AuthenticationPrincipal UserPrincipal user
    ) {
        workflows.getWorkflowById(projectId, workflowId, user);
        return artifacts.list(workflowId);
    }

    @GetMapping("/zip")
    public ResponseEntity<byte[]> download(
            @PathVariable UUID projectId, @PathVariable UUID workflowId,
            @AuthenticationPrincipal UserPrincipal user
    ) throws IOException {
        List<Artifact> files = list(projectId, workflowId, user);
        if (files.isEmpty()) {
            throw new ResourceNotFoundException("This workflow has no generated files");
        }
        var bytes = new ByteArrayOutputStream();
        try (var zip = new ZipOutputStream(bytes)) {
            for (Artifact file : files) {
                zip.putNextEntry(new ZipEntry(file.path()));
                zip.write(file.content().getBytes(StandardCharsets.UTF_8));
                zip.closeEntry();
            }
        }
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("application/zip"))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=solaraith-" + workflowId + ".zip")
                .body(bytes.toByteArray());
    }
}
