package com.solaraith.backend.service;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.util.ArrayList;
import java.util.concurrent.atomic.AtomicLong;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;

class RemoteGenerationConsentTest {
    private static final String ROOT = "app.generation.remote.";

    @Test
    void externalDispatchRequiresConsentWithinTheActiveWorkflowScope() {
        var environment = new MockEnvironment()
                .withProperty("app.generation.remote.enabled", "true")
                .withProperty("app.generation.remote.allowed-workflows", "*");
        var limits = new RemoteGenerationLimits(environment, () -> 0L, ignored -> {});
        var projectId = UUID.randomUUID();
        var workflowId = UUID.randomUUID();

        assertThrows(AiService.GenerationFailure.class, () ->
                limits.withinWorkflow(projectId, workflowId, false, limits::authorize));
        assertDoesNotThrow(() ->
                limits.withinWorkflow(projectId, workflowId, true, limits::authorize));
    }

    @Test
    void freeTierBudgetRequiresZeroCostCapAndTokenRates() throws Exception {
        var environment = freeTierEnvironment()
                .withProperty(ROOT + "max-estimated-cost-usd", "0")
                .withProperty(ROOT + "input-usd-per-million-tokens", "0")
                .withProperty(ROOT + "output-usd-per-million-tokens", "0");
        var limits = new RemoteGenerationLimits(environment, () -> 0L, ignored -> {});
        var request = request();

        assertDoesNotThrow(() -> limits.withinWorkflow(UUID.randomUUID(), UUID.randomUUID(), true,
                () -> reserve(limits, request)));

        var missingCap = new RemoteGenerationLimits(freeTierEnvironment(), () -> 0L, ignored -> {});
        var failure = assertThrows(AiService.GenerationFailure.class, () ->
                missingCap.withinWorkflow(UUID.randomUUID(), UUID.randomUUID(), true,
                        () -> reserve(missingCap, request)));
        assertTrue(failure.getMessage().contains("max-estimated-cost-usd"));

        var paidValues = new RemoteGenerationLimits(freeTierEnvironment()
                .withProperty(ROOT + "max-estimated-cost-usd", "0.01")
                .withProperty(ROOT + "input-usd-per-million-tokens", "0")
                .withProperty(ROOT + "output-usd-per-million-tokens", "0"), () -> 0L, ignored -> {});
        var invalid = assertThrows(AiService.GenerationFailure.class, () ->
                paidValues.withinWorkflow(UUID.randomUUID(), UUID.randomUUID(), true,
                        () -> reserve(paidValues, request)));
        assertTrue(invalid.getMessage().contains("requires a zero expenditure limit"));
    }

    @Test
    void finiteCompleteWorkflowBudgetAllowsOneHundredMaximumSizedRequests() throws Exception {
        var environment = freeTierEnvironment()
                .withProperty(ROOT + "max-requests", "100")
                .withProperty(ROOT + "max-tokens", "1843200")
                .withProperty(ROOT + "max-estimated-cost-usd", "0")
                .withProperty(ROOT + "input-usd-per-million-tokens", "0")
                .withProperty(ROOT + "output-usd-per-million-tokens", "0");
        var limits = new RemoteGenerationLimits(environment, () -> 0L, ignored -> {});
        var maximumRequest = new GenerationProvider.Request(GenerationCapability.BACKEND, "backend/source.java",
                "short prompt", null, new AiService.Inference("gemini-3.5-flash-lite", 12288, 6144,
                        null, Duration.ofSeconds(5), "openai-compatible"));
        var projectId = UUID.randomUUID();
        var workflowId = UUID.randomUUID();

        assertDoesNotThrow(() -> limits.withinWorkflow(projectId, workflowId, true, () -> {
            for (int i = 0; i < 100; i++) reserve(limits, maximumRequest);
        }));
        var failure = assertThrows(AiService.GenerationFailure.class, () ->
                limits.withinWorkflow(projectId, workflowId, true, () -> reserve(limits, maximumRequest)));
        assertTrue(failure.getMessage().contains("configured backend session request cap is exhausted"));
    }

    @Test
    void acceptsGeminiModelsMaximumOutputTokenLimitWhenSessionBudgetAllowsIt() throws Exception {
        var environment = freeTierEnvironment()
                .withProperty(ROOT + "max-tokens", "1843200")
                .withProperty(ROOT + "max-estimated-cost-usd", "0")
                .withProperty(ROOT + "input-usd-per-million-tokens", "0")
                .withProperty(ROOT + "output-usd-per-million-tokens", "0");
        var limits = new RemoteGenerationLimits(environment, () -> 0L, ignored -> {});
        var maximumOutputRequest = new GenerationProvider.Request(GenerationCapability.FRONTEND,
                "frontend/src/App.tsx", "short prompt",
                null, new AiService.Inference("gemini-3.5-flash-lite", 8192, 65536,
                        null, Duration.ofSeconds(5), "openai-compatible"));

        assertDoesNotThrow(() -> limits.withinWorkflow(UUID.randomUUID(), UUID.randomUUID(), true,
                () -> reserve(limits, maximumOutputRequest)));
    }

    @Test
    void reportsWhenTheReservedTokenBudgetIsTheLimitThatWasReached() {
        var environment = freeTierEnvironment()
                .withProperty(ROOT + "max-tokens", "100")
                .withProperty(ROOT + "max-estimated-cost-usd", "0")
                .withProperty(ROOT + "input-usd-per-million-tokens", "0")
                .withProperty(ROOT + "output-usd-per-million-tokens", "0");
        var limits = new RemoteGenerationLimits(environment, () -> 0L, ignored -> {});
        var failure = assertThrows(AiService.GenerationFailure.class, () ->
                limits.withinWorkflow(UUID.randomUUID(), UUID.randomUUID(), true,
                        () -> reserve(limits, request())));
        assertTrue(failure.getMessage().contains("reserved-token budget exhausted"));
    }

    @Test
    void appliesExponentialCooldownToRepeatedGeminiServiceUnavailableResponses() {
        var clock = new AtomicLong();
        var sleeps = new ArrayList<Long>();
        var environment = freeTierEnvironment()
                .withProperty(ROOT + "max-estimated-cost-usd", "0")
                .withProperty(ROOT + "input-usd-per-million-tokens", "0")
                .withProperty(ROOT + "output-usd-per-million-tokens", "0");
        var limits = new RemoteGenerationLimits(environment, clock::get, nanos -> {
            sleeps.add(nanos);
            clock.addAndGet(nanos);
        });
        var request = request();

        limits.withinWorkflow(UUID.randomUUID(), UUID.randomUUID(), true, () -> {
            reserve(limits, request);
            limits.deferAfterServiceUnavailable();
            reserve(limits, request);
            limits.deferAfterServiceUnavailable();
            reserve(limits, request);
        });

        assertTrue(sleeps.get(0) == Duration.ofSeconds(10).toNanos());
        assertTrue(sleeps.get(1) == Duration.ofSeconds(20).toNanos());
    }

    @Test
    void successfulGeminiResponseResetsUnavailableBackoff() {
        var clock = new AtomicLong();
        var sleeps = new ArrayList<Long>();
        var environment = freeTierEnvironment()
                .withProperty(ROOT + "max-estimated-cost-usd", "0")
                .withProperty(ROOT + "input-usd-per-million-tokens", "0")
                .withProperty(ROOT + "output-usd-per-million-tokens", "0");
        var limits = new RemoteGenerationLimits(environment, clock::get, nanos -> {
            sleeps.add(nanos);
            clock.addAndGet(nanos);
        });
        var request = request();

        limits.withinWorkflow(UUID.randomUUID(), UUID.randomUUID(), true, () -> {
            reserve(limits, request);
            limits.deferAfterServiceUnavailable();
            reserve(limits, request);
            limits.successfulResponse();
            limits.deferAfterServiceUnavailable();
            reserve(limits, request);
        });

        assertTrue(sleeps.get(0) == Duration.ofSeconds(10).toNanos());
        assertTrue(sleeps.get(1) == Duration.ofSeconds(10).toNanos());
    }

    private MockEnvironment freeTierEnvironment() {
        return new MockEnvironment()
                .withProperty(ROOT + "enabled", "true")
                .withProperty(ROOT + "allowed-workflows", "*")
                .withProperty(ROOT + "gemini-free-tier", "true")
                .withProperty("SOLARAITH_GEMINI_FREE_PROJECT_CONFIRMED", "true")
                .withProperty(ROOT + "gemini-daily-limit", "500")
                .withProperty(ROOT + "gemini-daily-remaining", "500")
                .withProperty(ROOT + "max-requests", "100")
                .withProperty(ROOT + "max-tokens", "1843200");
    }

    private GenerationProvider.Request request() {
        var inference = new AiService.Inference("gemini-3.5-flash-lite", 100, 20, null,
                Duration.ofSeconds(5), "openai-compatible");
        return new GenerationProvider.Request(GenerationCapability.REQUIREMENTS, "agent-report",
                "short prompt", null, inference);
    }

    private void reserve(RemoteGenerationLimits limits, GenerationProvider.Request request) {
        try {
            limits.reserve(request);
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Unexpected test interruption", exception);
        }
    }
}
