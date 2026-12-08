package com.solaraith.backend.service;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class ContractDrivenApiClientGeneratorTest {
    private final ContractDrivenApiClientGenerator generator = new ContractDrivenApiClientGenerator();

    private static final String EVENTS_CONTRACT = """
            API base path: /v1/events
            ## Frontend and Backend Origins
            | Frontend | https://ui.events.example.test |
            | Backend | https://events.example.test |
            ## HTTP Methods and Routes
            ### Backend
            | HTTP Method | Route | Authentication | Roles |
            |---|---|---|---|
            | GET | /events | Bearer JWT | MEMBER |
            | GET | /events/{eventId} | Bearer JWT | MEMBER |
            | POST | /attendees | Bearer JWT | MEMBER |
            ### Frontend
            | HTTP Method | Route | Operation ID | Roles |
            |---|---|---|---|
            | GET | /events | getEvents | MEMBER |
            | GET | /events/{eventId} | getEvent | MEMBER |
            | POST | /attendees | registerAttendee | MEMBER |
            ## PostgreSQL Database Schema
            | Table | Columns |
            |---|---|
            | events | id, name |
            ## Java Service Signatures
            ### Frontend
            getEvents()
            getEvent(String eventId)
            registerAttendee(AttendeeRequest request)
            ### Backend
            findEvents()
            findEvent(String eventId)
            registerAttendee(AttendeeRequest request)
            """;

    private static final String INVENTORY_CONTRACT = """
            API base path: /service
            ## Frontend and Backend Origins
            | Frontend | https://inventory-ui.example.test |
            | Backend | https://inventory.example.test |
            ## HTTP Methods and Routes
            ### Backend
            | HTTP Method | Route | Authentication | Roles |
            |---|---|---|---|
            | GET | /widgets/{widgetId} | none |  |
            | DELETE | /widgets/{widgetId} | Session cookie | USER |
            ### Frontend
            | HTTP Method | Route | Operation ID | Roles |
            |---|---|---|---|
            | GET | /widgets/{widgetId} | getWidget |  |
            | DELETE | /widgets/{widgetId} | deleteWidget | USER |
            ## PostgreSQL Database Schema
            | Table | Columns |
            |---|---|
            | widgets | id, name |
            ## Java Service Signatures
            ### Frontend
            getWidget(String widgetId)
            deleteWidget(String widgetId)
            ### Backend
            findWidget(String widgetId)
            removeWidget(String widgetId)
            """;

    @Test
    void generatesDifferentClientsFromIndependentApplicationContracts() {
        String events = generator.generate(EVENTS_CONTRACT);
        assertTrue(events.contains("API_BASE_URL = \"https://events.example.test/v1/events\""));
        assertTrue(events.contains("export async function getEvent(eventId: string | number"));
        assertTrue(events.contains("encodeURIComponent(String(eventId))"));
        assertTrue(events.contains("export async function registerAttendee(body: unknown"));
        assertTrue(events.contains("Authorization\", `Bearer ${options.token}`"));
        assertTrue(!events.contains("import "));

        String inventory = generator.generate(INVENTORY_CONTRACT);
        assertTrue(inventory.contains("API_BASE_URL = \"https://inventory.example.test/service\""));
        assertTrue(inventory.contains("export async function getWidget(widgetId: string | number"));
        assertTrue(inventory.contains("credentials ?? \"include\""));
        assertTrue(inventory.contains("export async function deleteWidget(widgetId: string | number"));
    }

    @Test
    void acceptsEquivalentHttpFailureAndJsonParsingImplementations() {
        String client = generator.generate(EVENTS_CONTRACT)
                .replace("if (!response.ok)", "if (response.ok === false)");
        generator.validate(client, EVENTS_CONTRACT);
        generator.validate(client.replace("https://events.example.test/v1/events",
                "https://events.example.test:443/v1/events"), EVENTS_CONTRACT);
    }

    @Test
    void reportsIndividualViolationsWithoutBundlingUnrelatedApiRequirements() {
        String client = generator.generate(EVENTS_CONTRACT);
        assertFailure(client.replace("await fetch(", "await request("), EVENTS_CONTRACT,
                "native browser fetch");
        assertFailure(client.replace("if (!response.ok)", "if (response.status < 400)"), EVENTS_CONTRACT,
                "non-successful HTTP responses");
        assertFailure(client.replace("return JSON.parse(text) as T;", "return text as T;"), EVENTS_CONTRACT,
                "parse successful JSON responses");
        assertFailure(client.replace("if (response.status === 204) return undefined;\n", "")
                        .replace("if (!text.trim()) return undefined;\n", ""),
                EVENTS_CONTRACT, "HTTP 204 or empty response bodies");
        assertFailure(client.replace("https://events.example.test/v1/events",
                        "https://events.example.test"),
                EVENTS_CONTRACT, "API_BASE_URL does not match");
        assertFailure(client.replace("route.replace(/^\\/+/, \"\")", "route")
                        .replace("new URL(API_BASE_URL)", "API_BASE_URL"),
                EVENTS_CONTRACT, "normalize leading slashes");
        assertFailure(client.replace("if (basePath && (normalizedRoute === basePath || normalizedRoute.startsWith(`${basePath}/`))) {\n"
                        + "    throw new Error(`API route must not repeat the base path: ${basePath}`);\n"
                        + "  }\n", ""),
                EVENTS_CONTRACT, "prevent repeating the API base path");
        assertFailure(client.replace("export async function getEvents(", "async function getEvents("),
                EVENTS_CONTRACT, "must export contract operation getEvents");
    }

    @Test
    void validatesCookieAuthenticationAndRequiresCallerManagedCustomHeaders() {
        String cookieClient = generator.generate(INVENTORY_CONTRACT);
        assertDoesNotThrow(() -> generator.validate(cookieClient, INVENTORY_CONTRACT));

        String basicContract = INVENTORY_CONTRACT.replace("Session cookie", "Basic authentication");
        String basicClient = generator.generate(basicContract);
        assertTrue(basicClient.contains("Authorization\", `Basic ${btoa(binary)}`"));
        assertDoesNotThrow(() -> generator.validate(basicClient, basicContract));

        String customContract = INVENTORY_CONTRACT.replace("Session cookie", "Username/password (custom)");
        String customClient = generator.generate(customContract);
        assertDoesNotThrow(() -> generator.validate(customClient, customContract));
        assertFailure(customClient.replace("headers?: HeadersInit;", "headers: never;")
                        .replace("new Headers(options.headers)", "new Headers()"),
                customContract, "caller-managed headers");
    }

    @Test
    void rejectsRoutesThatRepeatTheBasePathOrDoNotMatchBackendOperations() {
        String duplicatePrefix = EVENTS_CONTRACT.replace("| GET | /events | getEvents |",
                "| GET | /v1/events | getEvents |");
        assertThrows(IllegalArgumentException.class, () -> generator.generate(duplicatePrefix));

        String missingBackendRoute = EVENTS_CONTRACT.replace(
                "| GET | /events/{eventId} | Bearer JWT | MEMBER |", "");
        var exception = assertThrows(IllegalArgumentException.class, () -> generator.generate(missingBackendRoute));
        assertTrue(exception.getMessage().contains(
                "Frontend route GET /events/{eventId} is not present in the backend route table"));
    }

    @Test
    void acceptsBackendOnlyRoutesButRejectsDuplicateFrontendOperationIds() {
        String backendOnly = EVENTS_CONTRACT.replace(
                "| POST | /attendees | Bearer JWT | MEMBER |\n### Frontend",
                "| POST | /attendees | Bearer JWT | MEMBER |\n| GET | /health | none |  |\n### Frontend");
        assertDoesNotThrow(() -> generator.generate(backendOnly));

        String duplicateId = EVENTS_CONTRACT.replace("| GET | /events/{eventId} | getEvent | MEMBER |",
                "| GET | /events/{eventId} | getEvents | MEMBER |")
                .replace("getEvents()", "getEvents(String eventId)");
        assertTrue(assertThrows(IllegalArgumentException.class, () -> generator.generate(duplicateId))
                .getMessage().contains("operation names must be unique"));
    }

    @Test
    void rejectsAmbiguousAuthenticationRatherThanGuessingItsTransport() {
        String legacy = EVENTS_CONTRACT.replace("Bearer JWT", "Username/Password");
        var exception = assertThrows(IllegalArgumentException.class, () -> generator.generate(legacy));
        assertTrue(exception.getMessage().contains("ambiguous authentication scheme"));
    }

    @Test
    void requiresAnExplicitBackendAuthenticationScheme() {
        String unspecified = EVENTS_CONTRACT.replace(" | Bearer JWT | MEMBER |", " |  | MEMBER |");
        var exception = assertThrows(IllegalArgumentException.class, () -> generator.generate(unspecified));
        assertTrue(exception.getMessage().contains("must state an authentication scheme"));
    }

    @Test
    void rejectsInconsistentPathParametersRolesAndMissingSignatures() {
        String mismatchedPath = EVENTS_CONTRACT.replace("/events/{eventId} | getEvent",
                "/events/{id} | getEvent");
        assertTrue(assertThrows(IllegalArgumentException.class, () -> generator.generate(mismatchedPath))
                .getMessage().contains("path parameters differ"));

        String mismatchedRoles = EVENTS_CONTRACT.replace("| GET | /events | getEvents | MEMBER |",
                "| GET | /events | getEvents | ADMIN |");
        assertTrue(assertThrows(IllegalArgumentException.class, () -> generator.generate(mismatchedRoles))
                .getMessage().contains("Roles differ"));

        String missingParameter = EVENTS_CONTRACT.replace("getEvent(String eventId)", "getEvent(String id)");
        assertTrue(assertThrows(IllegalArgumentException.class, () -> generator.generate(missingParameter))
                .getMessage().contains("Path parameter eventId"));
    }

    @Test
    void rejectsFrontendBackendAuthenticationAndMethodDisagreement() {
        String frontendAuth = EVENTS_CONTRACT
                .replace("""
                        ### Frontend
                        | HTTP Method | Route | Operation ID | Roles |
                        |---|---|---|---|
                        """, """
                        ### Frontend
                        | HTTP Method | Route | Operation ID | Authentication | Roles |
                        |---|---|---|---|---|
                        """)
                .replace("| GET | /events | getEvents | MEMBER |",
                        "| GET | /events | getEvents | Basic | MEMBER |");
        assertTrue(assertThrows(IllegalArgumentException.class, () -> generator.generate(frontendAuth))
                .getMessage().contains("Authentication differs"));

        String methodMismatch = EVENTS_CONTRACT.replace(
                "| GET | /events | getEvents | MEMBER |",
                "| POST | /events | getEvents | MEMBER |");
        assertTrue(assertThrows(IllegalArgumentException.class, () -> generator.generate(methodMismatch))
                .getMessage().contains("HTTP methods differ"));
    }

    @Test
    void rejectsMissingRequiredContractSectionsAndOperationIds() {
        String withoutSchema = EVENTS_CONTRACT.replace("""
                ## PostgreSQL Database Schema
                | Table | Columns |
                |---|---|
                | events | id, name |
                """, "");
        assertTrue(assertThrows(IllegalArgumentException.class, () -> generator.generate(withoutSchema))
                .getMessage().contains("PostgreSQL Database Schema"));

        String withoutOperation = EVENTS_CONTRACT.replace("| GET | /events | getEvents | MEMBER |",
                "| GET | /events |  | MEMBER |");
        assertTrue(assertThrows(IllegalArgumentException.class, () -> generator.generate(withoutOperation))
                .getMessage().contains("missing its Operation ID"));
    }

    @Test
    void reportsMissingOriginsAndAllOtherMandatorySectionsTogether() {
        String incomplete = EVENTS_CONTRACT
                .replace("## Frontend and Backend Origins", "## Origins")
                .replace("## HTTP Methods and Routes", "## API")
                .replace("## PostgreSQL Database Schema", "## Database")
                .replace("## Java Service Signatures", "## Services")
                .replace("API base path: /v1/events", "");
        String reason = assertThrows(IllegalArgumentException.class, () -> generator.validateContract(incomplete))
                .getMessage();
        for (String section : ApplicationContractFormat.SECTIONS) {
            assertTrue(reason.contains("missing the required " + section + " section"), reason);
        }
        assertTrue(reason.contains("explicit API base path"), reason);
    }

    private void assertFailure(String client, String contract, String message) {
        var exception = assertThrows(IllegalArgumentException.class,
                () -> generator.validate(client, contract));
        assertTrue(exception.getMessage().contains(message), exception.getMessage());
    }
}
