package com.solaraith.backend.service;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.anyMap;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.time.LocalDateTime;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.solaraith.backend.entity.GeneratedFile;
import com.solaraith.backend.entity.Project;
import com.solaraith.backend.entity.TaskStage;
import com.solaraith.backend.entity.TaskStatus;
import com.solaraith.backend.entity.WorkflowRun;
import com.solaraith.backend.entity.WorkflowTask;
import com.solaraith.backend.repository.GeneratedFileRepository;
import com.solaraith.backend.repository.WorkflowTaskRepository;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

class WorkflowArtifactServiceTest {
    private static final String PACKAGE_PATH = "frontend/package.json";
    private static final String HTML_PATH = "frontend/index.html";
    private static final String CONTRACT_PATH = "docs/application-contract.md";
    private static final String CONTRACT = """
            API base path: /api
            ## Frontend and Backend Origins
            | Frontend | http://localhost:5173 |
            | Backend | http://localhost:8080 |
            ## HTTP Methods and Routes
            ### Backend
            | HTTP Method | Route | Authentication | Roles |
            |---|---|---|---|
            | GET | /events | none |  |
            ### Frontend
            | HTTP Method | Route | Operation ID | Roles |
            |---|---|---|---|
            | GET | /events | getEvents |  |
            ## PostgreSQL Database Schema
            | Table | Columns |
            |---|---|
            | events | id, name |
            ## Java Service Signatures
            ### Frontend
            getEvents()
            ### Backend
            findEvents()
            """;
    private static final String CONTRACT_DATA = """
            {
              "frontendOrigin": "http://localhost:5173",
              "routes": [
                {"method":"GET","route":"/events","authentication":"none","roles":"","authorization":"",
                 "requestFields":"","responseFields":"id, name","operationId":"getEvents",
                 "serviceMethod":"findEvents","parameters":[],"requestBodyType":"none","returnType":"array"},
                {"method":"GET","route":"/events/{id}","authentication":"Bearer","roles":"Organizer",
                 "authorization":"Organizer owns the event",
                 "requestFields":"","responseFields":"id, name","operationId":"getEvent",
                 "serviceMethod":"findEvent","parameters":[],"requestBodyType":"none","returnType":"object"}
              ],
              "tables": [{"table":"events","columns":"id bigint, name text"}]
            }
            """;
    private static final String ARCHITECTURE = """
            API base path: /api
            Backend origin: http://localhost:8080
            """;
    private static final String PACKAGE = """
            {"name":"event-management","private":true,"type":"module",
             "scripts":{"dev":"vite","build":"vite build"},
             "dependencies":{"react":"^19.2.8","react-dom":"^19.2.8"},
             "devDependencies":{"@types/react":"^19.2.17","@types/react-dom":"^19.2.3",
             "typescript":"~6.0.2","vite":"^8.2.0"}}
            """;
    private static final String HTML = """
            <!doctype html><html><head><title>Application</title></head><body>
            <div id="root"></div><script type="module" src="/src/main.tsx"></script>
            </body></html>
            """;
    private static final String API = """
            const API_BASE_URL = "http://localhost:8080/api";
            const apiUrl = (path: string) => `${API_BASE_URL}/${path.replace(/^\\/+/, "")}`;
            async function request(path: string) {
              const response = await fetch(apiUrl(path));
              if (!response.ok) throw new Error("Request failed");
              return response.json();
            }
            export async function getEvents() { return request("/events"); }
            """;
    private static final String APP = """
            import { getEvents } from "./api";
            export default function App() {
              return <main><button onClick={getEvents}>Load events</button></main>;
            }
            """;
    private static final String MAIN = """
            import { createRoot } from "react-dom/client";
            import App from "./App";
            import "./styles.css";
            const root = document.getElementById("root");
            if (!root) throw new Error("Missing #root");
            createRoot(root).render(<App />);
            """;

    private final AiService ai = mock(AiService.class);
    private final GeneratedFileRepository repository = mock(GeneratedFileRepository.class);
    private final WorkflowArtifactCheckpoint checkpoints = mock(WorkflowArtifactCheckpoint.class);
    private final ObjectMapper mapper = new ObjectMapper();
    private final ContractDrivenApiClientGenerator apiClientGenerator = new ContractDrivenApiClientGenerator();
    private final WorkflowArtifactService service = new WorkflowArtifactService(
            ai, repository, mapper, checkpoints, apiClientGenerator);

    private WorkflowTask task() {
        var project = new Project();
        project.setDescription("A small event registration application");
        var workflow = new WorkflowRun(project);
        workflow.setId(UUID.randomUUID());
        when(repository.findByWorkflowRunId(workflow.getId())).thenReturn(List.of(
                new GeneratedFile(project, CONTRACT_PATH, "md", CONTRACT, 1)));
        return new WorkflowTask(workflow, TaskStage.FRONTEND);
    }

    @Test
    void reusesExistingCheckpointAndPersistsOnlyRemainingPlannedFiles() throws Exception {
        var task = task();
        var run = task.getWorkflowRun();
        when(repository.findByWorkflowRunId(run.getId())).thenReturn(List.of(
                new GeneratedFile(run.getProject(), CONTRACT_PATH, "md", CONTRACT, 1),
                new GeneratedFile(run.getProject(), PACKAGE_PATH, "json", PACKAGE, 1),
                new GeneratedFile(run.getProject(), HTML_PATH, "html", HTML, 1)));
        when(ai.generateArtifact(anyString(), isNull(), eq(HTML_PATH)))
                .thenReturn(generated(HTML));
        when(ai.generateArtifact(anyString(), isNull(), eq("frontend/src/App.tsx")))
                .thenReturn(generated(APP));
        when(ai.generateArtifact(anyString(), isNull(), eq("frontend/src/styles.css")))
                .thenReturn(generated("body { margin: 0; }"));

        service.generate(task, "Frontend report");

        verify(ai, never()).generateArtifact(anyString(), anyMap(), eq(PACKAGE_PATH));
        verify(ai, never()).generateArtifact(anyString(), isNull(), eq(HTML_PATH));
        verify(checkpoints, never()).save(eq(run.getId()), eq(TaskStage.FRONTEND), eq(PACKAGE_PATH), anyString());
        verify(checkpoints, never()).save(eq(run.getId()), eq(TaskStage.FRONTEND), eq(HTML_PATH), anyString());
        verify(checkpoints).save(eq(run.getId()), eq(TaskStage.FRONTEND), eq("frontend/src/api.ts"),
                anyString(), eq(com.solaraith.backend.entity.GeneratedFile.GenerationSource.DETERMINISTIC),
                anyString());
        verify(ai, never()).generateArtifact(anyString(), isNull(), eq("frontend/src/main.tsx"));
        verify(checkpoints).save(eq(run.getId()), eq(TaskStage.FRONTEND), eq("frontend/src/main.tsx"),
                anyString(), eq(GeneratedFile.GenerationSource.DETERMINISTIC), anyString());
        verify(ai, never()).generateArtifact(anyString(), isNull(), eq("frontend/src/App.tsx"));
        verify(ai, never()).generateArtifact(anyString(), isNull(), eq("frontend/src/styles.css"));
        verify(checkpoints).save(eq(run.getId()), eq(TaskStage.FRONTEND), eq("frontend/src/App.tsx"),
                anyString(), eq(GeneratedFile.GenerationSource.DETERMINISTIC), anyString());
        verify(checkpoints).save(eq(run.getId()), eq(TaskStage.FRONTEND), eq("frontend/src/styles.css"),
                anyString(), eq(GeneratedFile.GenerationSource.DETERMINISTIC), anyString());
    }

    @Test
    void createsFrontendAppAndStylesFromTemplatesWithoutSourceGenerationCalls() throws Exception {
        var task = task();
        var id = task.getWorkflowRun().getId();
        service.generate(task, "{\"title\":\"Events\",\"navigation\":[\"Overview\"],\"features\":[\"Register\"]}");

        verify(ai, never()).generateArtifact(anyString(), anyMap(), eq(PACKAGE_PATH));
        verify(ai, never()).generateArtifact(anyString(), isNull(), eq(HTML_PATH));
        verify(ai, never()).generateArtifact(anyString(), isNull(), eq("frontend/src/App.tsx"));
        verify(ai, never()).generateArtifact(anyString(), isNull(), eq("frontend/src/styles.css"));
        verify(checkpoints).save(eq(id), eq(TaskStage.FRONTEND), eq(PACKAGE_PATH),
                org.mockito.ArgumentMatchers.argThat(content -> content.contains("\"react\": \"^19.2.8\"")
                        && content.contains("\"vite\": \"^8.2.0\"")),
                eq(GeneratedFile.GenerationSource.DETERMINISTIC));
        verify(checkpoints).save(eq(id), eq(TaskStage.FRONTEND), eq(HTML_PATH),
                org.mockito.ArgumentMatchers.argThat(content -> content.contains("id=\"root\"")
                        && content.contains("/src/main.tsx")),
                eq(GeneratedFile.GenerationSource.DETERMINISTIC));
        verify(checkpoints).save(eq(id), eq(TaskStage.FRONTEND), eq("frontend/src/App.tsx"),
                org.mockito.ArgumentMatchers.argThat(content -> content.contains("import * as api")
                        && content.contains("Events")), eq(GeneratedFile.GenerationSource.DETERMINISTIC), anyString());
    }

    @Test
    void doesNotSendAppSourceToModelEvenWhenItWouldBeTruncated() {
        var task = task();
        AiService.ArtifactResult truncated = new AiService.ArtifactResult(
                APP.substring(0, APP.length() / 2), "gemini-3.5-flash-lite", 300, 4600, "length", 1000L);
        service.generate(task, "Frontend report");

        verify(ai, never()).generateArtifact(anyString(), isNull(), eq("frontend/src/App.tsx"));
        verify(checkpoints).save(eq(task.getWorkflowRun().getId()), eq(TaskStage.FRONTEND),
                eq("frontend/src/App.tsx"), anyString(), eq(GeneratedFile.GenerationSource.DETERMINISTIC), anyString());
    }

    @Test
    void backendArtifactPromptFitsConfiguredContextAndOmitsRedundantAgentOutputs() throws Exception {
        var frontendTask = task();
        var workflow = frontendTask.getWorkflowRun();
        var backendTask = new WorkflowTask(workflow, TaskStage.BACKEND);
        String unrelatedFrontend = "UNNECESSARY_FRONTEND_OUTPUT ".repeat(500);
        Map<String, String> existing = new LinkedHashMap<>();
        existing.put(CONTRACT_PATH, CONTRACT);
        existing.put("frontend/src/api.ts", unrelatedFrontend);

        String selected = service.context("backend/src/main/java/generated/app/ApiController.java",
                TaskStage.BACKEND, existing, CONTRACT);
        assertTrue(selected.contains("getEvents"));
        assertFalse(selected.contains("UNNECESSARY_FRONTEND_OUTPUT"));
        assertTrue(selected.length() <= 4_000);

        when(repository.findByWorkflowRunId(workflow.getId())).thenReturn(List.of(
                new GeneratedFile(workflow.getProject(), CONTRACT_PATH, "md", CONTRACT, 1),
                new GeneratedFile(workflow.getProject(), "frontend/src/api.ts", "ts", unrelatedFrontend, 1)));
        workflow.getProject().setDescription("REQUIREMENT_INPUT ".repeat(1_000));
        when(ai.generateArtifact(anyString(), isNull(), eq("backend/pom.xml")))
                .thenThrow(new AiService.GenerationFailure("openai-compatible", "CONTEXT",
                        "mocked stop after prompt capture"));

        assertThrows(IllegalStateException.class, () -> service.generate(backendTask, "BACKEND_PLAN ".repeat(1_000)));

        var prompt = org.mockito.ArgumentCaptor.forClass(String.class);
        verify(ai, times(2)).generateArtifact(prompt.capture(), isNull(), eq("backend/pom.xml"));
        for (String requestPrompt : prompt.getAllValues()) {
            var body = new LinkedHashMap<String, Object>();
            body.put("model", "gemini-3.5-flash-lite");
            body.put("stream", false);
            body.put("max_tokens", 6144);
            body.put("messages", List.of(Map.of("role", "user", "content", requestPrompt)));
            assertTrue(OpenAiCompatibleGenerationProvider.estimateTokens(mapper.writeValueAsBytes(body)) <= 8192);
            assertFalse(requestPrompt.contains("UNNECESSARY_FRONTEND_OUTPUT"));
            assertFalse(requestPrompt.contains("REQUIREMENT_INPUT ".repeat(400)));
            assertFalse(requestPrompt.contains("BACKEND_PLAN ".repeat(400)));
            assertFalse(requestPrompt.contains("Architecture proposal output"));
            assertTrue(requestPrompt.contains("backend/src/main/java/generated/app/ApiController.java"));
        }
    }

    @Test
    void usesValidatedDeterministicFrontendManifestAndHtmlShell() {
        var task = task();
        when(ai.generateArtifact(anyString(), isNull(), eq("frontend/src/App.tsx"))).thenReturn(generated(APP));
        when(ai.generateArtifact(anyString(), isNull(), eq("frontend/src/styles.css")))
                .thenReturn(generated("body { margin: 0; }"));

        service.generate(task, "Frontend report");

        verify(ai, never()).generateArtifact(anyString(), anyMap(), eq(PACKAGE_PATH));
        verify(ai, never()).generateArtifact(anyString(), isNull(), eq(HTML_PATH));
        verify(checkpoints).save(eq(task.getWorkflowRun().getId()), eq(TaskStage.FRONTEND), eq(PACKAGE_PATH),
                anyString(), eq(GeneratedFile.GenerationSource.DETERMINISTIC));
        verify(checkpoints).save(eq(task.getWorkflowRun().getId()), eq(TaskStage.FRONTEND), eq(HTML_PATH),
                anyString(), eq(GeneratedFile.GenerationSource.DETERMINISTIC));
    }
    @Test
    void rejectsNonJavaEntryPointThenSavesOnlyAValidJavaRevision() {
        var frontend = task();
        var run = frontend.getWorkflowRun();
        var backend = new WorkflowTask(run, TaskStage.BACKEND);
        String pom = """
                <project><parent><artifactId>spring-boot-starter-parent</artifactId></parent>
                <properties><java.version>21</java.version></properties>
                <build><plugins><plugin><artifactId>spring-boot-maven-plugin</artifactId></plugin></plugins></build>
                <dependencies>%s</dependencies></project>
                """.formatted(List.of("spring-boot-starter-web", "spring-boot-starter-security",
                "spring-boot-starter-validation", "spring-boot-starter-jdbc", "spring-boot-starter-test",
                "postgresql", "flyway-core", "flyway-database-postgresql").stream()
                .map(id -> "<dependency><artifactId>" + id + "</artifactId></dependency>")
                .collect(java.util.stream.Collectors.joining()));
        when(repository.findByWorkflowRunId(run.getId())).thenReturn(List.of(
                new GeneratedFile(run.getProject(), "backend/pom.xml", "xml", pom, 1)));
        String entry = "backend/src/main/java/generated/app/Application.java";
        String valid = """
                package generated.app;
                import org.springframework.boot.autoconfigure.SpringBootApplication;
                import org.springframework.boot.SpringApplication;
                @SpringBootApplication public class Application {
                    public static void main(String[] args) { SpringApplication.run(Application.class, args); }
                }
                """.strip();
        when(ai.generateArtifact(anyString(), isNull(), eq(entry)))
                .thenReturn(generated("<!DOCTYPE html><html></html>"), generated(valid));
        when(ai.generateArtifact(anyString(), isNull(), eq("backend/src/main/resources/application.yml")))
                .thenReturn(generated(""), generated(""));

        assertThrows(IllegalStateException.class, () -> service.generate(backend, "Backend report"));

        verify(ai).generateArtifact(contains("Java syntax error"), isNull(), eq(entry));
        verify(checkpoints).save(run.getId(), TaskStage.BACKEND, entry, valid);
    }

    @Test
    void replacesLegacyApiClientAndBuildsAppFromItsContract() {
        var task = task();
        var run = task.getWorkflowRun();
        String api = "frontend/src/api.ts";
        String old = "import { fetch } from 'node-fetch'; export async function getEvents() {}";
        when(repository.findByWorkflowRunId(run.getId())).thenReturn(List.of(
                new GeneratedFile(run.getProject(), CONTRACT_PATH, "md", CONTRACT, 1),
                new GeneratedFile(run.getProject(), PACKAGE_PATH, "json", PACKAGE, 1),
                new GeneratedFile(run.getProject(), HTML_PATH, "html", HTML, 1),
                new GeneratedFile(run.getProject(), api, "ts", old, 1)));
        service.generate(task, "Frontend report");

        verify(checkpoints).replaceInvalid(eq(run.getId()), eq(TaskStage.FRONTEND), eq(api),
                anyString(), eq(old), eq(GeneratedFile.GenerationSource.DETERMINISTIC), anyString());
        verify(ai, never()).generateArtifact(anyString(), isNull(), eq("frontend/src/App.tsx"));
        verify(checkpoints).save(eq(run.getId()), eq(TaskStage.FRONTEND), eq("frontend/src/App.tsx"),
                org.mockito.ArgumentMatchers.argThat(content -> content.contains("import * as api")
                        && !content.contains("Missing")), eq(GeneratedFile.GenerationSource.DETERMINISTIC), anyString());
    }

    @Test
    void frontendTemplateDoesNotConsumeProviderBudgetForSourceFiles() {
        var task = task();
        var failure = new AiService.GenerationFailure("openai-compatible", "BUDGET",
                "Provider reported output usage 4601 tokens above the configured output limit of 4600.", 200);
        service.generate(task, "Frontend report");
        verify(ai, never()).generateArtifact(anyString(), isNull(), eq("frontend/src/App.tsx"));
        verify(ai, never()).generateArtifact(anyString(), isNull(), eq("frontend/src/styles.css"));
    }

    @Test
    void frontendTemplateDoesNotRetryTransientFailuresForSourceFiles() {
        var task = task();
        service.generate(task, "Frontend report");

        verify(ai, never()).generateArtifact(anyString(), isNull(), eq("frontend/src/App.tsx"));
        verify(ai, never()).generateArtifact(anyString(), isNull(), eq("frontend/src/styles.css"));
    }

    @Test
    void generatesAppUsingOnlyTheContractDrivenApiNamespace() {
        var task = task();
        service.generate(task, "Frontend report");

        verify(ai, never()).generateArtifact(anyString(), isNull(), eq("frontend/src/App.tsx"));
        verify(checkpoints).save(eq(task.getWorkflowRun().getId()), eq(TaskStage.FRONTEND),
                eq("frontend/src/App.tsx"), org.mockito.ArgumentMatchers.argThat(content ->
                        content.contains("import * as api") && content.contains("getEvents")
                                && !content.contains("removeFromCart")),
                eq(GeneratedFile.GenerationSource.DETERMINISTIC), anyString());
    }

    @Test
    void replacesAiApiCheckpointWithContractGeneratedClientWithoutAnAiCall() {
        var task = task();
        var run = task.getWorkflowRun();
        String old = "export async function getEvents() { return fetch('/events'); }";
        var previous = new GeneratedFile(run.getProject(), "frontend/src/api.ts", "ts", old, 1);
        var oldApp = new GeneratedFile(run.getProject(), "frontend/src/App.tsx", "tsx", APP, 1);
        oldApp.setDependencyFingerprint("previous-contract");
        when(repository.findByWorkflowRunId(run.getId())).thenReturn(List.of(
                new GeneratedFile(run.getProject(), CONTRACT_PATH, "md", CONTRACT, 1),
                new GeneratedFile(run.getProject(), PACKAGE_PATH, "json", PACKAGE, 1),
                new GeneratedFile(run.getProject(), HTML_PATH, "html", HTML, 1),
                previous,
                oldApp));
        when(ai.generateArtifact(anyString(), anyMap(), eq(PACKAGE_PATH))).thenReturn(generated(PACKAGE));
        when(ai.generateArtifact(anyString(), isNull(), eq(HTML_PATH))).thenReturn(generated(HTML));
        when(ai.generateArtifact(anyString(), isNull(), eq("frontend/src/App.tsx"))).thenReturn(generated(APP));
        when(ai.generateArtifact(anyString(), isNull(), eq("frontend/src/main.tsx"))).thenReturn(generated(MAIN));
        when(ai.generateArtifact(anyString(), isNull(), eq("frontend/src/styles.css")))
                .thenReturn(generated("body { margin: 0; }"));

        service.generate(task, "Frontend report");

        verify(ai, never()).generateArtifact(anyString(), isNull(), eq("frontend/src/api.ts"));
        verify(ai, never()).generateArtifact(anyString(), anyMap(), eq(PACKAGE_PATH));
        verify(ai, never()).generateArtifact(anyString(), isNull(), eq(HTML_PATH));
        verify(checkpoints).replaceInvalid(eq(run.getId()), eq(TaskStage.FRONTEND), eq("frontend/src/api.ts"),
                anyString(), eq(old), eq(GeneratedFile.GenerationSource.DETERMINISTIC), anyString());
        verify(ai, never()).generateArtifact(anyString(), isNull(), eq("frontend/src/App.tsx"));
        var appReplacement = ArgumentCaptor.forClass(String.class);
        verify(checkpoints).replaceInvalid(eq(run.getId()), eq(TaskStage.FRONTEND), eq("frontend/src/App.tsx"),
                appReplacement.capture(), anyString(), org.mockito.ArgumentMatchers.any(GeneratedFile.GenerationSource.class), anyString());
        assertTrue(appReplacement.getValue().contains("import * as api"));
        var staleDiagnostic = ArgumentCaptor.forClass(WorkflowArtifactCheckpoint.FailureDiagnostic.class);
        verify(checkpoints).recordFailure(eq(run.getId()), eq(TaskStage.FRONTEND), staleDiagnostic.capture());
        assertEquals("STALE_CHECKPOINT", staleDiagnostic.getValue().category());
        assertEquals("frontend/src/App.tsx", staleDiagnostic.getValue().artifactPath());
        assertNull(staleDiagnostic.getValue().modelName());
        assertNull(staleDiagnostic.getValue().generationDurationMs());
    }

    @Test
    void recordsDeterministicContractFailuresWithoutAiMetricsOrApiPersistence() {
        var task = task();
        var run = task.getWorkflowRun();
        String inconsistentContract = CONTRACT.replace("| GET | /events | none |  |", "");
        when(repository.findByWorkflowRunId(run.getId())).thenReturn(List.of(
                new GeneratedFile(run.getProject(), CONTRACT_PATH, "md", inconsistentContract, 1)));
        when(ai.generateArtifact(anyString(), anyMap(), eq(PACKAGE_PATH))).thenReturn(generated(PACKAGE));
        when(ai.generateArtifact(anyString(), isNull(), eq(HTML_PATH))).thenReturn(generated(HTML));

        var failure = assertThrows(IllegalStateException.class,
                () -> service.generate(task, "Frontend report"));

        assertTrue(failure.getMessage().contains("is not present in the backend route table"));
        var diagnostic = ArgumentCaptor.forClass(WorkflowArtifactCheckpoint.FailureDiagnostic.class);
        verify(checkpoints).recordFailure(eq(run.getId()), eq(TaskStage.FRONTEND), diagnostic.capture());
        assertEquals(GeneratedFile.GenerationSource.DETERMINISTIC, diagnostic.getValue().generationSource());
        assertTrue(diagnostic.getValue().modelName() == null);
        assertTrue(diagnostic.getValue().promptTokens() == null);
        assertTrue(diagnostic.getValue().completionTokens() == null);
        assertTrue(diagnostic.getValue().generationDurationMs() == null);
        verify(checkpoints, never()).save(eq(run.getId()), eq(TaskStage.FRONTEND),
                eq("frontend/src/api.ts"), anyString(), eq(GeneratedFile.GenerationSource.DETERMINISTIC),
                anyString());
    }

    @Test
    void usesDeterministicMainTsxInsteadOfModelOutput() {
        var task = task();
        var run = task.getWorkflowRun();
        when(repository.findByWorkflowRunId(run.getId())).thenReturn(List.of(
                checkpoint(run, "docs/requirements.md", "md", "Requirements", 1),
                checkpoint(run, "docs/architecture.md", "md", "Architecture", 2),
                checkpoint(run, CONTRACT_PATH, "md", CONTRACT, 3),
                checkpoint(run, PACKAGE_PATH, "json", PACKAGE, 4),
                checkpoint(run, HTML_PATH, "html", HTML, 4),
                checkpoint(run, "frontend/src/api.ts", "ts", API, 5),
                checkpoint(run, "frontend/src/App.tsx", "tsx", APP, 6),
                checkpoint(run, "frontend/src/styles.css", "css", "body { color: black; }", 6)
        ));
        service.generate(task, "Frontend report");

        verify(ai, never()).generateArtifact(anyString(), isNull(), eq("frontend/src/main.tsx"));
        verify(checkpoints).save(eq(run.getId()), eq(TaskStage.FRONTEND), eq("frontend/src/main.tsx"),
                anyString(), eq(GeneratedFile.GenerationSource.DETERMINISTIC), anyString());
    }

    @Test
    void replacesStyleTagsWithSafeTemplateCss() {
        var task = task();
        stubFrontendFiles("<style>body { color: black; }</style>");

        service.generate(task, "Frontend report");

        verify(ai, never()).generateArtifact(anyString(), isNull(), eq("frontend/src/styles.css"));
        verify(checkpoints).save(eq(task.getWorkflowRun().getId()), eq(TaskStage.FRONTEND),
                eq("frontend/src/styles.css"), org.mockito.ArgumentMatchers.argThat(content ->
                        !content.contains("<style>") && content.contains("@media")),
                eq(GeneratedFile.GenerationSource.DETERMINISTIC), anyString());
    }

    @Test
    void acceptsTheApiOriginAndBasePathDefinedByTheApplicationContract() {
        var task = task();
        var run = task.getWorkflowRun();
        String contract = CONTRACT.replace("http://localhost:8080", "https://api.example.test")
                .replace("API base path: /api", "API base path: /v1/events");
        when(repository.findByWorkflowRunId(run.getId())).thenReturn(List.of(
                new GeneratedFile(run.getProject(), "docs/application-contract.md", "md", contract, 1)));
        when(ai.generateArtifact(anyString(), anyMap(), eq(PACKAGE_PATH))).thenReturn(generated(PACKAGE));
        when(ai.generateArtifact(anyString(), isNull(), eq(HTML_PATH))).thenReturn(generated(HTML));
        when(ai.generateArtifact(anyString(), isNull(), eq("frontend/src/App.tsx"))).thenReturn(generated(APP));
        when(ai.generateArtifact(anyString(), isNull(), eq("frontend/src/main.tsx"))).thenReturn(generated(MAIN));
        when(ai.generateArtifact(anyString(), isNull(), eq("frontend/src/styles.css")))
                .thenReturn(generated("body { margin: 0; }"));

        service.generate(task, "Frontend report");

        var api = apiClientGenerator.generate(contract);
        verify(checkpoints).save(eq(run.getId()), eq(TaskStage.FRONTEND), eq("frontend/src/api.ts"), eq(api),
                eq(GeneratedFile.GenerationSource.DETERMINISTIC), anyString());
    }

    @Test
    void generatesMissingAppAndUsesDeterministicNativeFetchClient() {
        var task = task();
        stubFrontendFiles("body { margin: 0; }");

        service.generate(task, "Frontend report");

        verify(ai, never()).generateArtifact(anyString(), isNull(), eq("frontend/src/App.tsx"));
        verify(ai, never()).generateArtifact(anyString(), isNull(), eq("frontend/src/api.ts"));
        verify(checkpoints).save(eq(task.getWorkflowRun().getId()), eq(TaskStage.FRONTEND),
                eq("frontend/src/api.ts"), anyString(), eq(GeneratedFile.GenerationSource.DETERMINISTIC),
                anyString());
        verify(checkpoints).save(eq(task.getWorkflowRun().getId()), eq(TaskStage.FRONTEND),
                eq("frontend/src/App.tsx"), org.mockito.ArgumentMatchers.argThat(content ->
                        content.contains("import * as api") && content.contains("getEvents")),
                eq(GeneratedFile.GenerationSource.DETERMINISTIC), anyString());
    }

    @Test
    void recoversFromLegacyArchitectureAndContractThroughTheNormalReportSelection() {
        var run = task().getWorkflowRun();
        var architectureTask = new WorkflowTask(run, TaskStage.ARCHITECTURE);
        architectureTask.setStatus(TaskStatus.COMPLETED);
        String legacyArchitecture = "Spring Boot exposes REST APIs. Users sign in with username and password.";
        String repairedContract = ApplicationContractFormat.render(mapper, CONTRACT_DATA, "/api", "http://localhost:8080");
        String legacyContract = CONTRACT.replace("API base path: /api\n", "")
                .replace("| GET | /events | none |  |", "| GET | /events | Username/Password |  |")
                .replace("| GET | /events | getEvents |  |", "| GET | /events/{id} | getEvent |  |");
        when(repository.findByWorkflowRunId(run.getId())).thenReturn(List.of(
                checkpoint(run, "docs/requirements.md", "md", "Requirements", 1),
                checkpoint(run, "docs/architecture.md", "md", legacyArchitecture, 2),
                checkpoint(run, CONTRACT_PATH, "md", legacyContract, 3)));
        when(ai.generateArtifact(anyString(), eq(ApplicationContractFormat.SCHEMA), eq(CONTRACT_PATH)))
                .thenReturn(generated("{}"), generated(CONTRACT_DATA));

        assertEquals(Optional.of(TaskStage.ARCHITECTURE),
                service.invalidCompletedStage(run.getId(), List.of(architectureTask)));
        architectureTask.setStatus(TaskStatus.RUNNING);
        var architectureAgent = mock(ArchitectureAgentService.class);
        when(architectureAgent.execute(architectureTask)).thenReturn(ARCHITECTURE);
        var tasks = mock(WorkflowTaskRepository.class);
        when(tasks.findByWorkflowRunIdAndStage(run.getId(), TaskStage.ARCHITECTURE))
                .thenReturn(Optional.of(architectureTask));
        var stages = new WorkflowStageExecutionService(tasks, mock(WorkflowTaskService.class),
                null, architectureAgent, null, null, null, null, null, null, service);

        stages.executeStage(run.getProject().getId(), run.getId(), null, TaskStage.ARCHITECTURE);

        assertEquals(TaskStatus.COMPLETED, architectureTask.getStatus());
        verify(architectureAgent).execute(architectureTask);
        verify(checkpoints).replaceInvalid(eq(run.getId()), eq(TaskStage.ARCHITECTURE),
                eq("docs/architecture.md"), eq(ARCHITECTURE), eq(legacyArchitecture), anyString());
        var contractPrompt = ArgumentCaptor.forClass(String.class);
        verify(ai, times(2)).generateArtifact(contractPrompt.capture(), eq(ApplicationContractFormat.SCHEMA), eq(CONTRACT_PATH));
        assertTrue(contractPrompt.getValue().contains(ARCHITECTURE.strip()));
        assertFalse(contractPrompt.getValue().contains(legacyContract.strip()));
        assertTrue(contractPrompt.getValue().contains("Contract frontendOrigin"));
        assertTrue(contractPrompt.getValue().contains("Contract tables"));
        assertTrue(apiClientGenerator.generate(repairedContract).contains("getEvent"));
        assertTrue(repairedContract.contains("Organizer owns the event"));
        verify(checkpoints).replaceInvalid(eq(run.getId()), eq(TaskStage.ARCHITECTURE),
                eq(CONTRACT_PATH), eq(repairedContract), eq(legacyContract), anyString());
    }

    @Test
    void structuredContractReportsIndependentRouteAndSchemaErrorsTogether() {
        String invalid = CONTRACT_DATA
                .replace("\"Bearer\"", "\"Username/Password\"")
                .replace("\"GET\"", "\"FETCH\"")
                .replace("\"parameters\":[]", "\"parameters\":[{\"name\":\"other\",\"type\":\"string\",\"location\":\"path\"}]")
                .replace("id bigint, name text", "");
        var failure = assertThrows(IllegalArgumentException.class,
                () -> ApplicationContractFormat.render(mapper, invalid, "/api", "http://localhost:8080"));
        assertTrue(failure.getMessage().contains("supported HTTP method"));
        assertTrue(failure.getMessage().contains("supported authentication transport"));
        assertTrue(failure.getMessage().contains("parameter location must match a path placeholder"));
        assertTrue(failure.getMessage().contains("Table [1] columns"));
    }

    @Test
    void rejectsInvalidArchitectureContractBeforeReplacingItsCheckpoint() {
        var frontendTask = task();
        var run = frontendTask.getWorkflowRun();
        var architectureTask = new WorkflowTask(run, TaskStage.ARCHITECTURE);
        String invalidContract = CONTRACT.replace("## Frontend and Backend Origins", "## Origins");
        var previous = new GeneratedFile(run.getProject(), CONTRACT_PATH, "md", invalidContract, 1);
        when(repository.findByWorkflowRunId(run.getId())).thenReturn(List.of(previous));
        when(ai.generateArtifact(anyString(), eq(ApplicationContractFormat.SCHEMA), eq(CONTRACT_PATH)))
                .thenReturn(generated(invalidContract), generated(invalidContract));
        architectureTask.setStatus(TaskStatus.RUNNING);
        var architectureAgent = mock(ArchitectureAgentService.class);
        when(architectureAgent.execute(architectureTask)).thenReturn(ARCHITECTURE);
        var tasks = mock(WorkflowTaskRepository.class);
        when(tasks.findByWorkflowRunIdAndStage(run.getId(), TaskStage.ARCHITECTURE))
                .thenReturn(Optional.of(architectureTask));
        var stages = new WorkflowStageExecutionService(tasks, mock(WorkflowTaskService.class),
                null, architectureAgent, null, null, null, null, null, null, service);

        var failure = assertThrows(IllegalStateException.class,
                () -> stages.executeStage(run.getProject().getId(), run.getId(), null, TaskStage.ARCHITECTURE));

        assertEquals(TaskStatus.FAILED, architectureTask.getStatus());
        assertTrue(failure.getMessage().contains("must be a single valid JSON object"));
        verify(checkpoints, never()).replaceInvalid(eq(run.getId()), eq(TaskStage.ARCHITECTURE),
                eq(CONTRACT_PATH), anyString(), eq(invalidContract));
        verify(checkpoints, never()).save(eq(run.getId()), eq(TaskStage.ARCHITECTURE),
                eq(CONTRACT_PATH), anyString());
        verify(checkpoints, never()).save(eq(run.getId()), eq(TaskStage.ARCHITECTURE),
                eq(CONTRACT_PATH), anyString(), anyString());
        verify(checkpoints, never()).replaceInvalid(eq(run.getId()), eq(TaskStage.ARCHITECTURE),
                eq(CONTRACT_PATH), anyString(), eq(invalidContract), anyString());
    }

    @Test
    void rejectsStructuredContractWithDuplicateBasePathBeforePersistence() {
        var frontendTask = task();
        var run = frontendTask.getWorkflowRun();
        var architectureTask = new WorkflowTask(run, TaskStage.ARCHITECTURE);
        String conflicting = CONTRACT_DATA.replace("/events", "/api/api/events");
        when(repository.findByWorkflowRunId(run.getId())).thenReturn(List.of());
        when(ai.generateArtifact(anyString(), eq(ApplicationContractFormat.SCHEMA), eq(CONTRACT_PATH)))
                .thenReturn(generated(conflicting), generated(conflicting));

        var failure = assertThrows(IllegalStateException.class,
                () -> service.generate(architectureTask, ARCHITECTURE));

        assertTrue(failure.getMessage().contains("ambiguous base path"));
        verify(checkpoints, never()).save(eq(run.getId()), eq(TaskStage.ARCHITECTURE),
                eq(CONTRACT_PATH), anyString(), anyString());
    }

    @Test
    void completedArchitectureRevalidationPersistsSpecificContractFailure() {
        var frontendTask = task();
        var run = frontendTask.getWorkflowRun();
        var architectureTask = new WorkflowTask(run, TaskStage.ARCHITECTURE);
        architectureTask.setStatus(TaskStatus.COMPLETED);
        String inconsistent = CONTRACT.replace("| GET | /events | getEvents |  |",
                "| GET | /missing | getEvents |  |");
        when(repository.findByWorkflowRunId(run.getId())).thenReturn(List.of(
                checkpoint(run, "docs/requirements.md", "md", "Requirements", 1),
                checkpoint(run, "docs/architecture.md", "md", ARCHITECTURE, 2),
                checkpoint(run, CONTRACT_PATH, "md", inconsistent, 3)));

        assertEquals(java.util.Optional.of(TaskStage.ARCHITECTURE),
                service.invalidCompletedStage(run.getId(), List.of(architectureTask)));

        var diagnostic = ArgumentCaptor.forClass(WorkflowArtifactCheckpoint.FailureDiagnostic.class);
        verify(checkpoints).recordFailure(eq(run.getId()), eq(TaskStage.ARCHITECTURE), diagnostic.capture());
        assertEquals(CONTRACT_PATH, diagnostic.getValue().artifactPath());
        assertEquals("CHECKPOINT_REVALIDATION", diagnostic.getValue().category());
        assertTrue(diagnostic.getValue().reason().contains("is not present in the backend route table"));
        assertNull(diagnostic.getValue().modelName());
        assertNull(diagnostic.getValue().promptTokens());
    }

    @Test
    void reopensCompletedFrontendStageWhenAContractDependentCheckpointIsStale() {
        var frontendTask = task();
        var run = frontendTask.getWorkflowRun();
        frontendTask.setStatus(TaskStatus.COMPLETED);
        String api = apiClientGenerator.generate(CONTRACT);
        var app = checkpoint(run, "frontend/src/App.tsx", "tsx", APP, 4);
        app.setDependencyFingerprint("obsolete-contract");
        when(repository.findByWorkflowRunId(run.getId())).thenReturn(List.of(
                checkpoint(run, "docs/requirements.md", "md", "Requirements", 1),
                checkpoint(run, "docs/architecture.md", "md", ARCHITECTURE, 2),
                checkpoint(run, CONTRACT_PATH, "md", CONTRACT, 3),
                checkpoint(run, PACKAGE_PATH, "json", PACKAGE, 4),
                checkpoint(run, HTML_PATH, "html", HTML, 4),
                checkpoint(run, "frontend/src/api.ts", "ts", api, 4),
                app,
                checkpoint(run, "frontend/src/main.tsx", "tsx", MAIN, 4),
                checkpoint(run, "frontend/src/styles.css", "css", "body { margin: 0; }", 4)));

        assertEquals(java.util.Optional.of(TaskStage.FRONTEND),
                service.invalidCompletedStage(run.getId(), List.of(frontendTask)));

        var diagnostic = ArgumentCaptor.forClass(WorkflowArtifactCheckpoint.FailureDiagnostic.class);
        verify(checkpoints).recordFailure(eq(run.getId()), eq(TaskStage.FRONTEND), diagnostic.capture());
        assertEquals("frontend/src/App.tsx", diagnostic.getValue().artifactPath());
        assertEquals("CHECKPOINT_REVALIDATION", diagnostic.getValue().category());
        assertNull(diagnostic.getValue().modelName());
        assertNull(diagnostic.getValue().generationDurationMs());
    }

    private void stubFrontendFiles(String css) {
        when(ai.generateArtifact(anyString(), anyMap(), eq(PACKAGE_PATH))).thenReturn(generated(PACKAGE));
        when(ai.generateArtifact(anyString(), isNull(), eq(HTML_PATH))).thenReturn(generated(HTML));
        when(ai.generateArtifact(anyString(), isNull(), eq("frontend/src/App.tsx"))).thenReturn(generated(APP));
        when(ai.generateArtifact(anyString(), isNull(), eq("frontend/src/main.tsx"))).thenReturn(generated(MAIN));
        when(ai.generateArtifact(anyString(), isNull(), eq("frontend/src/styles.css"))).thenReturn(generated(css));
    }

    private AiService.ArtifactResult generated(String content) {
        return new AiService.ArtifactResult(content, "llama3.2", 120, 35, "stop", 100L);
    }

    private GeneratedFile checkpoint(WorkflowRun run, String path, String language, String content, int minute) {
        var file = new GeneratedFile(run.getProject(), path, language, content, 1);
        file.setWorkflowRun(run);
        file.setUpdatedAt(LocalDateTime.of(2026, 1, 1, 0, minute));
        return file;
    }

}
