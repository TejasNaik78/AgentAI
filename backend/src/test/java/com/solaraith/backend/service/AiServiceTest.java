package com.solaraith.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.times;

import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.ai.chat.model.Generation;
import org.springframework.mock.env.MockEnvironment;

import java.util.UUID;
import com.solaraith.backend.entity.AiGenerationEvent;
import com.solaraith.backend.entity.WorkflowRun;
import com.solaraith.backend.entity.WorkflowTask;
import com.solaraith.backend.repository.AiGenerationEventRepository;

class AiServiceTest {

    @Test
    void generateReturnsChatClientContent() {
        ChatClient.Builder builder = org.mockito.Mockito.mock(
                ChatClient.Builder.class
        );
        ChatClient chatClient = org.mockito.Mockito.mock(ChatClient.class);
        ChatClient.ChatClientRequestSpec request = org.mockito.Mockito.mock(
                ChatClient.ChatClientRequestSpec.class
        );
        ChatClient.CallResponseSpec response = org.mockito.Mockito.mock(ChatClient.CallResponseSpec.class);
        ChatResponse chatResponse = org.mockito.Mockito.mock(ChatResponse.class);
        Generation generation = org.mockito.Mockito.mock(Generation.class);
        AssistantMessage assistantMessage = org.mockito.Mockito.mock(AssistantMessage.class);

        when(builder.build()).thenReturn(chatClient);
        when(chatClient.prompt()).thenReturn(request);
        when(request.user("test prompt")).thenReturn(request);
        when(request.options(org.mockito.ArgumentMatchers.any())).thenReturn(request);
        when(request.call()).thenReturn(response);
        when(response.chatResponse()).thenReturn(chatResponse);
        when(chatResponse.getResult()).thenReturn(generation);
        when(generation.getOutput()).thenReturn(assistantMessage);
        when(assistantMessage.getText()).thenReturn("generated text");

        AiService service = new AiService(builder, "llama3.2");

        assertEquals("generated text", service.generate("test prompt"));
        verify(request).user("test prompt");
    }

    @Test
    void generateRejectsBlankPrompt() {
        ChatClient.Builder builder = org.mockito.Mockito.mock(
                ChatClient.Builder.class
        );

        AiService service = new AiService(builder, "llama3.2");

        assertThrows(
                IllegalArgumentException.class,
                () -> service.generate(" ")
        );
    }

    @Test
    void incompleteAgentReportIsRejectedInsteadOfBeingReturnedAsSuccess() {
        GenerationProvider provider = new GenerationProvider() {
            @Override public String id() { return "openai-compatible"; }
            @Override public Response generate(Request request) {
                return new Response("cut-off report", request.inference().model(), 20, 10, "length", 200);
            }
        };
        var environment = new MockEnvironment()
                .withProperty("app.generation.capabilities.requirements.provider", "openai-compatible")
                .withProperty("app.generation.remote.model", "gemini-3.5-flash-lite")
                .withProperty("app.generation.capabilities.requirements.context", "8192")
                .withProperty("app.generation.capabilities.requirements.max-output", "100")
                .withProperty("app.generation.capabilities.requirements.timeout", "5s");
        var service = new AiService(provider, provider, "llama3.2", environment);

        var failure = assertThrows(AiService.GenerationFailure.class,
                () -> service.generate("produce a short report", GenerationCapability.REQUIREMENTS));

        assertEquals("INCOMPLETE", failure.category());
        assertTrue(failure.getMessage().contains("token limit"));
    }

    @Test
    void frontendGetsShortPlanAndLargerArtifactOutputBudgets() {
        var environment = new MockEnvironment()
                .withProperty("app.generation.capabilities.frontend.provider", "openai-compatible")
                .withProperty("app.generation.capabilities.frontend.model", "gemini-3.5-flash-lite")
                .withProperty("app.generation.capabilities.frontend.max-output", "700")
                .withProperty("app.generation.capabilities.frontend.artifact-max-output", "4600")
                .withProperty("app.generation.capabilities.frontend.artifact-retry-max-output", "65536")
                .withProperty("app.generation.capabilities.frontend.context", "8192");
        GenerationProvider provider = new GenerationProvider() {
            @Override public String id() { return "openai-compatible"; }
            @Override public Response generate(Request request) { return null; }
        };
        var service = new AiService(provider, provider, "llama3.2", environment);

        assertEquals(700, service.inference(GenerationCapability.FRONTEND, false).maxOutput());
        assertEquals(4600, service.artifactInference(GenerationCapability.FRONTEND,
                "frontend/src/App.tsx").maxOutput());
        assertEquals(65536, service.artifactInference(GenerationCapability.FRONTEND,
                "frontend/src/App.tsx", true).maxOutput());
    }

    @Test
    void recordsRealProviderStatusAndOnlyProviderReportedTokenUsage() {
        GenerationProvider provider = new GenerationProvider() {
            @Override public String id() { return "openai-compatible"; }
            @Override public Response generate(Request request) {
                return new Response("requirements", request.inference().model(), 21, 9, "stop", 200);
            }
        };
        var environment = new MockEnvironment()
                .withProperty("app.generation.capabilities.requirements.provider", "openai-compatible")
                .withProperty("app.generation.remote.model", "gemini-3.5-flash-lite")
                .withProperty("app.generation.capabilities.requirements.context", "8192")
                .withProperty("app.generation.capabilities.requirements.max-output", "100")
                .withProperty("app.generation.capabilities.requirements.timeout", "5s");
        AiGenerationEventRepository events = org.mockito.Mockito.mock(AiGenerationEventRepository.class);
        when(events.save(org.mockito.ArgumentMatchers.any())).thenAnswer(call -> call.getArgument(0));
        var service = new AiService(provider, provider, "llama3.2", environment, events);
        WorkflowRun run = org.mockito.Mockito.mock(WorkflowRun.class);
        when(run.getId()).thenReturn(UUID.randomUUID());
        when(run.isExternalAiConsent()).thenReturn(true);
        WorkflowTask task = org.mockito.Mockito.mock(WorkflowTask.class);
        when(task.getId()).thenReturn(UUID.randomUUID());
        when(task.getWorkflowRun()).thenReturn(run);

        GenerationTaskContext.withTask(task,
                () -> service.generate("produce requirements", GenerationCapability.REQUIREMENTS));

        var eventCaptor = org.mockito.ArgumentCaptor.forClass(AiGenerationEvent.class);
        verify(events, times(2)).save(eventCaptor.capture());
        AiGenerationEvent finished = eventCaptor.getAllValues().get(1);
        assertEquals(AiGenerationEvent.Outcome.SUCCEEDED, finished.getOutcome());
        assertEquals(200, finished.getHttpStatus());
        assertEquals(21, finished.getInputTokens());
        assertEquals(9, finished.getOutputTokens());
        assertEquals(30, finished.getTotalTokens());
        assertEquals("gemini-3.5-flash-lite", finished.getModelName());
    }

    @Test
    void consentedGeminiWorkflowCannotBeSilentlyRoutedToOllama() {
        GenerationProvider local = new GenerationProvider() {
            @Override public String id() { return "ollama"; }
            @Override public Response generate(Request request) {
                throw new AssertionError("Local provider must not be called for a consented Gemini workflow");
            }
        };
        var environment = new MockEnvironment()
                .withProperty("app.generation.capabilities.requirements.provider", "ollama");
        var service = new AiService(local, local, "llama3.2", environment);
        WorkflowRun run = org.mockito.Mockito.mock(WorkflowRun.class);
        when(run.isExternalAiConsent()).thenReturn(true);
        WorkflowTask task = org.mockito.Mockito.mock(WorkflowTask.class);
        when(task.getWorkflowRun()).thenReturn(run);

        var failure = assertThrows(AiService.GenerationFailure.class,
                () -> GenerationTaskContext.withTask(task,
                        () -> service.generate("produce requirements", GenerationCapability.REQUIREMENTS)));
        assertEquals("CONFIGURATION", failure.category());
        assertTrue(failure.getMessage().contains("routed to a local provider"));
    }
}
