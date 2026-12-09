package com.solaraith.backend.service;

import java.io.StringReader;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import com.sun.source.tree.ClassTree;
import com.sun.source.tree.MethodTree;
import com.sun.source.util.JavacTask;
import javax.lang.model.element.Modifier;
import javax.tools.Diagnostic;
import javax.tools.DiagnosticCollector;
import javax.tools.JavaFileObject;
import javax.tools.SimpleJavaFileObject;
import javax.tools.ToolProvider;
import javax.xml.XMLConstants;
import javax.xml.parsers.DocumentBuilderFactory;
import org.xml.sax.InputSource;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.solaraith.backend.entity.GeneratedFile;
import com.solaraith.backend.entity.TaskStage;
import com.solaraith.backend.entity.TaskStatus;
import com.solaraith.backend.entity.WorkflowTask;
import com.solaraith.backend.repository.GeneratedFileRepository;
import com.solaraith.backend.service.WorkflowFilePlan.PlannedFile;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.retry.NonTransientAiException;
import org.springframework.ai.retry.TransientAiException;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;
import org.yaml.snakeyaml.LoaderOptions;
import org.yaml.snakeyaml.Yaml;
import org.yaml.snakeyaml.constructor.SafeConstructor;

@Service
public class WorkflowArtifactService {
    private static final Logger LOG = LoggerFactory.getLogger(WorkflowArtifactService.class);
    private static final int MAX_ATTEMPTS = 2;
    private static final int MAX_CONTRACT_ATTEMPTS = 5;
    private static final int MAX_TRANSIENT_PROVIDER_ATTEMPTS = 4;
    private static final int MAX_CONTENT_CHARS = 32_000;
    private static final int CONTEXT_BUDGET = 4_000;
    private static final Pattern PATH = Pattern.compile("[A-Za-z0-9_-][A-Za-z0-9_.-]*(/[A-Za-z0-9_-][A-Za-z0-9_.-]*)*");
    private static final Pattern SOURCE_IMPORT = Pattern.compile(
            "(?m)(?:^|;)[ \t]*(?:import(?:[ \t]+[^'\";]+?[ \t]+from)?[ \t]*|export[^'\";]*?[ \t]+from[ \t]*)['\"]([^'\"\\s]+)['\"]");
    private static final Pattern DYNAMIC_IMPORT = Pattern.compile(
            "\\b(?:import\\s*\\(|require\\s*\\()\\s*['\"]([^'\"]+)['\"]\\s*\\)");
    private static final Pattern IMPORT_BINDING = Pattern.compile(
            "(?s)import\\s+(.+?)\\s+from\\s+['\"]([^'\"]+)['\"]");
    private static final Pattern PLACEHOLDER_MARKER = Pattern.compile(
            "(?i)\\b(?:TODO|FIXME|IMPLEMENT_ME|PLACEHOLDER_IMPLEMENTATION|INSERT_IMPLEMENTATION_HERE)\\b");
    private static final Map<String, java.util.Set<String>> FRONTEND_IMPORTS = Map.of(
            "frontend/src/api.ts", java.util.Set.of(),
            "frontend/src/App.tsx", java.util.Set.of("react", "./api"),
            "frontend/src/main.tsx", java.util.Set.of("react", "react-dom/client", "./App", "./styles.css")
    );
    private static final Map<String, Object> PACKAGE_SCHEMA = objectSchema(Map.of(
            "name", Map.of("type", "string"),
            "private", Map.of("type", "boolean"),
            "type", Map.of("type", "string", "enum", List.of("module")),
            "scripts", objectSchema(Map.of(
                    "dev", Map.of("type", "string", "enum", List.of("vite")),
                    "build", Map.of("type", "string", "enum", List.of("vite build")))),
            "dependencies", objectSchema(Map.of(
                    "react", Map.of("type", "string"),
                    "react-dom", Map.of("type", "string"))),
            "devDependencies", objectSchema(Map.of("vite", Map.of("type", "string")))
    ));

    private record GeneratedArtifact(
            String content,
            AiService.ArtifactResult generation,
            GeneratedFile.GenerationSource source
    ) {}

    private record CheckpointFailure(String path, String reason) {}

    private static final class FrontendValidationException extends IllegalArgumentException {
        private final String path;

        private FrontendValidationException(String path, String message) {
            super(message);
            this.path = path;
        }
    }

    private static Map<String, Object> objectSchema(Map<String, ?> properties) {
        return Map.of("type", "object", "properties", properties, "additionalProperties", false,
                "required", properties.keySet().stream().sorted().toList());
    }

    private final AiService aiService;
    private final GeneratedFileRepository repository;
    private final ObjectMapper mapper;
    private final WorkflowArtifactCheckpoint checkpoints;
    private final ContractDrivenApiClientGenerator apiClientGenerator;

    public WorkflowArtifactService(AiService aiService, GeneratedFileRepository repository,
            ObjectMapper mapper, WorkflowArtifactCheckpoint checkpoints,
            ContractDrivenApiClientGenerator apiClientGenerator) {
        this.aiService = aiService;
        this.repository = repository;
        this.mapper = mapper;
        this.checkpoints = checkpoints;
        this.apiClientGenerator = apiClientGenerator;
    }

    public record Artifact(String path, String content, GeneratedFile.GenerationSource generationSource) {}

    public List<Artifact> list(UUID workflowId) {
        return repository.findByWorkflowRunId(workflowId).stream()
                .map(file -> new Artifact(file.getPath(), file.getContent(), file.getGenerationSource()))
                .sorted(Comparator.comparing(Artifact::path))
                .toList();
    }

    public Optional<String> savedReport(WorkflowTask task) {
        var stage = task.getStage();
        if (stage != TaskStage.REQUIREMENT && stage != TaskStage.ARCHITECTURE) {
            return Optional.empty();
        }
        String reportPath = WorkflowFilePlan.files(stage).getFirst().path();
        List<GeneratedFile> storedFiles = repository.findByWorkflowRunId(task.getWorkflowRun().getId());
        Map<String, String> contents = contentMap(storedFiles);
        Map<String, GeneratedFile> stored = storedFiles.stream().collect(java.util.stream.Collectors.toMap(
                GeneratedFile::getPath, file -> file, (left, right) -> right));
        return storedFiles.stream()
                .filter(file -> file.getPath().equals(reportPath))
                .filter(file -> validCheckpoint(reportPath, file.getContent(), null, null))
                .filter(file -> !isStale(file, contents, stored))
                .map(GeneratedFile::getContent).findFirst();
    }

    public Optional<TaskStage> invalidCompletedStage(UUID workflowId, List<WorkflowTask> tasks) {
        List<GeneratedFile> files = repository.findByWorkflowRunId(workflowId);
        Map<String, String> saved = contentMap(files);
        var stored = files.stream().collect(java.util.stream.Collectors.toMap(
                GeneratedFile::getPath, file -> file, (left, right) -> right, LinkedHashMap::new));
        for (TaskStage stage : tasks.stream().filter(task -> task.getStatus() == TaskStatus.COMPLETED)
                .map(WorkflowTask::getStage).distinct().sorted().toList()) {
            CheckpointFailure failure = stageCheckpointFailure(stage, saved, stored);
            if (failure != null) {
                GeneratedFile checkpoint = stored.get(failure.path());
                checkpoints.recordFailure(workflowId, stage,
                        new WorkflowArtifactCheckpoint.FailureDiagnostic(
                                failure.path(), "CHECKPOINT_REVALIDATION", failure.reason(),
                                null, null, null, null, null,
                                checkpoint == null ? GeneratedFile.GenerationSource.AI
                                        : checkpoint.getGenerationSource()));
                return Optional.of(stage);
            }
        }
        return Optional.empty();
    }

    private Map<String, String> contentMap(List<GeneratedFile> files) {
        var contents = new LinkedHashMap<String, String>();
        files.forEach(file -> contents.put(file.getPath(), file.getContent()));
        return contents;
    }

    private boolean validCheckpoint(String path, String content, String contract, String architecture) {
        return validationFailure(path, content, contract, architecture) == null;
    }

    private CheckpointFailure stageCheckpointFailure(TaskStage stage, Map<String, String> saved,
            Map<String, GeneratedFile> stored) {
        String contract = saved.get("docs/application-contract.md");
        for (PlannedFile file : WorkflowFilePlan.files(stage)) {
            String validationFailure = validationFailure(file.path(), saved.get(file.path()), contract,
                    saved.get("docs/architecture.md"));
            if (validationFailure != null) {
                return new CheckpointFailure(file.path(), validationFailure);
            }
            GeneratedFile checkpoint = stored.get(file.path());
            if (checkpoint == null || isStale(checkpoint, saved, stored)) {
                return new CheckpointFailure(file.path(),
                        "Artifact checkpoint depends on an upstream artifact that has changed or cannot be verified.");
            }
        }
        if (stage == TaskStage.FRONTEND) {
            try {
                validateFrontendArtifacts(saved, contract);
            } catch (FrontendValidationException exception) {
                return new CheckpointFailure(exception.path, exception.getMessage());
            }
        }
        return null;
    }

    private boolean isStale(GeneratedFile checkpoint, Map<String, String> contents,
            Map<String, GeneratedFile> stored) {
        List<String> dependencies = WorkflowFilePlan.dependencies(checkpoint.getPath());
        if (dependencies.isEmpty()) return false;
        String expected = dependencyFingerprint(checkpoint.getPath(), contents);
        if (checkpoint.getDependencyFingerprint() != null) {
            return !expected.equals(checkpoint.getDependencyFingerprint());
        }
        if (checkpoint.getUpdatedAt() == null) return true;
        return dependencies.stream().map(stored::get).anyMatch(dependency ->
                dependency == null || dependency.getUpdatedAt() == null
                        || !dependency.getUpdatedAt().isBefore(checkpoint.getUpdatedAt()));
    }

    private String dependencyFingerprint(String path, Map<String, String> artifacts) {
        List<String> dependencies = WorkflowFilePlan.dependencies(path);
        if (dependencies.isEmpty()) return null;
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            for (String dependency : dependencies) {
                String content = artifacts.get(dependency);
                digest.update(dependency.getBytes(StandardCharsets.UTF_8));
                digest.update((byte) 0);
                digest.update((content == null ? "[missing]" : content).getBytes(StandardCharsets.UTF_8));
                digest.update((byte) 0);
            }
            return HexFormat.of().formatHex(digest.digest());
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is unavailable for artifact dependency tracking.", exception);
        }
    }

    private List<String> plannedPaths() {
        return java.util.Arrays.stream(TaskStage.values())
                .flatMap(value -> WorkflowFilePlan.files(value).stream()).map(PlannedFile::path).toList();
    }

    public void generate(WorkflowTask task, String report) {
        var stage = task.getStage();
        var run = task.getWorkflowRun();
        var planned = WorkflowFilePlan.files(stage);
        var knownPaths = plannedPaths();
        var existing = new LinkedHashMap<String, String>();
        var storedFiles = repository.findByWorkflowRunId(run.getId());
        var dependencyFingerprints = new HashMap<String, String>();
        var updatedAt = new HashMap<String, LocalDateTime>();
        storedFiles.forEach(file -> {
            existing.put(file.getPath(), file.getContent());
            dependencyFingerprints.put(file.getPath(), file.getDependencyFingerprint());
            updatedAt.put(file.getPath(), file.getUpdatedAt());
        });
        var generatedArtifacts = new HashMap<String, GeneratedArtifact>();
        var generationSources = new HashMap<String, GeneratedFile.GenerationSource>();
        String contract = existing.get("docs/application-contract.md");
        storedFiles.forEach(file -> generationSources.put(file.getPath(), file.getGenerationSource()));

        if (stage == TaskStage.FRONTEND) {
            Set<String> frontendPaths = planned.stream().map(PlannedFile::path).collect(java.util.stream.Collectors.toSet());
            Optional<String> unexpected = existing.keySet().stream()
                    .filter(path -> path.startsWith("frontend/") && !frontendPaths.contains(path))
                    .findFirst();
            if (unexpected.isPresent()) {
                String path = unexpected.get();
                String reason = "Unexpected frontend artifact path: " + path;
                recordFailure(task, path, "UNEXPECTED_FILE", reason, null, 0L);
                throw new IllegalStateException(reason);
            }
        }

        for (PlannedFile file : planned) {
            String path = file.path();
            if (!PATH.matcher(path).matches()) {
                throw new IllegalStateException("Invalid path in application file plan");
            }
            String previous = existing.get(path);
            String checkpointFailure = previous == null ? null : validationFailure(path, previous, contract,
                    existing.get("docs/architecture.md"));
            boolean staleCheckpoint = checkpointFailure == null && previous != null
                    && isStale(path, dependencyFingerprints, updatedAt, existing);
            if (staleCheckpoint) {
                checkpointFailure = "Artifact checkpoint depends on an upstream artifact that has changed or cannot be verified.";
                recordStaleCheckpoint(task, path, checkpointFailure,
                        generationSources.getOrDefault(path, GeneratedFile.GenerationSource.AI));
            }
            boolean refreshApiClient = path.equals("frontend/src/api.ts")
                    && generationSources.get(path) != GeneratedFile.GenerationSource.DETERMINISTIC;
            if (previous != null && checkpointFailure == null && !refreshApiClient) {
                continue;
            }
            String retryReason = refreshApiClient
                    ? "The API client checkpoint predates deterministic contract-driven generation."
                    : checkpointFailure;
            if (retryReason == null) {
                retryReason = checkpoints.latestFailureReason(run.getId(), stage, path).orElse(null);
            }
            GeneratedArtifact generated;
            if (file.instruction().isEmpty()) {
                String reportContent = path.equals("docs/architecture.md")
                        ? apiClientGenerator.normalizeArchitectureReport(report) : report;
                generated = new GeneratedArtifact(reportContent, null, GeneratedFile.GenerationSource.AI);
                String reportFailure = validationFailure(path, reportContent, contract,
                        existing.get("docs/architecture.md"));
                if (reportFailure != null) {
                    checkpoints.recordFailure(run.getId(), stage,
                            new WorkflowArtifactCheckpoint.FailureDiagnostic(
                                    path, "VALIDATION", reportFailure, aiService.getModelName(),
                                    null, null, null, null, GeneratedFile.GenerationSource.AI));
                    throw new IllegalStateException("Artifact " + path + " failed validation: " + reportFailure);
                }
            } else {
                generated = generatePlannedFile(task, file, run.getProject().getDescription(), report,
                        existing, knownPaths, contract, retryReason);
            }
            persistGeneratedArtifact(run.getId(), stage, path, generated, previous, existing);
            existing.put(path, generated.content());
            dependencyFingerprints.put(path, dependencyFingerprint(path, existing));
            updatedAt.put(path, null);
            generatedArtifacts.put(path, generated);
            generationSources.put(path, generated.source());
            LOG.info("Artifact checkpoint committed workflow={} stage={} path={} characters={}",
                    run.getId(), stage, path, generated.content().length());
        }

        if (stage == TaskStage.FRONTEND) {
            for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
                try {
                    validateFrontendArtifacts(existing, contract);
                    return;
                } catch (FrontendValidationException exception) {
                    GeneratedArtifact artifact = generatedArtifacts.get(exception.path);
                    AiService.ArtifactResult generation = artifact == null ? null : artifact.generation();
                    recordFailure(task, exception.path, "CROSS_FILE_VALIDATION", exception.getMessage(),
                            generation, generation == null ? 0L : generation.durationMs(),
                            artifact == null ? GeneratedFile.GenerationSource.AI : artifact.source());
                    if (attempt == MAX_ATTEMPTS) {
                        throw new IllegalStateException(
                                "Frontend artifacts failed cross-file validation after "
                                        + MAX_ATTEMPTS + " repairs: " + exception.getMessage(),
                                exception
                        );
                    }
                    PlannedFile file = planned.stream()
                            .filter(candidate -> candidate.path().equals(exception.path))
                            .findFirst()
                            .orElseThrow(() -> new IllegalStateException(exception.getMessage(), exception));
                    String previous = existing.get(file.path());
                    GeneratedArtifact replacement = generatePlannedFile(task, file,
                            run.getProject().getDescription(), report, existing, knownPaths,
                            contract, exception.getMessage());
                    persistGeneratedArtifact(run.getId(), stage, file.path(), replacement, previous, existing);
                    existing.put(file.path(), replacement.content());
                    dependencyFingerprints.put(file.path(), dependencyFingerprint(file.path(), existing));
                    updatedAt.put(file.path(), null);
                    generatedArtifacts.put(file.path(), replacement);
                    generationSources.put(file.path(), replacement.source());
                }
            }
        }
    }

    private void persistGeneratedArtifact(UUID workflowId, TaskStage stage, String path,
            GeneratedArtifact artifact, String previous, Map<String, String> currentArtifacts) {
        String fingerprint = dependencyFingerprint(path, currentArtifacts);
        if (previous == null) {
            if (artifact.source() == GeneratedFile.GenerationSource.DETERMINISTIC) {
                if (fingerprint == null) {
                    checkpoints.save(workflowId, stage, path, artifact.content(), artifact.source());
                } else {
                    checkpoints.save(workflowId, stage, path, artifact.content(), artifact.source(), fingerprint);
                }
            } else if (fingerprint == null) {
                checkpoints.save(workflowId, stage, path, artifact.content());
            } else {
                checkpoints.save(workflowId, stage, path, artifact.content(), fingerprint);
            }
        } else {
            if (artifact.source() == GeneratedFile.GenerationSource.DETERMINISTIC) {
                if (fingerprint == null) {
                    checkpoints.replaceInvalid(workflowId, stage, path, artifact.content(), previous, artifact.source());
                } else {
                    checkpoints.replaceInvalid(workflowId, stage, path, artifact.content(), previous,
                            artifact.source(), fingerprint);
                }
            } else if (fingerprint == null) {
                checkpoints.replaceInvalid(workflowId, stage, path, artifact.content(), previous);
            } else {
                checkpoints.replaceInvalid(workflowId, stage, path, artifact.content(), previous, fingerprint);
            }
        }
    }

    private boolean isStale(String path, Map<String, String> fingerprints,
            Map<String, LocalDateTime> updatedAt, Map<String, String> contents) {
        List<String> dependencies = WorkflowFilePlan.dependencies(path);
        if (dependencies.isEmpty()) return false;
        String expected = dependencyFingerprint(path, contents);
        String actual = fingerprints.get(path);
        if (actual != null) return !actual.equals(expected);
        LocalDateTime checkpointUpdatedAt = updatedAt.get(path);
        if (checkpointUpdatedAt == null) return true;
        return dependencies.stream().anyMatch(dependency -> {
            LocalDateTime dependencyUpdatedAt = updatedAt.get(dependency);
            return dependencyUpdatedAt == null || !dependencyUpdatedAt.isBefore(checkpointUpdatedAt);
        });
    }

    private GeneratedArtifact generatePlannedFile(
            WorkflowTask task,
            PlannedFile file,
            String requirements,
            String report,
            Map<String, String> existing,
            List<String> paths,
            String contract,
            String previousFailure
    ) {
        if (file.path().equals("frontend/src/App.tsx")) {
            String content = new FrontendTemplateGenerator(mapper).app(
                    task.getWorkflowRun().getProject().getName(), requirements, report,
                    existing.get("frontend/src/api.ts"));
            return new GeneratedArtifact(content, null, GeneratedFile.GenerationSource.DETERMINISTIC);
        }
        if (file.path().equals("frontend/src/styles.css")) {
            return new GeneratedArtifact(new FrontendTemplateGenerator(mapper).styles(), null,
                    GeneratedFile.GenerationSource.DETERMINISTIC);
        }
        if (file.path().equals("frontend/package.json")) {
            String content = """
                    {
                      "name": "generated-frontend",
                      "private": true,
                      "type": "module",
                      "scripts": { "dev": "vite", "build": "vite build" },
                      "dependencies": { "react": "^19.2.8", "react-dom": "^19.2.8" },
                      "devDependencies": {
                        "@types/react": "^19.2.17",
                        "@types/react-dom": "^19.2.3",
                        "typescript": "~6.0.2",
                        "vite": "^8.2.0"
                      }
                    }
                    """;
            return new GeneratedArtifact(content, null, GeneratedFile.GenerationSource.DETERMINISTIC);
        }
        if (file.path().equals("frontend/index.html")) {
            String content = """
                    <!doctype html>
                    <html lang="en">
                      <head>
                        <meta charset="UTF-8" />
                        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                        <title>Generated Project</title>
                      </head>
                      <body>
                        <div id="root"></div>
                        <script type="module" src="/src/main.tsx"></script>
                      </body>
                    </html>
                    """;
            return new GeneratedArtifact(content, null, GeneratedFile.GenerationSource.DETERMINISTIC);
        }
        if (file.path().equals("frontend/src/main.tsx")) {
            String content = """
                    import { createRoot } from "react-dom/client";
                    import App from "./App";
                    import "./styles.css";
                    const root = document.getElementById("root");
                    if (!root) throw new Error("Missing #root");
                    createRoot(root).render(<App />);
                    """;
            String failure = validationFailure(file.path(), content, contract);
            if (failure != null) {
                recordFailure(task, file.path(), "VALIDATION", failure, null, 0L,
                        GeneratedFile.GenerationSource.DETERMINISTIC);
                throw new IllegalStateException("Deterministic main.tsx generation failed: " + failure);
            }
            return new GeneratedArtifact(content, null, GeneratedFile.GenerationSource.DETERMINISTIC);
        }
        if (!file.path().equals("frontend/src/api.ts")) {
            return generateFile(task, file, requirements, report, existing, paths, contract, previousFailure);
        }
        try {
            String content = apiClientGenerator.generate(contract);
            String failure = validationFailure(file.path(), content, contract);
            if (failure != null) {
                throw new IllegalArgumentException(failure);
            }
            return new GeneratedArtifact(content, null, GeneratedFile.GenerationSource.DETERMINISTIC);
        } catch (IllegalArgumentException exception) {
            String reason = WorkflowArtifactCheckpoint.sanitizeReason(exception.getMessage());
            recordFailure(task, file.path(), "CONTRACT_OR_VALIDATION", reason, null, 0L,
                    GeneratedFile.GenerationSource.DETERMINISTIC);
            throw new IllegalStateException("Deterministic API client generation failed: " + reason, exception);
        }
    }

    private GeneratedArtifact generateFile(
            WorkflowTask task,
            PlannedFile file,
            String requirements,
            String report,
            Map<String, String> existing,
            List<String> paths,
            String contract,
            String previousFailure
    ) {
        TaskStage stage = task.getStage();
        boolean contractFile = file.path().equals(ApplicationContractFormat.PATH);
        String feedback = contractFile || previousFailure == null || previousFailure.isBlank()
                ? ""
                : retryFeedback("CHECKPOINT", previousFailure);
        boolean markdown = file.path().endsWith(".md");
        boolean packageFile = file.path().equals("frontend/package.json");
        String format = packageFile ? "Return the complete package.json object itself without an outer wrapper."
                : contractFile ? "Return contract data as JSON. The server renders the Markdown artifact."
                : markdown ? "Return only concise Markdown. Limit the document to 450 words and 40 lines."
                : "Return only raw source text for this one file. Do not repeat source from other paths.";
        var schema = packageFile ? PACKAGE_SCHEMA : contractFile ? ApplicationContractFormat.SCHEMA : null;
        String stageContext = contractFile
                ? excerpt(existing.get("docs/requirements.md"), 6000) + "\n" + excerpt(report, 6000)
                : excerpt(report, 700);
        String guidance = file.instruction();
        List<String> stagePaths = WorkflowFilePlan.files(stage).stream().map(PlannedFile::path).toList();
        String prompt = """
                Implement file %s. The server assigns its path. Output the complete file only.
                %s
                %s
                Requirements: %s
                Guidance: %s
                Available files for this stage: %s
                Required context:
                %s
                Use only the dependencies and paths listed above. Keep it concise, do not invent features, and use placeholders for secrets.
                """.formatted(file.path(), guidance, format, excerpt(requirements, 1200),
                        stageContext, stagePaths, contractFile ? "" : context(file.path(), stage, existing, contract));
        String lastCategory = "GENERATION";
        String lastReason = "No complete response was returned.";
        int maxAttempts = contractFile ? MAX_CONTRACT_ATTEMPTS : MAX_ATTEMPTS;
        for (int attempt = 1; attempt <= maxAttempts; attempt++) {
            long started = System.nanoTime();
            AiService.ArtifactResult generation;
            try {
                boolean retryTruncatedFrontend = stage == TaskStage.FRONTEND
                        && file.path().equals("frontend/src/App.tsx")
                        && lastCategory.equals("TRUNCATED") && attempt > 1;
                generation = retryTruncatedFrontend
                        ? aiService.generateArtifact(prompt + feedback, schema, file.path(), true)
                        : aiService.generateArtifact(prompt + feedback, schema, file.path());
            } catch (IllegalArgumentException exception) {
                lastCategory = "GENERATION_INPUT";
                lastReason = WorkflowArtifactCheckpoint.sanitizeReason(exception.getMessage());
                recordFailure(task, file.path(), lastCategory, lastReason, null,
                        (System.nanoTime() - started) / 1_000_000);
                feedback = retryFeedback(lastCategory, lastReason);
                continue;
            } catch (AiService.GenerationFailure exception) {
                lastCategory = exception.category();
                lastReason = WorkflowArtifactCheckpoint.sanitizeReason(exception.getMessage());
                recordFailure(task, file.path(), lastCategory, lastReason, null,
                        (System.nanoTime() - started) / 1_000_000);
                if (lastCategory.equals("BUDGET") || lastCategory.equals("QUOTA_OR_BILLING")) {
                    throw exception;
                }
                if (lastCategory.equals("TRANSIENT_HTTP_503")) {
                    maxAttempts = Math.max(maxAttempts, MAX_TRANSIENT_PROVIDER_ATTEMPTS);
                }
                feedback = retryFeedback(lastCategory, lastReason);
                continue;
            } catch (IllegalStateException | TransientAiException | NonTransientAiException
                    | ResourceAccessException exception) {
                lastCategory = "PROVIDER";
                lastReason = WorkflowArtifactCheckpoint.sanitizeReason(exception.getMessage());
                recordFailure(task, file.path(), lastCategory, lastReason, null,
                        (System.nanoTime() - started) / 1_000_000);
                feedback = retryFeedback(lastCategory, lastReason);
                continue;
            }

            if (generation == null) {
                lastCategory = "MISSING_RESPONSE";
                lastReason = "AI provider returned no generation metadata.";
                recordFailure(task, file.path(), lastCategory, lastReason, null,
                        (System.nanoTime() - started) / 1_000_000);
                feedback = retryFeedback(lastCategory, lastReason);
                continue;
            }

            if (isTruncated(generation.finishReason())) {
                lastCategory = "TRUNCATED";
                lastReason = "Model output ended at the token limit before the artifact was complete.";
            } else {
                String content = markdown || packageFile
                        ? generation.content()
                        : unwrapCode(generation.content());
                String architecture = existing.get("docs/architecture.md");
                try {
                    if (contractFile) {
                        content = ApplicationContractFormat.render(mapper, content,
                                apiClientGenerator.apiBasePath(architecture),
                                apiClientGenerator.architectureBackendOrigin(architecture));
                    }
                    lastReason = validationFailure(file.path(), content, contract, architecture);
                } catch (IllegalArgumentException exception) {
                    lastReason = WorkflowArtifactCheckpoint.sanitizeReason(exception.getMessage());
                }
                if (lastReason == null) {
                    LOG.info("Artifact validation passed workflow={} path={} attempt={}",
                            task.getWorkflowRun().getId(), file.path(), attempt);
                    return new GeneratedArtifact(content, generation, GeneratedFile.GenerationSource.AI);
                }
                lastCategory = "VALIDATION";
            }

            recordFailure(task, file.path(), lastCategory, lastReason, generation, generation.durationMs());
            feedback = lastCategory.equals("TRUNCATED") && file.path().equals("frontend/src/App.tsx")
                    ? "\nThe previous App.tsx was cut off at the output limit. Retry with compact code: one responsive screen, "
                            + "only essential state and handlers, no comments or extra components. Keep all imports valid, "
                            + "close every JSX block, and return the complete file.\n"
                    : retryFeedback(lastCategory, lastReason);
            LOG.warn("Artifact generation rejected workflow={} stage={} path={} attempt={} category={}",
                    task.getWorkflowRun().getId(), task.getStage(), file.path(), attempt, lastCategory);
        }
        throw new IllegalStateException("Artifact " + file.path() + " failed after " + maxAttempts
                + " generation attempts. Last failure [" + lastCategory + "]: " + lastReason);
    }

    private String retryFeedback(String category, String reason) {
        return "\nPrevious attempt failed [" + category + "]: "
                + WorkflowArtifactCheckpoint.sanitizeReason(reason)
                + ". Correct this specific issue and return the complete file only.\n";
    }

    private boolean isTruncated(String finishReason) {
        return "length".equalsIgnoreCase(finishReason)
                || "max_tokens".equalsIgnoreCase(finishReason);
    }

    private void recordFailure(
            WorkflowTask task,
            String path,
            String category,
            String reason,
            AiService.ArtifactResult generation,
            long fallbackDurationMs
    ) {
        recordFailure(task, path, category, reason, generation, fallbackDurationMs,
                GeneratedFile.GenerationSource.AI);
    }

    private void recordFailure(
            WorkflowTask task,
            String path,
            String category,
            String reason,
            AiService.ArtifactResult generation,
            long fallbackDurationMs,
            GeneratedFile.GenerationSource source
    ) {
        checkpoints.recordFailure(
                task.getWorkflowRun().getId(),
                task.getStage(),
                new WorkflowArtifactCheckpoint.FailureDiagnostic(
                        path,
                        category,
                        reason,
                        source == GeneratedFile.GenerationSource.DETERMINISTIC
                                ? null : generation == null ? aiService.getModelName() : generation.modelName(),
                        generation == null ? null : generation.promptTokens(),
                        generation == null ? null : generation.completionTokens(),
                        generation == null ? null : generation.finishReason(),
                        generation == null && source == GeneratedFile.GenerationSource.DETERMINISTIC
                                ? null : generation == null ? fallbackDurationMs : generation.durationMs(),
                        source
                )
        );
    }

    private void recordStaleCheckpoint(
            WorkflowTask task,
            String path,
            String reason,
            GeneratedFile.GenerationSource source
    ) {
        checkpoints.recordFailure(
                task.getWorkflowRun().getId(),
                task.getStage(),
                new WorkflowArtifactCheckpoint.FailureDiagnostic(
                        path, "STALE_CHECKPOINT", reason, null, null, null, null, null, source
                )
        );
    }

    private String unwrapCode(String output) {
        if (output == null) {
            return null;
        }
        var text = output.strip();
        if (text.startsWith("```") && text.endsWith("\n```")) {
            int newline = text.indexOf('\n');
            if (newline > 0) {
                return text.substring(newline + 1, text.length() - 4).strip();
            }
        }
        return text;
    }

    String context(String target, TaskStage stage, Map<String, String> existing, String contract) {
        var selected = new ArrayList<>(existing.entrySet());
        String architecture = existing.get("docs/architecture.md");
        selected.removeIf(entry -> entry.getKey().equals(target)
                || priority(entry.getKey(), target, stage) >= 4
                || !validCheckpoint(entry.getKey(), entry.getValue(), contract, architecture));
        selected.sort(Comparator.comparingInt(entry -> priority(entry.getKey(), target, stage)));
        var content = new StringBuilder();
        for (var entry : selected) {
            if (content.length() >= CONTEXT_BUDGET - 400) {
                break;
            }
            int maximum = entry.getKey().equals("docs/application-contract.md") ? 3200
                    : target.equals("frontend/src/App.tsx")
                            && entry.getKey().equals("frontend/src/api.ts") ? MAX_CONTENT_CHARS : 2500;
            content.append(entry.getKey()).append('\n').append(excerpt(entry.getValue(),
                    Math.min(maximum, CONTEXT_BUDGET - content.length() - entry.getKey().length() - 50))).append("\n\n");
        }
        return content.toString();
    }

    private int priority(String path, String target, TaskStage stage) {
        if (stage == TaskStage.BACKEND) {
            if (target.equals("backend/pom.xml")
                    || target.equals("backend/src/main/java/generated/app/Application.java")) return 4;
            if (path.equals(ApplicationContractFormat.PATH)) return 0;
            return switch (target) {
                case "backend/src/main/java/generated/app/SecurityConfig.java" ->
                        path.equals("backend/pom.xml") ? 1 : 4;
                case "backend/src/main/java/generated/app/ApplicationService.java" ->
                        path.equals("backend/src/main/java/generated/app/SecurityConfig.java")
                                || path.equals("backend/pom.xml") ? 1 : 4;
                case "backend/src/main/java/generated/app/ApiController.java" ->
                        path.equals("backend/src/main/java/generated/app/ApplicationService.java")
                                || path.equals("backend/src/main/java/generated/app/SecurityConfig.java") ? 1 : 4;
                default -> 4;
            };
        }
        if (path.equals("docs/application-contract.md")) return 0;
        if (stage == TaskStage.ARCHITECTURE) return path.equals("docs/architecture.md") ? 1 : 4;
        if (stage == TaskStage.FRONTEND) {
            return switch (target) {
                case "frontend/src/App.tsx" -> path.equals("frontend/src/api.ts") ? 1 : 4;
                case "frontend/src/main.tsx" -> path.equals("frontend/src/App.tsx") ? 1 : 4;
                case "frontend/src/styles.css" -> path.equals("frontend/src/App.tsx") ? 1 : 4;
                default -> 4;
            };
        }
        if (stage == TaskStage.DATABASE) return path.endsWith("ApplicationService.java") ? 1
                : path.endsWith("SecurityConfig.java") || path.endsWith("application.yml") ? 2 : 4;
        if (stage == TaskStage.TESTING) return path.endsWith("ApiController.java") || path.endsWith("pom.xml") ? 1
                : path.endsWith("SecurityConfig.java") || path.endsWith("api.ts") ? 2 : 4;
        if (stage == TaskStage.CODE_REVIEW) return path.endsWith("ApiController.java")
                || path.endsWith("ApplicationService.java") || path.endsWith("SecurityConfig.java")
                || path.endsWith("api.ts") ? 1 : path.endsWith(".sql") || path.endsWith("Test.java") ? 2 : 4;
        return path.equals("README.md") || path.endsWith("application.yml") || path.endsWith("package.json")
                || path.endsWith("pom.xml") ? 1 : 4;
    }

    private String excerpt(String content, int maximum) {
        if (content == null) return "";
        return content.length() <= maximum ? content : content.substring(0, maximum) + "\n[excerpt ends]";
    }

    private String validationFailure(String path, String content, String contract) {
        return validationFailure(path, content, contract, null);
    }

    private String validationFailure(String path, String content, String contract, String architecture) {
        try {
            validate(path, content, contract, architecture);
            return null;
        } catch (IllegalArgumentException exception) {
            return WorkflowArtifactCheckpoint.sanitizeReason(exception.getMessage());
        }
    }

    private void validate(String path, String content) {
        validate(path, content, null, null);
    }

    private void validate(String path, String content, String contract) {
        validate(path, content, contract, null);
    }

    private void validate(String path, String content, String contract, String architecture) {
        if (content == null || content.isBlank() || content.length() > MAX_CONTENT_CHARS
                || content.indexOf(0) >= 0 || (!path.endsWith(".md") && content.stripLeading().startsWith("```"))) {
            throw new IllegalArgumentException("Missing, oversized or fenced file content");
        }
        if ((path.endsWith(".ts") || path.endsWith(".tsx") || path.endsWith(".css"))
                && PLACEHOLDER_MARKER.matcher(content).find()) {
            throw new IllegalArgumentException("Source contains an unfinished implementation marker");
        }
        try {
            if (path.equals("frontend/package.json")) {
                var json = mapper.reader().with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS).readTree(content);
                validateFrontendPackage(json);
            } else if (path.endsWith(".json")) {
                var json = mapper.reader().with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS).readTree(content);
                if (!json.isObject()) {
                    throw new IllegalArgumentException("Expected a JSON object");
                }
            } else if (path.endsWith(".xml")) {
                var factory = DocumentBuilderFactory.newInstance();
                factory.setFeature(XMLConstants.FEATURE_SECURE_PROCESSING, true);
                factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
                factory.setAttribute(XMLConstants.ACCESS_EXTERNAL_DTD, "");
                factory.setAttribute(XMLConstants.ACCESS_EXTERNAL_SCHEMA, "");
                var xml = factory.newDocumentBuilder().parse(new InputSource(new StringReader(content)));
                validateMavenManifest(xml);
            } else if (path.endsWith(".yml") || path.endsWith(".yaml")) {
                if (!(new Yaml(new SafeConstructor(new LoaderOptions())).load(content) instanceof Map)) {
                    throw new IllegalArgumentException("Expected YAML mapping");
                }
            } else if (path.equals("frontend/index.html")) {
                validateFrontendHtml(content);
            } else if (path.equals("docs/architecture.md")) {
                apiClientGenerator.validateArchitectureReport(content);
            } else if (path.equals("docs/application-contract.md")) {
                apiClientGenerator.validateContract(content);
                if (architecture != null && !architecture.isBlank()) {
                    apiClientGenerator.validateArchitectureConsistency(architecture, content);
                }
            } else if (path.endsWith(".ts") || path.endsWith(".tsx")) {
                validateTypeScript(path, content);
                if (path.equals("frontend/src/api.ts")) {
                    validateApiClient(content, contract);
                }
            } else if (path.equals("frontend/src/styles.css")) {
                validateCss(content);
            } else if (path.endsWith(".java")) {
                validateJava(path, content);
            }
        } catch (IllegalArgumentException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new IllegalArgumentException("Invalid artifact format for " + path);
        }
    }

    private void validateFrontendPackage(com.fasterxml.jackson.databind.JsonNode json) {
        if (json == null || !json.isObject()
                || !json.path("name").asText().matches("[a-z0-9][a-z0-9._-]{0,80}")
                || !json.path("private").asBoolean(false)
                || !"module".equals(json.path("type").asText())
                || !"vite".equals(json.path("scripts").path("dev").asText())
                || !"vite build".equals(json.path("scripts").path("build").asText())
                || json.path("dependencies").path("react").asText().isBlank()
                || json.path("dependencies").path("react-dom").asText().isBlank()
                || json.path("devDependencies").path("vite").asText().isBlank()) {
            throw new IllegalArgumentException("package.json must declare private React, React DOM, Vite and dev/build scripts");
        }
        var dependencies = json.path("dependencies");
        var development = json.path("devDependencies");
        if (!dependencies.isObject() || !development.isObject()
                || dependencies.size() != 2 || development.size() != 4
                || !dependencies.has("react") || !dependencies.has("react-dom")
                || !development.has("vite") || !development.has("typescript")
                || !development.has("@types/react") || !development.has("@types/react-dom")) {
            throw new IllegalArgumentException("package.json contains undeclared or unsupported dependencies");
        }
    }

    private void validateFrontendHtml(String content) {
        String html = content.toLowerCase(java.util.Locale.ROOT);
        if (!html.contains("<!doctype html") || !html.contains("<html")
                || !html.contains("<head") || !html.contains("<body")
                || !Pattern.compile("(?i)<div\\b[^>]*\\bid\\s*=\\s*['\"]root['\"][^>]*>\\s*</div>")
                        .matcher(content).find()) {
            throw new IllegalArgumentException("index.html must be a complete HTML5 document with one empty #root mount");
        }
        var roots = Pattern.compile("(?i)<div\\b[^>]*\\bid\\s*=\\s*['\"]root['\"]").matcher(content);
        int rootCount = 0;
        while (roots.find()) {
            rootCount++;
        }
        if (rootCount != 1) {
            throw new IllegalArgumentException("index.html must contain exactly one #root mount");
        }
        if (!Pattern.compile("(?is)<script\\b(?=[^>]*\\btype\\s*=\\s*['\"]module['\"])(?=[^>]*\\bsrc\\s*=\\s*['\"]/?src/main\\.tsx['\"])[^>]*>\\s*</script>")
                .matcher(content).find()) {
            throw new IllegalArgumentException("index.html must load /src/main.tsx as a module");
        }
    }

    private void validateTypeScript(String path, String content) {
        if (content.stripLeading().startsWith("<") || !content.matches("(?s).*\\b(import|export)\\b.*")) {
            throw new IllegalArgumentException("Expected TypeScript source, not an HTML document");
        }
        validateFrontendImports(path, content);
        if (path.equals("frontend/src/main.tsx")) {
            String createRoot = importBindings(content, "react-dom/client");
            if (createRoot == null || !createRoot.contains("createRoot")
                    || importBindings(content, "./App") == null
                    || !Pattern.compile("(?m)^\\s*import\\s+['\"]\\./styles\\.css['\"]\\s*;?").matcher(content).find()
                    || !Pattern.compile("(?s)createRoot\\s*\\(\\s*\\w+\\s*\\)\\s*\\.render\\s*\\(\\s*<App\\b")
                            .matcher(content).find()
                    || !Pattern.compile("(?s)createRoot\\s*\\(\\s*\\w+\\s*\\)\\s*\\.render\\s*\\(\\s*<App\\s*/>\\s*\\)\\s*;\\s*$")
                            .matcher(content).find()
                    || !Pattern.compile("document\\.getElementById\\s*\\(\\s*['\"]root['\"]\\s*\\)")
                            .matcher(content).find()
                    || !balancedSource(content)) {
                throw new IllegalArgumentException("main.tsx must mount the default App and planned stylesheet into #root");
            }
            String appBindings = importBindings(content, "./App");
            if (!Pattern.compile("\\bApp\\b").matcher(appBindings).find()) {
                throw new IllegalArgumentException("main.tsx must import the default App component");
            }
        }
        if (path.equals("frontend/src/App.tsx")
                && (!Pattern.compile("(?s)export\\s+default\\s+function\\s+App\\s*\\(").matcher(content).find()
                || !Pattern.compile("(?s)return\\s*\\(?\\s*<[A-Za-z]").matcher(content).find()
                || !content.stripTrailing().endsWith("}"))) {
            throw new IllegalArgumentException("App.tsx must export a default React component that renders project UI");
        }
        if (path.equals("frontend/src/api.ts") && !balancedSource(content)) {
            throw new IllegalArgumentException("api.ts contains an incomplete TypeScript expression");
        }
    }

    private void validateFrontendImports(String path, String content) {
        var allowed = FRONTEND_IMPORTS.getOrDefault(path, Set.of());
        var imports = SOURCE_IMPORT.matcher(content);
        while (imports.find()) {
            String module = imports.group(1);
            if (!allowed.contains(module)) {
                var label = module.matches("[a-zA-Z0-9_@./-]{1,80}") ? module : "(invalid module specifier)";
                String permissions = allowed.isEmpty() ? "Use no imports; browser fetch is global."
                        : "Use only: " + String.join(", ", allowed.stream().sorted().toList());
                throw new IllegalArgumentException("Unexpected import " + label + ". " + permissions);
            }
        }
        var dynamicImports = DYNAMIC_IMPORT.matcher(content);
        while (dynamicImports.find()) {
            String module = dynamicImports.group(1);
            throw new IllegalArgumentException("Unexpected dynamic import " + module
                    + ". Use only static imports from the planned dependency set.");
        }
    }

    private boolean balancedSource(String content) {
        var delimiters = new ArrayDeque<Character>();
        char quote = 0;
        boolean lineComment = false;
        boolean blockComment = false;
        for (int index = 0; index < content.length(); index++) {
            char current = content.charAt(index);
            char next = index + 1 < content.length() ? content.charAt(index + 1) : 0;
            if (lineComment) {
                if (current == '\n') {
                    lineComment = false;
                }
            } else if (blockComment) {
                if (current == '*' && next == '/') {
                    blockComment = false;
                    index++;
                }
            } else if (quote != 0) {
                if (current == '\\') {
                    index++;
                } else if (current == quote) {
                    quote = 0;
                }
            } else if (current == '/' && next == '/') {
                lineComment = true;
                index++;
            } else if (current == '/' && next == '*') {
                blockComment = true;
                index++;
            } else if (current == '\'' || current == '"' || current == '`') {
                quote = current;
            } else if (current == '(' || current == '[' || current == '{') {
                delimiters.push(current);
            } else if (current == ')' || current == ']' || current == '}') {
                if (delimiters.isEmpty() || !matches(delimiters.pop(), current)) {
                    return false;
                }
            }
        }
        return quote == 0 && !blockComment && delimiters.isEmpty();
    }

    private boolean matches(char opening, char closing) {
        return (opening == '(' && closing == ')')
                || (opening == '[' && closing == ']')
                || (opening == '{' && closing == '}');
    }

    private String importBindings(String source, String module) {
        Matcher imports = IMPORT_BINDING.matcher(source);
        while (imports.find()) {
            if (module.equals(imports.group(2))) {
                return imports.group(1).strip();
            }
        }
        return null;
    }

    private void validateApiClient(String content, String contract) {
        apiClientGenerator.validate(content, contract);
    }

    private void validateCss(String content) {
        String lower = content.toLowerCase(java.util.Locale.ROOT);
        if (lower.contains("<style") || lower.contains("</style") || lower.contains("<html")
                || lower.contains("<!doctype") || content.contains("```") || lower.contains("@import")) {
            throw new IllegalArgumentException("styles.css must contain raw CSS without HTML, style tags, fences or external imports");
        }
        int depth = 0;
        boolean inComment = false;
        char quote = 0;
        for (int index = 0; index < content.length(); index++) {
            char current = content.charAt(index);
            char next = index + 1 < content.length() ? content.charAt(index + 1) : 0;
            if (inComment) {
                if (current == '*' && next == '/') {
                    inComment = false;
                    index++;
                }
            } else if (quote != 0) {
                if (current == '\\') {
                    index++;
                } else if (current == quote) {
                    quote = 0;
                }
            } else if (current == '/' && next == '*') {
                inComment = true;
                index++;
            } else if (current == '\'' || current == '"') {
                quote = current;
            } else if (current == '{') {
                depth++;
            } else if (current == '}' && --depth < 0) {
                throw new IllegalArgumentException("styles.css contains an unmatched closing brace");
            }
        }
        if (inComment || quote != 0 || depth != 0
                || !Pattern.compile("(?s)\\{[^{}]*[A-Za-z-]+\\s*:\\s*[^;{}]+")
                        .matcher(content).find()) {
            throw new IllegalArgumentException("styles.css is incomplete or contains no CSS declarations");
        }
    }

    private void validateFrontendArtifacts(Map<String, String> artifacts, String contract) {
        Set<String> planned = WorkflowFilePlan.files(TaskStage.FRONTEND).stream()
                .map(PlannedFile::path).collect(java.util.stream.Collectors.toSet());
        for (String path : artifacts.keySet()) {
            if (path.startsWith("frontend/") && !planned.contains(path)) {
                throw new FrontendValidationException(path, "Unexpected frontend artifact path: " + path);
            }
        }
        for (String path : planned) {
            String content = artifacts.get(path);
            if (content == null || content.isBlank()) {
                throw new FrontendValidationException(path, "Missing required frontend artifact: " + path);
            }
            String failure = validationFailure(path, content, contract);
            if (failure != null) {
                throw new FrontendValidationException(path, failure);
            }
        }
        validateLocalImports(artifacts);
        validateApiExports(artifacts);
    }

    private void validateLocalImports(Map<String, String> artifacts) {
        for (String sourcePath : WorkflowFilePlan.files(TaskStage.FRONTEND).stream()
                .map(PlannedFile::path).filter(path -> path.endsWith(".ts") || path.endsWith(".tsx")).toList()) {
            String source = artifacts.get(sourcePath);
            Matcher imports = SOURCE_IMPORT.matcher(source);
            while (imports.find()) {
                String module = imports.group(1);
                if (module.startsWith(".") && !resolvesToPlannedFile(sourcePath, module, artifacts.keySet())) {
                    throw new FrontendValidationException(sourcePath,
                            "Import " + module + " does not resolve to a planned frontend artifact");
                }
                if (!module.startsWith(".") && !packageDeclaresModule(artifacts, module)) {
                    throw new FrontendValidationException(sourcePath,
                            "Imported package " + module + " is not declared in frontend/package.json");
                }
            }
        }
    }

    private boolean resolvesToPlannedFile(String sourcePath, String module, Set<String> artifacts) {
        Path parent = Path.of(sourcePath).getParent();
        Path resolved = parent.resolve(module).normalize();
        if (resolved.isAbsolute() || resolved.startsWith("..")) {
            return false;
        }
        String base = resolved.toString().replace('\\', '/');
        return artifacts.contains(base) || List.of(".ts", ".tsx", ".js", ".jsx", ".css", ".json")
                .stream().anyMatch(extension -> artifacts.contains(base + extension))
                || List.of("index.ts", "index.tsx", "index.js", "index.jsx")
                        .stream().anyMatch(index -> artifacts.contains(base + "/" + index));
    }

    private boolean packageDeclaresModule(Map<String, String> artifacts, String module) {
        String[] parts = module.split("/");
        String packageName = module.startsWith("@")
                ? (parts.length > 1 ? parts[0] + "/" + parts[1] : module)
                : parts[0];
        try {
            var json = mapper.readTree(artifacts.get("frontend/package.json"));
            return json.path("dependencies").has(packageName)
                    || json.path("devDependencies").has(packageName);
        } catch (Exception exception) {
            return false;
        }
    }

    private void validateApiExports(Map<String, String> artifacts) {
        String api = artifacts.get("frontend/src/api.ts");
        String app = artifacts.get("frontend/src/App.tsx");
        Set<String> exports = new HashSet<>(frontendApiExports(api));
        Matcher namespace = Pattern.compile("(?m)import\\s+\\*\\s+as\\s+([A-Za-z_$][\\w$]*)\\s+from\\s*['\"]\\./api['\"]")
                .matcher(app);
        if (namespace.find()) {
            if (exports.isEmpty()) {
                throw new FrontendValidationException("frontend/src/App.tsx",
                        "App.tsx imports ./api but the API client exports no project operations");
            }
            return;
        }
        Matcher imports = Pattern.compile("(?s)import\\s*\\{([^}]+)}\\s*from\\s*['\"]\\./api['\"]")
                .matcher(app);
        if (!imports.find()) {
            throw new FrontendValidationException("frontend/src/App.tsx",
                    "App.tsx must import project operations from ./api");
        }
        for (String imported : imports.group(1).split(",")) {
            String name = imported.strip().replaceFirst("^type\\s+", "").split("\\s+as\\s+")[0].strip();
            if (!exports.contains(name)) {
                throw new FrontendValidationException("frontend/src/App.tsx",
                        "App.tsx imports " + name + " which is not exported by api.ts");
            }
        }
    }

    private List<String> frontendApiExports(String api) {
        if (api == null || api.isBlank()) return List.of();
        Set<String> exports = new java.util.LinkedHashSet<>();
        Matcher declarations = Pattern.compile(
                "(?m)\\bexport\\s+(?:async\\s+)?(?:function|const|let|var)\\s+([A-Za-z_$][\\w$]*)")
                .matcher(api);
        while (declarations.find()) {
            exports.add(declarations.group(1));
        }
        return List.copyOf(exports);
    }

    private void validateLocalImports(String path, String content) {
        validateFrontendImports(path, content);
    }

    private void validateMavenManifest(org.w3c.dom.Document xml) {
        if (!"project".equals(xml.getDocumentElement().getNodeName())) {
            throw new IllegalArgumentException("Expected a Maven project document");
        }
        var javaVersions = xml.getElementsByTagName("java.version");
        if (javaVersions.getLength() != 1 || !javaVersions.item(0).getTextContent().strip().equals("21")) {
            throw new IllegalArgumentException("Declare Java 21 using the java.version Maven property");
        }
        var parents = xml.getElementsByTagName("parent");
        if (parents.getLength() != 1 || !parents.item(0).getTextContent().contains("spring-boot-starter-parent")) {
            throw new IllegalArgumentException("Declare the Spring Boot starter parent");
        }
        var ids = xml.getElementsByTagName("artifactId");
        var artifacts = new java.util.HashSet<String>();
        for (int index = 0; index < ids.getLength(); index++) {
            artifacts.add(ids.item(index).getTextContent().strip());
        }
        var missing = List.of("spring-boot-starter-web", "spring-boot-starter-security",
                "spring-boot-starter-validation", "spring-boot-starter-jdbc", "spring-boot-starter-test",
                "postgresql", "flyway-core", "flyway-database-postgresql", "spring-boot-maven-plugin")
                .stream().filter(required -> !artifacts.contains(required)).toList();
        if (!missing.isEmpty()) {
            throw new IllegalArgumentException("Missing Maven artifact IDs: " + String.join(", ", missing));
        }
    }

    private void validateJava(String path, String content) throws java.io.IOException {
        String filename = path.substring(path.lastIndexOf('/') + 1);
        String className = filename.substring(0, filename.length() - ".java".length());
        var compiler = ToolProvider.getSystemJavaCompiler();
        if (compiler == null) {
            throw new IllegalArgumentException("A JDK is required for syntax-only Java validation");
        }
        var diagnostics = new DiagnosticCollector<JavaFileObject>();
        var source = new SimpleJavaFileObject(URI.create("string:///" + filename), JavaFileObject.Kind.SOURCE) {
            @Override
            public CharSequence getCharContent(boolean ignoreEncodingErrors) {
                return content;
            }
        };
        try (var fileManager = compiler.getStandardFileManager(diagnostics, null, null)) {
            var parser = (JavacTask) compiler.getTask(null, fileManager, diagnostics,
                    List.of("-proc:none", "--release", "21"), null, List.of(source));
            var units = parser.parse().iterator();
            var error = diagnostics.getDiagnostics().stream()
                    .filter(diagnostic -> diagnostic.getKind() == Diagnostic.Kind.ERROR).findFirst();
            if (error.isPresent()) {
                var diagnostic = error.get();
                throw new IllegalArgumentException("Java syntax error on line " + diagnostic.getLineNumber()
                        + " (" + diagnostic.getCode() + ")");
            }
            if (!units.hasNext()) {
                throw new IllegalArgumentException("Expected a Java compilation unit");
            }
            var unit = units.next();
            if (unit.getPackageName() == null || !unit.getPackageName().toString().equals("generated.app")) {
                throw new IllegalArgumentException("Declare the Java package generated.app");
            }
            var type = unit.getTypeDecls().stream().filter(ClassTree.class::isInstance)
                    .map(ClassTree.class::cast).filter(tree -> tree.getSimpleName().contentEquals(className))
                    .findFirst().orElseThrow(() -> new IllegalArgumentException("Declare Java class " + className));
            if (className.equals("Application")) {
                boolean boot = type.getModifiers().getAnnotations().stream().anyMatch(annotation ->
                        annotation.getAnnotationType().toString().matches("(?:.*\\.)?SpringBootApplication"));
                boolean main = type.getMembers().stream().filter(MethodTree.class::isInstance).map(MethodTree.class::cast)
                        .anyMatch(method -> method.getName().contentEquals("main")
                                && method.getModifiers().getFlags().containsAll(List.of(Modifier.PUBLIC, Modifier.STATIC))
                                && method.getReturnType() != null && method.getReturnType().toString().equals("void")
                                && method.getParameters().size() == 1
                                && method.getParameters().getFirst().getType().toString().matches("(?:java\\.lang\\.)?String\\[\\]"));
                if (!boot || !main) {
                    throw new IllegalArgumentException("Application requires @SpringBootApplication and public static void main(String[] args)");
                }
            }
        }
    }

}
