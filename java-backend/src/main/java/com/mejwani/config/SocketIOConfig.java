package com.mejwani.config;

import com.corundumstudio.socketio.AuthorizationResult;
import com.corundumstudio.socketio.Configuration;
import com.corundumstudio.socketio.SocketIOServer;
import com.corundumstudio.socketio.listener.ConnectListener;
import com.corundumstudio.socketio.listener.DisconnectListener;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;

import java.util.List;

@org.springframework.context.annotation.Configuration
public class SocketIOConfig {

    @Value("${socketio.port:9001}")
    private int socketPort;

    private static final List<String> ALLOWED_ORIGINS = List.of(
            "https://mejwani-main-2.onrender.com",
            "http://localhost:5173",
            "http://localhost:3000"
    );

    @Bean
    public SocketIOServer socketIOServer() {
        Configuration config = new Configuration();
        config.setHostname("0.0.0.0");
        config.setPort(socketPort);
        config.setContext("/socket.io");

        // Fakta allowed origins la parvanagi ("*" sobat mix karu naka)
        config.setOrigin("https://mejwani-main-2.onrender.com");

        config.setAuthorizationListener(data -> {
            String origin = data.getHttpHeaders().get("Origin");
            if (origin == null || ALLOWED_ORIGINS.contains(origin)) {
                return AuthorizationResult.SUCCESSFUL_AUTHORIZATION;
            }
            System.out.println("[SOCKET.IO] Blocked origin: " + origin);
            return AuthorizationResult.FAILED_AUTHORIZATION;
        });

        SocketIOServer server = new SocketIOServer(config);

        server.addConnectListener((ConnectListener) client -> {
            System.out.println("[SOCKET.IO] Client connected: " + client.getSessionId());
        });

        server.addDisconnectListener((DisconnectListener) client -> {
            System.out.println("[SOCKET.IO] Client disconnected: " + client.getSessionId());
        });

        server.addEventListener("join-hotel-room", String.class, (client, data, ackSender) -> {
            client.joinRoom("hotel-" + data);
            System.out.println("[SOCKET.IO] Client joined room: hotel-" + data);
        });

        return server;
    }

    @Bean
    public SocketIOServerRunner socketIOServerRunner(SocketIOServer server) {
        return new SocketIOServerRunner(server);
    }
}