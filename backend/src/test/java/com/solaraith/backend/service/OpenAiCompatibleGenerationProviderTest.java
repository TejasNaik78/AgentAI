package com.solaraith.backend.service;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.atomic.AtomicInteger;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;

class OpenAiCompatibleGenerationProviderTest {
    private static final String ROOT = "app.generation.remote.";
    private static final String TEST_KEY = "test-only-gemini-key";

    @Test
    void serializesApprovedRequestAndDecodesMockedJsonCompletion() throws Exception {
        var environment = freeTierEnvironment();
        var limits = new RemoteGenerationLimits(environment, () -> 0L, ignored -> {});
        var sent = new AtomicReference<HttpRequest>();
        var provider = new OpenAiCompatibleGenerationProvider(environment, limits, new ObjectMapper(), request -> {
            sent.set(request);
            return httpResponse(200, """
                    {"model":"gemini-3.5-flash-lite","choices":[{"message":{"content":"{\\"ok\\":true}"},"finish_reason":"stop"}],"usage":{"prompt_tokens":10,"completion_tokens":4}}
                    """);
        });
        var request = request(Map.of("type", "object", "properties", Map.of("ok", Map.of("type", "boolean"))));
        var actual = new AtomicReference<GenerationProvider.Response>();

        assertDoesNotThrow(() -> limits.withinWorkflow(UUID.randomUUID(), UUID.randomUUID(), true, () -> {
            try {
                actual.set(provider.generate(request));
            } catch (InterruptedException exception) {
                Thread.currentThread().interrupt();
                throw new IllegalStateException(exception);
            }
        }));

        assertEquals("{\"ok\":true}", actual.get().content());
        assertEquals(10, actual.get().promptTokens());
        assertEquals(4, actual.get().completionTokens());
        assertEquals(200, actual.get().httpStatus());
        assertEquals("Bearer " + TEST_KEY, sent.get().headers().firstValue("Authorization").orElseThrow());
        assertEquals("application/json", sent.get().headers().firstValue("Content-Type").orElseThrow());
        assertNotNull(sent.get().bodyPublisher().orElse(null));
    }

    @Test
    void rejectsMalformedJsonObjectReturnedByMockedProvider() throws Exception {
        var environment = freeTierEnvironment();
        var limits = new RemoteGenerationLimits(environment, () -> 0L, ignored -> {});
        var provider = new OpenAiCompatibleGenerationProvider(environment, limits, new ObjectMapper(), request ->
                httpResponse(200, """
                        {"model":"gemini-3.5-flash-lite","choices":[{"message":{"content":"not json"},"finish_reason":"stop"}]}
                        """));
        var failure = new AtomicReference<AiService.GenerationFailure>();

        assertDoesNotThrow(() -> limits.withinWorkflow(UUID.randomUUID(), UUID.randomUUID(), true, () -> {
            try {
                provider.generate(request(Map.of("type", "object", "properties", Map.of())));
            } catch (AiService.GenerationFailure expected) {
                failure.set(expected);
            } catch (InterruptedException exception) {
                Thread.currentThread().interrupt();
                throw new IllegalStateException(exception);
            }
        }));

        assertNotNull(failure.get());
        assertEquals("SCHEMA", failure.get().category());
    }

    @Test
    void rejectsOversizedSerializedPromptBeforeCallingGeminiTransport() throws Exception {
        var environment = freeTierEnvironment();
        var limits = new RemoteGenerationLimits(environment, () -> 0L, ignored -> {});
        var transport = mock(OpenAiCompatibleGenerationProvider.Transport.class);
        var provider = new OpenAiCompatibleGenerationProvider(environment, limits, new ObjectMapper(), transport);
        var base = request(null);
        var oversized = new GenerationProvider.Request(base.capability(), base.artifactPath(), "Relevant file: ".repeat(4000),
                null, new AiService.Inference(base.inference().model(), 8192, 128, null,
                        Duration.ofSeconds(5), "openai-compatible"));

        var failure = assertThrows(AiService.GenerationFailure.class, () ->
                limits.withinWorkflow(UUID.randomUUID(), UUID.randomUUID(), true, () -> {
                    try {
                        provider.generate(oversized);
                    } catch (InterruptedException exception) {
                        Thread.currentThread().interrupt();
                        throw new IllegalStateException(exception);
                    }
                }));

        assertEquals("CONTEXT", failure.category());
        assertTrue(failure.getMessage().contains("above the configured remote context limit of 8192"));
        verify(transport, never()).send(org.mockito.ArgumentMatchers.any());
    }

    @Test
    void reportsHttpStatusWhenGeminiRejectsARequest() {
        var environment = freeTierEnvironment();
        var limits = new RemoteGenerationLimits(environment, () -> 0L, ignored -> {});
        var provider = new OpenAiCompatibleGenerationProvider(environment, limits, new ObjectMapper(), request ->
                httpResponse(400, "{\"error\":{\"message\":\"invalid request\"}}"));
        var failure = assertThrows(AiService.GenerationFailure.class, () ->
                limits.withinWorkflow(UUID.randomUUID(), UUID.randomUUID(), true, () -> {
                    try {
                        provider.generate(request(null));
                    } catch (InterruptedException exception) {
                        Thread.currentThread().interrupt();
                        throw new IllegalStateException(exception);
                    }
                }));

        assertEquals(400, failure.httpStatus());
        assertEquals("HTTP_400", failure.category());
    }

    @Test
    void reportsWhichConfiguredTokenLimitWasExceededWithoutPoisoningTheSession() {
        var environment = freeTierEnvironment();
        var limits = new RemoteGenerationLimits(environment, () -> 0L, ignored -> {});
        var responseCount = new AtomicInteger();
        var provider = new OpenAiCompatibleGenerationProvider(environment, limits, new ObjectMapper(), request -> {
            if (responseCount.getAndIncrement() == 0) {
                return httpResponse(200, """
                        {"model":"gemini-3.5-flash-lite","choices":[{"message":{"content":"partial"},"finish_reason":"length"}],"usage":{"prompt_tokens":10,"completion_tokens":129}}
                        """);
            }
            return httpResponse(200, """
                    {"model":"gemini-3.5-flash-lite","choices":[{"message":{"content":"complete"},"finish_reason":"stop"}],"usage":{"prompt_tokens":10,"completion_tokens":4}}
                    """);
        });
        var request = request(null);
        var projectId = UUID.randomUUID();
        var workflowId = UUID.randomUUID();

        var failure = assertThrows(AiService.GenerationFailure.class, () ->
                limits.withinWorkflow(projectId, workflowId, true, () -> {
                    try {
                        provider.generate(request);
                    } catch (InterruptedException exception) {
                        Thread.currentThread().interrupt();
                        throw new IllegalStateException(exception);
                    }
                }));

        assertEquals("BUDGET", failure.category());
        assertEquals(200, failure.httpStatus());
        assertTrue(failure.getMessage().contains("output usage 129 tokens above the configured output limit of 128"));
        assertDoesNotThrow(() -> limits.withinWorkflow(projectId, workflowId, true, () -> {
            try {
                assertEquals("complete", provider.generate(request).content());
            } catch (InterruptedException exception) {
                Thread.currentThread().interrupt();
                throw new IllegalStateException(exception);
            }
        }));
    }

    @Test
    void rejectsAResponseThatDoesNotConfirmTheConfiguredModel() {
        var environment = freeTierEnvironment();
        var limits = new RemoteGenerationLimits(environment, () -> 0L, ignored -> {});
        var provider = new OpenAiCompatibleGenerationProvider(environment, limits, new ObjectMapper(), request ->
                httpResponse(200, """
                        {"model":"different-model","choices":[{"message":{"content":"ok"},"finish_reason":"stop"}]}
                        """));
        var failure = assertThrows(AiService.GenerationFailure.class, () ->
                limits.withinWorkflow(UUID.randomUUID(), UUID.randomUUID(), true, () -> {
                    try {
                        provider.generate(request(null));
                    } catch (InterruptedException exception) {
                        Thread.currentThread().interrupt();
                        throw new IllegalStateException(exception);
                    }
                }));

        assertEquals("MODEL_MISMATCH", failure.category());
        assertEquals(200, failure.httpStatus());
    }

    private MockEnvironment freeTierEnvironment() {
        return new MockEnvironment()
                .withProperty("GEMINI_API_KEY", TEST_KEY)
                .withProperty("SOLARAITH_GEMINI_FREE_PROJECT_CONFIRMED", "true")
                .withProperty(ROOT + "enabled", "true")
                .withProperty(ROOT + "allowed-workflows", "*")
                .withProperty(ROOT + "gemini-free-tier", "true")
                .withProperty(ROOT + "endpoint", OpenAiCompatibleGenerationProvider.GEMINI_ENDPOINT)
                .withProperty(ROOT + "model", OpenAiCompatibleGenerationProvider.GEMINI_MODEL)
                .withProperty(ROOT + "output-limit-field", "max_tokens")
                .withProperty(ROOT + "structured-output", "json-object")
                .withProperty(ROOT + "gemini-daily-limit", "500")
                .withProperty(ROOT + "gemini-daily-remaining", "500")
                .withProperty(ROOT + "max-requests", "100")
                .withProperty(ROOT + "max-tokens", "1843200")
                .withProperty(ROOT + "max-estimated-cost-usd", "0")
                .withProperty(ROOT + "input-usd-per-million-tokens", "0")
                .withProperty(ROOT + "output-usd-per-million-tokens", "0");
    }

    private GenerationProvider.Request request(Map<String, Object> schema) {
        var inference = new AiService.Inference(OpenAiCompatibleGenerationProvider.GEMINI_MODEL, 8192, 128,
                null, Duration.ofSeconds(5), OpenAiCompatibleGenerationProvider.ID);
        return new GenerationProvider.Request(GenerationCapability.REQUIREMENTS, "agent-report",
                "Return a short JSON response.", schema, inference);
    }

    private HttpResponse<byte[]> httpResponse(int status, String body) {
        @SuppressWarnings("unchecked")
        HttpResponse<byte[]> response = (HttpResponse<byte[]>) mock(HttpResponse.class);
        when(response.statusCode()).thenReturn(status);
        when(response.body()).thenReturn(body.getBytes(java.nio.charset.StandardCharsets.UTF_8));
        return response;
    }

}
