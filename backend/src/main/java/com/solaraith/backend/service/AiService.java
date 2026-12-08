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

@Service
public class AiService {
    public record Inference(String model, Integer context, Integer maxOutput, Double temperature, Duration timeout,
            String provider) {
        public Inference(String model, Integer context, Integer maxOutput, Double temperature, Duration timeout) {
            this(model, context, maxOutput, temperature, timeout, "ollama");
        }
    }

    public record ArtifactResult(String content, String modelName, Integer promptTokens, Integer completionTokens,
            String finishReason, long durationMs, Inference inference) {
        public ArtifactResult(String content, String modelName, Integer promptTokens, Integer completionTokens,
                String finishReason, long durationMs) {
            this(content, modelName, promptTokens, completionTokens, finishReason, durationMs, null);
        }
    }

    public static final class GenerationTimeout extends IllegalStateException {
        GenerationTimeout(String message) { super(message); }
    }

    public static final class GenerationFailure extends IllegalStateException {
        private final String provider;
        private final String category;

        GenerationFailure(String provider, String category, String reason) {
            super(provider + " [" + category + "]: " + reason);
            this.provider = provider;
            this.category = category;
        }

        String provider() { return provider; }
        String category() { return category; }
    }

    private static final Logger LOG = LoggerFactory.getLogger(AiService.class);
    private final GenerationProvider ollama;
    private final GenerationProvider remote;
    private final String modelName;
    private final Environment environment;

    @Autowired
    public AiService(ChatClient.Builder chatClientBuilder,
            @Value("${spring.ai.ollama.chat.options.model:llama3.2}") String modelName, Environment environment,
            RemoteGenerationLimits limits, com.fasterxml.jackson.databind.ObjectMapper mapper) {
        this(new OllamaGenerationProvider(chatClientBuilder),
                new OpenAiCompatibleGenerationProvider(environment, limits, mapper), modelName, environment);
    }

    AiService(GenerationProvider ollama, GenerationProvider remote, String modelName, Environment environment) {
        this.ollama = ollama;
        this.remote = remote;
        this.modelName = modelName;
        this.environment = environment;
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
        String output = setting(capability, "max-output", artifact || external ? (contract ? "4096" : "2600") : null);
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
            GenerationCapability capability) {
        return generateResponse(prompt, schema, path, capability, true);
    }

    private ArtifactResult generateResponse(String prompt, Map<String, Object> schema, String path,
            GenerationCapability capability, boolean artifact) {
        validatePrompt(prompt);
        Inference inference = artifact ? artifactInference(capability, path) : inference(capability, false);
        GenerationProvider provider = inference.provider().equals("ollama") ? ollama : remote;
        if (provider == null || !inference.provider().equals(provider.id())) {
            throw new GenerationFailure(inference.provider(), "DISABLED", "Selected generation provider is unavailable.");
        }
        return bounded(inference, () -> {
            long started = System.nanoTime();
            var response = provider.generate(new GenerationProvider.Request(capability, path, prompt, schema, inference));
            long durationMs = (System.nanoTime() - started) / 1_000_000;
            String actualModel = safeModel(response.model()) ? response.model() : inference.model();
            String finish = response.finishReason();
            if (finish != null && !finish.matches("[a-zA-Z0-9_-]{1,32}")) finish = null;
            LOG.info("Generation provider={} capability={} path={} model={} inference={} durationMs={} promptTokens={} completionTokens={} finishReason={}",
                    provider.id(), capability, path, actualModel, inference, durationMs,
                    response.promptTokens(), response.completionTokens(), finish);
            return new ArtifactResult(response.content(), actualModel, response.promptTokens(),
                    response.completionTokens(), finish, durationMs, inference);
        });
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
                String content = generateResponse(prompt, null, "agent-report", capability, false).content();
                if (content == null) throw new IllegalStateException("AI provider returned no content");
                return content;
            } catch (GenerationFailure failure) {
                // Gemini can briefly return 503 while capacity is recovering. The
                // remote limits layer applies its normal cooldown before dispatch.
                if (!"TRANSIENT_HTTP_503".equals(failure.category()) || attempt >= 2) throw failure;
                LOG.warn("Temporary remote 503 for capability {}; retrying once after the configured cooldown.",
                        capability);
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
