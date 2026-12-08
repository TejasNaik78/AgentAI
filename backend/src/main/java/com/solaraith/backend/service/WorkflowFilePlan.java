package com.solaraith.backend.service;

import java.util.List;

import com.solaraith.backend.entity.TaskStage;

final class WorkflowFilePlan {
    private static final String JAVA = "backend/src/main/java/generated/app/";
    private static final String RESOURCES = "backend/src/main/resources/";

    record PlannedFile(String path, String instruction) {}

    private WorkflowFilePlan() {}

    static List<PlannedFile> files(TaskStage stage) {
        return switch (stage) {
            case REQUIREMENT -> List.of(new PlannedFile("docs/requirements.md", ""));
            case ARCHITECTURE -> List.of(new PlannedFile("docs/architecture.md", ""),
                    new PlannedFile(ApplicationContractFormat.PATH, ApplicationContractFormat.INSTRUCTION));
            case FRONTEND -> List.of(
                    new PlannedFile("frontend/package.json", "Return valid JSON only. Declare React and React DOM runtime dependencies and Vite as a development dependency. "
                            + "Set private=true, type=module, dev script `vite`, build script `vite build`. Add no unplanned dependencies."),
                    new PlannedFile("frontend/index.html", "Return one valid HTML5 document only. Include exactly one `<div id=\"root\"></div>` "
                            + "and one module script pointing to `/src/main.tsx`. Do not include application UI or inline source code."),
                    new PlannedFile("frontend/src/api.ts", "This artifact is generated deterministically by the server from the application contract. "
                            + "The generated client uses native browser fetch, contract-defined routes and authentication, handles HTTP and empty responses, "
                            + "and exports the contract operation IDs. Do not generate project-specific endpoints or credentials."),
                    new PlannedFile("frontend/src/App.tsx", "Return TypeScript React source only. Implement the actual project-specific pages, forms, and workflows "
                            + "from the requirements and application contract. Use functional components and React hooks as needed. Import only React and "
                            + "declared functions from `./api`; do not import other local files or packages. Use API functions by their exported names. "
                            + "Use their actual signatures from the supplied api.ts; invoke requests inside handlers rather than passing API functions "
                            + "directly as React event callbacks. "
                            + "Export `function App()` as the default component. Do not emit placeholders, TODOs, HTML documents, or prose."),
                    new PlannedFile("frontend/src/main.tsx", "Return a short, complete TypeScript React entry point only, never HTML. Import React, "
                            + "`createRoot` from `react-dom/client`, the default App from `./App`, and `./styles.css`. Find `#root`, fail clearly if absent, "
                            + "and mount `<App />` with `createRoot`. Use no other imports."),
                    new PlannedFile("frontend/src/styles.css", "Return raw CSS only. Style the selectors used by App responsively. Do not include `<style>` tags, "
                            + "HTML, Markdown fences, external imports, or prose.")
            );
            case BACKEND -> List.of(
                    new PlannedFile("backend/pom.xml", "Write one Maven XML document. Use the org.springframework.boot spring-boot-starter-parent "
                            + "at version 3.4.3, set java.version to 21, and add spring-boot-maven-plugin. Declare Spring Boot "
                            + "web, security, validation, jdbc, and test starters, org.postgresql:postgresql, "
                            + "org.flywaydb:flyway-core and org.flywaydb:flyway-database-postgresql. "
                            + "Use parent-managed dependency versions."),
                    new PlannedFile(JAVA + "Application.java", "Emit Java source starting with package generated.app; containing public class Application, @SpringBootApplication, and a public static void main method."),
                    new PlannedFile(RESOURCES + "application.yml", "Configure Spring Boot, Flyway, PostgreSQL via environment variables, "
                            + "and server port using the application contract. Set the server context path to the contract's API base path "
                            + "(default `/api`). Never use real credentials."),
                    new PlannedFile(JAVA + "SecurityConfig.java", "Implement authentication and role enforcement using Spring Security. "
                            + "Use BCrypt for password verification and implement the origin and authentication scheme in the contract."),
                    new PlannedFile(JAVA + "ApplicationService.java", "Implement the project domain operations using JdbcClient or JdbcTemplate, "
                            + "parameterized queries, and the contract's tables and fields. Expose concrete signatures the controller can invoke."),
                    new PlannedFile(JAVA + "ApiController.java", "Implement the contract's REST endpoints, server-side validation and "
                            + "ownership checks. Integrate with the provided service and security configuration.")
            );
            case DATABASE -> List.of(new PlannedFile(RESOURCES + "db/migration/V1__initial.sql",
                    "Generate the PostgreSQL Flyway migration. Use the exact tables and columns queried by the supplied Java files, with keys and constraints."),
                    new PlannedFile("docs/database.md", "Describe the persisted schema and development configuration from the actual migration."));
            case TESTING -> List.of(new PlannedFile("backend/src/test/java/generated/app/ApiControllerTest.java",
                    "Write executable JUnit tests against the actual controller and Spring Boot dependencies. "
                    + "Use mocks where necessary and cover project-specific validation and roles."),
                    new PlannedFile("docs/acceptance-tests.md", "Write acceptance and frontend manual test cases for the actual application."));
            case CODE_REVIEW -> List.of(new PlannedFile("docs/code-review.md",
                    "Review the supplied source excerpts and contract for concrete defects. Cite paths and evidence. "
                    + "Distinguish inspected excerpts from files needing further review. Never say that code has been run."));
            case DEVOPS -> List.of(new PlannedFile("README.md", "Provide local build, database and startup instructions matching supplied files, "
                    + "including the exact commands, environment variables and verification gaps."),
                    new PlannedFile("compose.yaml", "Provide a valid Compose file for local PostgreSQL with configurable credentials. "
                            + "Match the supplied README and JDBC configuration. Never include real credentials."));
        };
    }

    static List<String> dependencies(String path) {
        return switch (path) {
            case "docs/requirements.md", "frontend/package.json", "frontend/index.html",
                    "backend/pom.xml", "backend/src/main/java/generated/app/Application.java" -> List.of();
            case "docs/architecture.md" -> List.of("docs/requirements.md");
            case "docs/application-contract.md" ->
                    List.of("docs/requirements.md", "docs/architecture.md");
            default -> List.of("docs/requirements.md", "docs/architecture.md", "docs/application-contract.md");
        };
    }
}
