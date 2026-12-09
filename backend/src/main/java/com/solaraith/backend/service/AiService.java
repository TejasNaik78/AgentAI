package com.solaraith.backend.service;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.FutureTask;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import java.util.concurrent.Callable;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.convert.DurationStyle;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import com.solaraith.backend.entity.AiGenerationEvent;
import com.solaraith.backend.entity.WorkflowTask;
import com.solaraith.backend.repository.AiGenerationEventRepository;

@Service
public class AiService {
    public record Inference(String model, Integer context, Integer maxOutput, Double temperature, Duration timeout,
            String provider) {
        public Inference(String model, Integer context, Integer maxOutput, Double temperature, Duration timeout) {
            this(model, context, maxOutput, temperature, timeout, "ollama");
        }
    }

    public record ArtifactResult(String content, String modelName, Integer promptTokens, Integer completionTokens,
            String finishReason, long durationMs, Inference inference, Integer httpStatus) {
        public ArtifactResult(String content, String modelName, Integer promptTokens, Integer completionTokens,
                String finishReason, long durationMs) {
            this(content, modelName, promptTokens, completionTokens, finishReason, durationMs, null, null);
        }

        public ArtifactResult(String content, String modelName, Integer promptTokens, Integer completionTokens,
                String finishReason, long durationMs, Inference inference) {
            this(content, modelName, promptTokens, completionTokens, finishReason, durationMs, inference, null);
        }
    }

    public static final class GenerationTimeout extends IllegalStateException {
        GenerationTimeout(String message) { super(message); }
    }

    public static final class GenerationFailure extends IllegalStateException {
        private final String provider;
        private final String category;
        private final Integer httpStatus;

        GenerationFailure(String provider, String category, String reason) {
            this(provider, category, reason, null);
        }

        GenerationFailure(String provider, String category, String reason, Integer httpStatus) {
            super(provider + " [" + category + "]: " + reason);
            this.provider = provider;
            this.category = category;
            this.httpStatus = httpStatus;
        }

        String provider() { return provider; }
        String category() { return category; }
        Integer httpStatus() { return httpStatus; }
    }

    private static final Logger LOG = LoggerFactory.getLogger(AiService.class);
    private final GenerationProvider ollama;
    private final GenerationProvider remote;
    private final String modelName;
    private final Environment environment;
    private final AiGenerationEventRepository generationEvents;

    @Autowired
    public AiService(ChatClient.Builder chatClientBuilder,
            @Value("${spring.ai.ollama.chat.options.model:llama3.2}") String modelName, Environment environment,
            RemoteGenerationLimits limits, com.fasterxml.jackson.databind.ObjectMapper mapper,
            AiGenerationEventRepository generationEvents) {
        this(new OllamaGenerationProvider(chatClientBuilder),
                new OpenAiCompatibleGenerationProvider(environment, limits, mapper), modelName, environment,
                generationEvents, true);
    }

    AiService(GenerationProvider ollama, GenerationProvider remote, String modelName, Environment environment) {
        this(ollama, remote, modelName, environment, null, true);
    }

    AiService(GenerationProvider ollama, GenerationProvider remote, String modelName, Environment environment,
            AiGenerationEventRepository generationEvents) {
        this(ollama, remote, modelName, environment, generationEvents, true);
    }

    private AiService(GenerationProvider ollama, GenerationProvider remote, String modelName, Environment environment,
            AiGenerationEventRepository generationEvents, boolean ignored) {
        this.ollama = ollama;
        this.remote = remote;
        this.modelName = modelName;
        this.environment = environment;
        this.generationEvents = generationEvents;
    }

    AiService(ChatClient.Builder chatClientBuilder, String modelName, Environment environment) {
        this(new OllamaGenerationProvider(chatClientBuilder), null, modelName, environment);
    }

    AiService(ChatClient.Builder chatClientBuilder, String modelName) {
        this(chatClientBuilder, modelName, null);
    }

    public Inference inference(GenerationCapability capability, boolean artifact) {
        boolean contract = capability == GenerationCapability.ROUTE_INVENTORY
                || capability == GenerationCapability.ENDPOINT_METADATA;
        return inference(capability, artifact, contract);
    }

    Inference artifactInference(GenerationCapability capability, String path) {
        return ApplicationContractFormat.PATH.equals(path)
                ? inference(capability, true, true) : inference(capability, true);
    }

    Inference artifactInference(GenerationCapability capability, String path, boolean retryAfterTruncation) {
        Inference base = artifactInference(capability, path);
        if (!retryAfterTruncation) return base;
        String configured = setting(capability, "artifact-retry-max-output", null);
        if (configured == null || configured.isBlank()) return base;
        try {
            int retryOutput = Integer.parseInt(configured);
            int ceiling = OpenAiCompatibleGenerationProvider.ID.equals(base.provider()) ? 65_536 : 16_384;
            if (retryOutput < base.maxOutput() || retryOutput > ceiling) {
                throw new IllegalArgumentException();
            }
            return new Inference(base.model(), base.context(), retryOutput, base.temperature(), base.timeout(),
                    base.provider());
        } catch (IllegalArgumentException exception) {
            throw new GenerationFailure(base.provider(), "CONFIGURATION",
                    "Invalid bounded retry output limit for " + capability + ".");
        }
    }

    private Inference inference(GenerationCapability capability, boolean artifact, boolean contract) {
        String provider = setting(capability, "provider", "ollama");
        boolean external = OpenAiCompatibleGenerationProvider.ID.equals(provider);
        if (!external && !"ollama".equals(provider)) {
            throw new GenerationFailure("routing", "CONFIGURATION", "Unsupported generation provider.");
        }
        String model = external ? environment.getProperty("app.generation.capabilities." + capability.propertyName() + ".model",
                environment.getProperty("app.generation.remote.model", "")) : setting(capability, "model", modelName);
        String credentialName = external && environment.getProperty("app.generation.remote.gemini-free-tier", Boolean.class, false)
                ? "GEMINI_API_KEY" : "SOLARAITH_OPENAI_COMPATIBLE_API_KEY";
        String credential = external ? environment.getProperty(credentialName, "") : "";
        if (!credential.isEmpty() && model.contains(credential)) {
            throw new GenerationFailure(provider, "CONFIGURATION", "Remote model name contains credential material.");
        }
        String context = setting(capability, "context", artifact || external ? (contract ? "12288" : "8192") : null);
        String output = artifact
                ? setting(capability, "artifact-max-output", external ? "65536" : null)
                : setting(capability, "max-output", external ? "65536" : null);
        String temperature = setting(capability, "temperature", artifact && !external ? "0.2" : null);
        try {
            Duration timeout = DurationStyle.detectAndParse(setting(capability, "timeout", artifact ? "90s" : "300s"));
            Integer contextSize = context == null ? null : Integer.valueOf(context);
            Integer maxOutput = output == null ? null : Integer.valueOf(output);
            Double heat = temperature == null || (external && temperature.equals("omit")) ? null : Double.valueOf(temperature);
            if (safeModel(model) && (contextSize == null || contextSize > 0) && (maxOutput == null || maxOutput > 0)
                    && (heat == null || (Double.isFinite(heat) && heat >= 0)) && timeout.toMillis() > 0) {
                return new Inference(model, contextSize, maxOutput, heat, timeout, provider);
            }
        } catch (IllegalArgumentException | ArithmeticException ignored) {
            // Do not include raw configuration values in persisted failures.
        }
        throw new GenerationFailure(provider, "CONFIGURATION", "Invalid inference settings for " + capability + ".");
    }

    private String setting(GenerationCapability capability, String key, String fallback) {
        if (environment == null) return fallback;
        String defaults = environment.getProperty("app.generation.default." + key, fallback);
        return environment.getProperty("app.generation.capabilities." + capability.propertyName() + "." + key, defaults);
    }

    public ArtifactResult generateArtifact(String prompt, Map<String, Object> schema, String path) {
        GenerationCapability capability = ApplicationContractFormat.PATH.equals(path)
                ? GenerationCapability.ENDPOINT_METADATA : GenerationCapability.forArtifact(path);
        return generateArtifact(prompt, schema, path, capability);
    }

    public ArtifactResult generateArtifact(String prompt, Map<String, Object> schema, String path,
            boolean retryAfterTruncation) {
        GenerationCapability capability = ApplicationContractFormat.PATH.equals(path)
                ? GenerationCapability.ENDPOINT_METADATA : GenerationCapability.forArtifact(path);
        return generateArtifact(prompt, schema, path, capability, retryAfterTruncation);
    }

    public ArtifactResult generateArtifact(String prompt, Map<String, Object> schema, String path,
            GenerationCapability capability) {
        return generateResponse(prompt, schema, path, capability, true, false);
    }

    private ArtifactResult generateArtifact(String prompt, Map<String, Object> schema, String path,
            GenerationCapability capability, boolean retryAfterTruncation) {
        return generateResponse(prompt, schema, path, capability, true, retryAfterTruncation);
    }

    private ArtifactResult generateResponse(String prompt, Map<String, Object> schema, String path,
            GenerationCapability capability, boolean artifact) {
        return generateResponse(prompt, schema, path, capability, artifact, false);
    }

    private ArtifactResult generateResponse(String prompt, Map<String, Object> schema, String path,
            GenerationCapability capability, boolean artifact, boolean retryAfterTruncation) {
        validatePrompt(prompt);
        Inference inference = artifact ? artifactInference(capability, path, retryAfterTruncation)
                : inference(capability, false);
        GenerationProvider provider = inference.provider().equals("ollama") ? ollama : remote;
        if (provider == null || !inference.provider().equals(provider.id())) {
            throw new GenerationFailure(inference.provider(), "DISABLED", "Selected generation provider is unavailable.");
        }
        WorkflowTask task = GenerationTaskContext.current();
        if (task != null && task.getWorkflowRun().isExternalAiConsent()
                && !OpenAiCompatibleGenerationProvider.ID.equals(inference.provider())) {
            throw new GenerationFailure(inference.provider(), "CONFIGURATION",
                    "This workflow was approved for Gemini generation, but an agent is routed to a local provider.");
        }
        java.util.UUID requestId = java.util.UUID.randomUUID();
        var startedAt = java.time.Instant.now();
        long started = System.nanoTime();
        AiGenerationEvent event = startEvent(requestId, task, capability, provider.id(), inference.model(), path);
        LOG.info("Generation request started requestId={} agent={} provider={} model={} path={} startedAt={}",
                requestId, capability, provider.id(), inference.model(), path, startedAt);
        try {
            ArtifactResult result = bounded(inference, () -> {
                var response = provider.generate(new GenerationProvider.Request(capability, path, prompt, schema, inference));
                long durationMs = (System.nanoTime() - started) / 1_000_000;
                if ("length".equalsIgnoreCase(response.finishReason())) {
                    throw new GenerationFailure(inference.provider(), "INCOMPLETE",
                            "Model output ended at its token limit before the artifact was complete.", response.httpStatus());
                }
                String actualModel = safeModel(response.model()) ? response.model() : inference.model();
                String finish = response.finishReason();
                if (finish != null && !finish.matches("[a-zA-Z0-9_-]{1,32}")) finish = null;
                Integer totalTokens = response.promptTokens() == null || response.completionTokens() == null
                        ? null : Math.addExact(response.promptTokens(), response.completionTokens());
                LOG.info("Generation request completed requestId={} agent={} provider={} model={} path={} startedAt={} completedAt={} durationMs={} httpStatus={} inputTokens={} outputTokens={} totalTokens={} finishReason={}",
                        requestId, capability, provider.id(), actualModel, path, startedAt, java.time.Instant.now(),
                        durationMs, response.httpStatus(), response.promptTokens(), response.completionTokens(),
                        totalTokens, finish);
                return new ArtifactResult(response.content(), actualModel, response.promptTokens(),
                        response.completionTokens(), finish, durationMs, inference, response.httpStatus());
            });
            finishEvent(event, result.durationMs(), result.httpStatus(), result.promptTokens(), result.completionTokens(),
                    AiGenerationEvent.Outcome.SUCCEEDED, null, null);
            return result;
        } catch (RuntimeException failure) {
            long durationMs = (System.nanoTime() - started) / 1_000_000;
            Integer status = failure instanceof GenerationFailure generationFailure
                    ? generationFailure.httpStatus() : null;
            String category = failure instanceof GenerationFailure generationFailure
                    ? generationFailure.category() : failure instanceof GenerationTimeout ? "TIMEOUT" : "GENERATION";
            String reason = WorkflowArtifactCheckpoint.sanitizeReason(failure.getMessage());
            finishEvent(event, durationMs, status, null, null, AiGenerationEvent.Outcome.FAILED, category, reason);
            LOG.warn("Generation request failed requestId={} agent={} provider={} model={} path={} startedAt={} completedAt={} durationMs={} httpStatus={} category={} reason={}",
                    requestId, capability, provider.id(), inference.model(), path, startedAt,
                    java.time.Instant.now(), durationMs, status, category, reason);
            throw failure;
        }
    }

    private AiGenerationEvent startEvent(java.util.UUID id, WorkflowTask task, GenerationCapability capability,
            String provider, String model, String path) {
        if (generationEvents == null || task == null) return null;
        AiGenerationEvent event = new AiGenerationEvent(id, task.getWorkflowRun().getId(), task.getId(),
                capability.name(), provider, model, path);
        return generationEvents.save(event);
    }

    private void finishEvent(AiGenerationEvent event, long durationMs, Integer httpStatus,
            Integer inputTokens, Integer outputTokens, AiGenerationEvent.Outcome outcome,
            String errorCategory, String errorDetails) {
        if (event == null) return;
        event.complete(java.time.LocalDateTime.now(), durationMs, httpStatus, inputTokens, outputTokens,
                outcome, errorCategory, errorDetails);
        generationEvents.save(event);
    }

    private static boolean safeModel(String model) {
        return model != null && model.matches("[A-Za-z0-9][A-Za-z0-9_.:/@-]{0,127}");
    }

    public String getModelName() {
        return setting(GenerationCapability.DEFAULT, "model", modelName);
    }

    public String generate(String prompt, GenerationCapability capability) {
        for (int attempt = 1; ; attempt++) {
            try {
                ArtifactResult result = generateResponse(prompt, null, "agent-report", capability, false);
                String content = result.content();
                if (content == null) throw new IllegalStateException("AI provider returned no content");
                return content;
            } catch (GenerationFailure failure) {
                // Gemini can briefly return 503 while capacity is recovering. The
                // remote limits layer applies its normal cooldown before dispatch.
                if (!"TRANSIENT_HTTP_503".equals(failure.category()) || attempt >= 3) throw failure;
                LOG.warn("Temporary remote 503 for capability {}; retrying after exponential cooldown (attempt {}).",
                        capability, attempt + 1);
            }
        }
    }

    public String generate(String prompt) {
        return generate(prompt, GenerationCapability.DEFAULT);
    }

    private static void validatePrompt(String prompt) {
        if (prompt == null || prompt.isBlank()) throw new IllegalArgumentException("Prompt must not be blank");
    }

    private <T> T bounded(Inference inference, Callable<T> request) {
        var task = new FutureTask<>(request);
        Thread.ofVirtual().name("ai-generation-" + inference.provider()).start(task);
        try {
            return task.get(inference.timeout().toMillis(), TimeUnit.MILLISECONDS);
        } catch (TimeoutException exception) {
            task.cancel(true);
            throw new GenerationTimeout(inference.provider() + " generation exceeded its configured timeout.");
        } catch (InterruptedException exception) {
            task.cancel(true);
            Thread.currentThread().interrupt();
            throw new GenerationTimeout(inference.provider() + " generation was interrupted.");
        } catch (ExecutionException exception) {
            if (exception.getCause() instanceof InterruptedException) {
                throw new GenerationTimeout(inference.provider() + " generation was cancelled.");
            }
            if (exception.getCause() instanceof RuntimeException runtime) throw runtime;
            if (exception.getCause() instanceof Error error) throw error;
            throw new GenerationFailure(inference.provider(), "TRANSPORT", "Generation failed.");
        }
    }
}
