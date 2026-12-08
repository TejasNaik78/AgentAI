package com.solaraith.backend.service;

import java.util.Map;

interface GenerationProvider {
    String id();

    record Request(GenerationCapability capability, String artifactPath, String prompt, Map<String, Object> schema,
                   AiService.Inference inference) {}

    record Response(String content, String model, Integer promptTokens, Integer completionTokens, String finishReason,
                    Integer httpStatus) {
        Response(String content, String model, Integer promptTokens, Integer completionTokens, String finishReason) {
            this(content, model, promptTokens, completionTokens, finishReason, null);
        }
    }

    // Implementations must cooperate with interruption and must not expose raw provider errors.
    Response generate(Request request) throws InterruptedException;
}
