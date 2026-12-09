package com.solaraith.backend.service;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import java.util.function.LongSupplier;

import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

@Component
class RemoteGenerationLimits {
    private static final String ROOT = "app.generation.remote.";
    private static final int MAX_TRACKED_WORKFLOWS = 1024;
    private static final BigDecimal MILLION = BigDecimal.valueOf(1_000_000);
    // Contract units create child virtual threads. They inherit the same execution and budget.
    private final InheritableThreadLocal<Execution> current = new InheritableThreadLocal<>();
    private final Map<Scope, Usage> reservations = new HashMap<>();
    // Gemini 3.5 Flash-Lite is limited to 15 RPM on this project; pace at most 15 requests/minute.
    private static final long MIN_GEMINI_PACING_NANOS = TimeUnit.SECONDS.toNanos(4);
    private static final long BASE_UNAVAILABLE_BACKOFF_NANOS = TimeUnit.SECONDS.toNanos(10);
    private static final long MAX_UNAVAILABLE_BACKOFF_NANOS = TimeUnit.MINUTES.toNanos(2);
    private final Environment environment;
    private final LongSupplier nowNanos;
    private final Sleeper sleeper;

    @FunctionalInterface
    interface Sleeper {
        void sleep(long nanos) throws InterruptedException;
    }
    private int geminiRequests;
    private long lastGeminiDispatch;
    private boolean geminiStopped;

    @org.springframework.beans.factory.annotation.Autowired
    RemoteGenerationLimits(Environment environment) {
        this(environment, System::nanoTime, TimeUnit.NANOSECONDS::sleep);
    }

    RemoteGenerationLimits(Environment environment, LongSupplier nowNanos, Sleeper sleeper) {
        this.environment = environment;
        this.nowNanos = nowNanos;
        this.sleeper = sleeper;
    }

    void withinWorkflow(UUID projectId, UUID workflowId, boolean externalAiConsent, Runnable work) {
        var previous = current.get();
        var execution = new Execution(new Scope(projectId, workflowId), externalAiConsent);
        current.set(execution);
        try {
            work.run();
        } finally {
            execution.active = false;
            if (previous == null) current.remove();
            else current.set(previous);
        }
    }

    void authorize() {
        if (!environment.getProperty(ROOT + "enabled", Boolean.class, false)) {
            throw rejection("DISABLED", "Remote generation is disabled.");
        }
        Execution execution = current.get();
        String allowed = environment.getProperty(ROOT + "allowed-workflows", "");
        if (execution == null || !execution.active || !execution.externalAiConsent
                || java.util.Arrays.stream(allowed.split(",")).map(String::strip)
                .noneMatch(scope -> scope.equals("*") || scope.equals(execution.scope.permission()))) {
            throw rejection("CONSENT_REQUIRED", "External generation requires explicit approval for this project and workflow.");
        }
    }

    boolean geminiFreeTier() {
        return environment.getProperty(ROOT + "gemini-free-tier", Boolean.class, false);
    }

    synchronized void reserve(GenerationProvider.Request request) throws InterruptedException {
        authorize();
        int context = request.inference().context();
        int output = request.inference().maxOutput();
        Scope scope = current.get().scope;
        int maxRequests = positiveInt("max-requests");
        long maxTokens = positiveInt("max-tokens");
        long reservedTokens = (long) context + output;
        boolean free = geminiFreeTier();
        if (free) {
            if (!environment.getProperty("SOLARAITH_GEMINI_FREE_PROJECT_CONFIRMED", Boolean.class, false)) {
                throw rejection("CONFIGURATION", "Confirm the Gemini project has billing disabled before dispatch.");
            }
            int daily = positiveInt("gemini-daily-limit");
            int remaining = positiveInt("gemini-daily-remaining");
            if (remaining > daily) throw rejection("CONFIGURATION", "Gemini remaining quota exceeds the confirmed daily limit.");
            if (context > 16_000 || output > 65_536) {
                throw rejection("CONFIGURATION", "Gemini free-tier per-request token limit exceeded.");
            }
            int configuredRequestCap = maxRequests;
            maxRequests = Math.min(configuredRequestCap, remaining);
            if (geminiStopped) {
                throw rejection("QUOTA_OR_BILLING", "Gemini stopped the session after a quota or billing response.");
            }
            if (geminiRequests >= maxRequests) {
                String limit = remaining <= configuredRequestCap
                        ? "confirmed daily request allowance" : "configured backend session request cap";
                throw rejection("BUDGET", "The " + limit + " is exhausted.");
            }
        }
        BigDecimal maxCost = decimal("max-estimated-cost-usd", !free);
        BigDecimal inputRate = decimal("input-usd-per-million-tokens", false);
        BigDecimal outputRate = decimal("output-usd-per-million-tokens", false);
        if (free && (maxCost.signum() != 0 || inputRate.signum() != 0 || outputRate.signum() != 0)) {
            throw rejection("CONFIGURATION", "The Gemini free-tier profile requires a zero expenditure limit and zero rates.");
        }
        BigDecimal cost = inputRate.multiply(BigDecimal.valueOf(context))
                .add(outputRate.multiply(BigDecimal.valueOf(output))).divide(MILLION);

        Usage usage = reservations.get(scope);
        if (usage == null && reservations.size() >= MAX_TRACKED_WORKFLOWS) {
            throw rejection("BUDGET", "Remote workflow budget tracker is at capacity.");
        }
        if (usage == null) usage = new Usage(0, 0, BigDecimal.ZERO, null, 0, 0, 0);
        BigDecimal totalCost = usage.cost().add(cost);
        if (usage.requests() >= maxRequests) {
            throw rejection("BUDGET", "Remote workflow request-count budget exhausted.");
        }
        if (reservedTokens > maxTokens - usage.tokens()) {
            throw rejection("BUDGET", "Remote workflow reserved-token budget exhausted.");
        }
        if (totalCost.compareTo(maxCost) > 0) {
            throw rejection("BUDGET", "Remote workflow estimated-cost budget exhausted.");
        }
        long now = nowNanos.getAsLong();
        long wait = usage.unavailableSince() == null ? 0
                : usage.unavailableBackoffNanos() - (now - usage.unavailableSince());
        if (free && geminiRequests > 0) {
            wait = Math.max(wait, pacingNanos() - (now - lastGeminiDispatch));
        }
        if (wait > 0) {
            sleeper.sleep(wait);
            authorize();
        }
        if (free) {
            ++geminiRequests;
            lastGeminiDispatch = nowNanos.getAsLong();
        }
        reservations.put(scope, new Usage(usage.requests() + 1, usage.tokens() + reservedTokens, totalCost, null,
                usage.appRequests(), usage.styleRequests(), usage.serviceUnavailableAttempts()));
    }

    synchronized void deferAfterServiceUnavailable() {
        Scope scope = current.get().scope;
        var usage = reservations.get(scope);
        int attempts = Math.min(usage.serviceUnavailableAttempts() + 1, 5);
        long backoff = Math.min(BASE_UNAVAILABLE_BACKOFF_NANOS << (attempts - 1), MAX_UNAVAILABLE_BACKOFF_NANOS);
        reservations.put(scope, new Usage(usage.requests(), usage.tokens(), usage.cost(), nowNanos.getAsLong(),
                usage.appRequests(), usage.styleRequests(), attempts, backoff));
    }

    synchronized void successfulResponse() {
        Scope scope = current.get().scope;
        var usage = reservations.get(scope);
        if (usage != null && usage.serviceUnavailableAttempts() > 0) {
            reservations.put(scope, new Usage(usage.requests(), usage.tokens(), usage.cost(), null,
                    usage.appRequests(), usage.styleRequests(), 0));
        }
    }

    private long pacingNanos() {
        int configuredSeconds = environment.getProperty(ROOT + "request-delay-seconds", Integer.class, 10);
        return Math.max(MIN_GEMINI_PACING_NANOS, TimeUnit.SECONDS.toNanos(configuredSeconds));
    }

    synchronized int geminiRequestCount() {
        return geminiRequests;
    }

    synchronized void block() {
        Scope scope = current.get().scope;
        if (geminiFreeTier()) geminiStopped = true;
        if (reservations.containsKey(scope)) {
            reservations.put(scope, new Usage(Integer.MAX_VALUE, Long.MAX_VALUE, BigDecimal.ZERO, null, 0, 0, 0));
        }
    }

    private int positiveInt(String key) {
        try {
            int value = Integer.parseInt(environment.getProperty(ROOT + key, ""));
            if (value > 0) return value;
        } catch (NumberFormatException ignored) {
            // Configuration values are deliberately omitted from diagnostics.
        }
        throw rejection("CONFIGURATION", "A positive remote " + key + " is required.");
    }

    private BigDecimal decimal(String key, boolean positive) {
        try {
            BigDecimal value = new BigDecimal(environment.getProperty(ROOT + key, ""));
            if (value.signum() > 0 || (!positive && value.signum() == 0)) return value;
        } catch (NumberFormatException ignored) {
            // Rates must be configured from the approved provider's actual pricing.
        }
        throw rejection("CONFIGURATION", "A valid remote " + key + " is required.");
    }

    static AiService.GenerationFailure rejection(String category, String reason) {
        return new AiService.GenerationFailure(OpenAiCompatibleGenerationProvider.ID, category, reason);
    }

    private record Scope(UUID project, UUID workflow) {
        String permission() { return project + "/" + workflow; }
    }

    private static final class Execution {
        private final Scope scope;
        private final boolean externalAiConsent;
        private volatile boolean active = true;

        private Execution(Scope scope, boolean externalAiConsent) {
            this.scope = scope;
            this.externalAiConsent = externalAiConsent;
        }
    }

    private record Usage(int requests, long tokens, BigDecimal cost, Long unavailableSince, int appRequests,
                         int styleRequests, int serviceUnavailableAttempts, long unavailableBackoffNanos) {
        private Usage(int requests, long tokens, BigDecimal cost, Long unavailableSince, int appRequests,
                int styleRequests, int serviceUnavailableAttempts) {
            this(requests, tokens, cost, unavailableSince, appRequests, styleRequests,
                    serviceUnavailableAttempts, 0);
        }
    }
}
