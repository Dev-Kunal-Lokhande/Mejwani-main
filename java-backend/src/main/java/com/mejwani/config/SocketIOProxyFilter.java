package com.mejwani.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Enumeration;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class SocketIOProxyFilter extends OncePerRequestFilter {

    private static final Set<String> HOP_BY_HOP_AND_CORS_HEADERS = Set.of(
            "transfer-encoding",
            "connection",
            "access-control-allow-origin",
            "access-control-allow-credentials",
            "access-control-allow-methods",
            "access-control-allow-headers",
            "access-control-expose-headers",
            "access-control-max-age",
            "vary"
    );

    @Value("${socketio.port:9001}")
    private int socketPort;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        return path == null || !path.startsWith("/socket.io");
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String origin = request.getHeader("Origin");
        if (origin != null && !origin.isBlank()) {
            response.setHeader("Access-Control-Allow-Origin", origin);
            response.setHeader("Access-Control-Allow-Credentials", "true");
            response.setHeader("Vary", "Origin");
        } else {
            response.setHeader("Access-Control-Allow-Origin", "*");
        }
        response.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");

        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            response.setStatus(HttpServletResponse.SC_NO_CONTENT);
            return;
        }

        String query = request.getQueryString();
        String targetUrl = "http://127.0.0.1:" + socketPort + request.getRequestURI()
                + (query != null && !query.isBlank() ? "?" + query : "");

        HttpURLConnection conn = (HttpURLConnection) new URL(targetUrl).openConnection();
        conn.setRequestMethod(request.getMethod());
        conn.setConnectTimeout(5000);
        conn.setReadTimeout(15000);
        conn.setUseCaches(false);

        Enumeration<String> headerNames = request.getHeaderNames();
        if (headerNames != null) {
            while (headerNames.hasMoreElements()) {
                String name = headerNames.nextElement();
                if ("Host".equalsIgnoreCase(name) || "Connection".equalsIgnoreCase(name) || "Content-Length".equalsIgnoreCase(name)) {
                    continue;
                }
                conn.setRequestProperty(name, request.getHeader(name));
            }
        }

        if ("POST".equalsIgnoreCase(request.getMethod()) || "PUT".equalsIgnoreCase(request.getMethod())) {
            conn.setDoOutput(true);
            try (InputStream reqIn = request.getInputStream();
                 OutputStream reqOut = conn.getOutputStream()) {
                reqIn.transferTo(reqOut);
            }
        }

        int status = conn.getResponseCode();
        response.setStatus(status);

        for (Map.Entry<String, List<String>> entry : conn.getHeaderFields().entrySet()) {
            String headerName = entry.getKey();
            if (headerName == null || HOP_BY_HOP_AND_CORS_HEADERS.contains(headerName.toLowerCase())) {
                continue;
            }
            for (String value : entry.getValue()) {
                response.addHeader(headerName, value);
            }
        }

        InputStream respStream = status >= 400 ? conn.getErrorStream() : conn.getInputStream();
        if (respStream != null) {
            try (InputStream in = respStream;
                 OutputStream out = response.getOutputStream()) {
                in.transferTo(out);
            }
        }
    }
}