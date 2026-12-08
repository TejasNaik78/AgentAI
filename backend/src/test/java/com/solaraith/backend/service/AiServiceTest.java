package com.solaraith.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.client.ChatClient;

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
        ChatClient.CallResponseSpec response = org.mockito.Mockito.mock(
                ChatClient.CallResponseSpec.class
        );

        when(builder.build()).thenReturn(chatClient);
        when(chatClient.prompt()).thenReturn(request);
        when(request.user("test prompt")).thenReturn(request);
        when(request.call()).thenReturn(response);
        when(response.content()).thenReturn("generated text");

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
}
