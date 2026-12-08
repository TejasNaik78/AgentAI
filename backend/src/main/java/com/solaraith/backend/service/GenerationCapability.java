package com.solaraith.backend.service;

import java.util.Locale;

public enum GenerationCapability {
    DEFAULT, REQUIREMENTS, ARCHITECTURE, ROUTE_INVENTORY, ENDPOINT_METADATA,
    FRONTEND, WEBSITE, BACKEND, DATABASE, TESTING, CODE_REVIEW, DEVOPS;

    String propertyName() {
        return name().toLowerCase(Locale.ROOT).replace('_', '-');
    }

    static GenerationCapability forArtifact(String path) {
        if (path.startsWith("frontend/")) return FRONTEND;
        if (path.contains("/db/migration/") || path.equals("docs/database.md")) return DATABASE;
        if (path.startsWith("backend/src/test/") || path.equals("docs/acceptance-tests.md")) return TESTING;
        if (path.startsWith("backend/")) return BACKEND;
        return switch (path) {
            case "docs/code-review.md" -> CODE_REVIEW;
            case "README.md", "compose.yaml" -> DEVOPS;
            default -> DEFAULT;
        };
    }
}
