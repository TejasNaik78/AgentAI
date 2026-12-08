package com.solaraith.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.file.Files;
import java.nio.file.Path;
import javax.tools.ToolProvider;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class ApplicationContractFormatTest {
    private static final String LIBRARY = """
            {"frontendOrigin":"http://localhost:5173","routes":[
              {"method":"GET","route":"/api/books/{isbn}/","authentication":"none","roles":"",
               "authorization":"Public catalogue","requestFields":"","responseFields":"isbn, title",
               "operationId":"readBook","serviceMethod":"readBook",
               "parameters":[{"name":"isbn","type":"string","location":"path"},
                             {"name":"language","type":"string","location":"query"}],
               "requestBodyType":"none","returnType":"object"}
            ],"tables":[{"table":"books","columns":"isbn text, title text"}]}
            """;
    private static final String SENSOR = """
            {"frontendOrigin":"https://console.example.test","routes":[
              {"method":"POST","route":"/edge/v2/sensors/{id}/readings","authentication":"Bearer",
               "roles":"OPERATOR","authorization":"Operator must own the sensor",
               "requestFields":"temperature number","responseFields":"",
               "operationId":"recordReading","serviceMethod":"storeReading",
               "parameters":[{"name":"id","type":"uuid","location":"path"}],
               "requestBodyType":"object","returnType":"none"}
            ],"tables":[{"table":"readings","columns":"sensor_id uuid, temperature numeric"}]}
            """;

    private final ObjectMapper mapper = new ObjectMapper();
    private final ContractDrivenApiClientGenerator clients = new ContractDrivenApiClientGenerator();

    @Test
    void normalizesSinglePrefixAndPreservesTrailingSlashAndQuerySignature() {
        String contract = render(LIBRARY, "/api");
        assertTrue(contract.contains("| GET | /books/{isbn}/ |"), contract);
        assertTrue(contract.contains("readBook(String isbn, String language);"), contract);
        assertTrue(contract.contains("readBook(isbn: string, options: ApiRequestOptions = {}):"));
        String client = clients.generate(contract);
        clients.validate(client, contract);
        assertTrue(client.contains("url.searchParams.set(name, String(value))"));
        assertTrue(client.contains("}/\u0060"));
        assertFalse(client.contains("/api/api/"));
    }

    @Test
    void rendersNestedBasePathAndTypedSignaturesForAnUnrelatedApplication(@TempDir Path output) throws Exception {
        String contract = render(SENSOR, "/edge/v2");
        assertTrue(contract.contains("| POST | /sensors/{id}/readings |"));
        assertTrue(contract.contains("Operator must own the sensor"));
        String declaration = "void storeReading(java.util.UUID id, java.util.Map<String, Object> body);";
        assertTrue(contract.contains(declaration));
        Path java = Files.writeString(output.resolve("ReadingService.java"), "interface ReadingService {" + declaration + "}");
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, "-d", output.toString(), java.toString()));
        clients.validateArchitectureConsistency("API base path: /edge/v2\nBackend origin: http://localhost:8080", contract);
        String client = clients.generate(contract);
        clients.validate(client, contract);
        assertTrue(client.contains("recordReading(id: string, body: Record<string, unknown>, options: ApiRequestOptions)"));
        assertTrue(client.contains("apiRequest<undefined>"));
    }

    @Test
    void rejectsAmbiguousPrefixesAndCollapsesNormalizedRouteCollisions() throws Exception {
        assertTrue(failure(LIBRARY.replace("/api/books", "/api/api/books"), "/api").contains("ambiguous base path"));
        assertTrue(failure(LIBRARY.replace("/api/books/{isbn}/", "/api"), "/api").contains("ambiguous base path"));
        var data = (com.fasterxml.jackson.databind.node.ObjectNode) mapper.readTree(LIBRARY);
        var routes = (com.fasterxml.jackson.databind.node.ArrayNode) data.path("routes");
        var other = (com.fasterxml.jackson.databind.node.ObjectNode) routes.get(0).deepCopy();
        other.put("route", "/books/{isbn}/");
        other.put("operationId", "lookupBook");
        other.put("serviceMethod", "lookupBook");
        routes.add(other);
        String rendered = render(data.toString(), "/api");
        assertEquals(2, rendered.split("\\| GET \\| /books/\\{isbn\\}/ \\|", -1).length - 1);
        assertFalse(rendered.contains("lookupBook"));
    }

    @Test
    void rejectsInvalidPathsAndRepairsMismatchedPathParameterMetadata() {
        assertTrue(failure(LIBRARY.replace("/api/books", "/api/../books"), "/api").contains("dot segments"));
        String badParameter = LIBRARY.replace("\"name\":\"language\"", "\"name\":\"some-name\"");
        assertTrue(failure(badParameter, "/api").contains("unique Java identifiers"));
        String repaired = render(SENSOR.replace("{id}", "{sensorId}"), "/edge/v2");
        assertTrue(repaired.contains("sensorId: string"));
        assertFalse(repaired.contains("id: uuid"));
        assertTrue(failure(SENSOR.replace("recordReading", "await"), "/edge/v2").contains("invalid operationId"));
    }

    private String render(String json, String basePath) {
        return ApplicationContractFormat.render(mapper, json, basePath, "http://localhost:8080");
    }

    private String failure(String json, String basePath) {
        return assertThrows(IllegalArgumentException.class, () -> render(json, basePath)).getMessage();
    }
}
