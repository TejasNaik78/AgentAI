package com.solaraith.backend.service;

import java.util.concurrent.locks.ReentrantLock;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.ollama.api.OllamaOptions;

final class OllamaGenerationProvider implements GenerationProvider {
    private static final ReentrantLock LOCAL_GENERATION = new ReentrantLock(true);
    private final ChatClient client;

    OllamaGenerationProvider(ChatClient.Builder builder) {
        this.client = builder.build();
    }

    @Override
    public String id() {
        return "ollama";
    }

    @Override
    public Response generate(Request request) throws InterruptedException {
        LOCAL_GENERATION.lockInterruptibly();
        try {
            var inference = request.inference();
            var options = OllamaOptions.builder().model(inference.model());
            if (inference.context() != null) options.numCtx(inference.context());
            if (inference.maxOutput() != null) options.numPredict(inference.maxOutput());
            if (inference.temperature() != null) options.temperature(inference.temperature());
            if (request.schema() != null) options.format(request.schema());
            var response = client.prompt().user(request.prompt()).options(options.build()).call().chatResponse();
            if (response == null || response.getResult() == null) {
                throw new AiService.GenerationFailure(id(), "EMPTY_RESPONSE", "Ollama returned no generation.");
            }
            var result = response.getResult();
            var metadata = response.getMetadata();
            var usage = metadata == null ? null : metadata.getUsage();
            return new Response(result.getOutput() == null ? null : result.getOutput().getText(),
                    metadata == null ? null : metadata.getModel(), usage == null ? null : usage.getPromptTokens(),
                    usage == null ? null : usage.getCompletionTokens(),
                    result.getMetadata() == null ? null : result.getMetadata().getFinishReason());
        } catch (AiService.GenerationFailure failure) {
            throw failure;
        } catch (RuntimeException failure) {
            throw new AiService.GenerationFailure(id(), "TRANSPORT", "Ollama generation failed.");
        } finally {
            LOCAL_GENERATION.unlock();
        }
    }
}
