package com.examplatform.classes;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
public class ClassChatWebSocketConfig implements WebSocketConfigurer {
    private final ClassChatWebSocketHandler chatHandler;
    private final String frontendUrl;

    public ClassChatWebSocketConfig(
            ClassChatWebSocketHandler chatHandler,
            @Value("${app.frontend-url}") String frontendUrl
    ) {
        this.chatHandler = chatHandler;
        this.frontendUrl = frontendUrl;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(chatHandler, "/ws/class-chat")
                .setAllowedOrigins(frontendUrl);
    }
}
