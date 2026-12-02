package com.mejwani.config;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.mejwani.security.JwtAuthFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    @Value("${frontend.url}")
    private String frontendUrl;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint((request, response, authException) -> {
                    response.setStatus(401);
                    response.setContentType("application/json");
                    response.getWriter().write("{\"success\":false,\"message\":\"Unauthorized\"}");
                })
                .accessDeniedHandler((request, response, accessDeniedException) -> {
                    response.setStatus(403);
                    response.setContentType("application/json");
                    response.getWriter().write("{\"success\":false,\"message\":\"Forbidden\"}");
                })
            )
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers("/error").permitAll()
                // Auth endpoints — public
                .requestMatchers("/api/admin/login", "/api/admin/login/**").permitAll()
                .requestMatchers("/api/admin/register", "/api/admin/register/**").permitAll()
                .requestMatchers("/api/admin/forgot-password/**").permitAll()
                .requestMatchers("/api/super-admin/login", "/api/super-admin/login/**").permitAll()
                // Staff / Captain login & forgot password — public
                .requestMatchers("/api/staff/login", "/api/staff/login/**").permitAll()
                .requestMatchers("/api/captain/forgot-password").permitAll()
                .requestMatchers("/api/captain/verify-otp").permitAll()
                .requestMatchers("/api/captain/reset-password").permitAll()
                // Public data endpoints
                .requestMatchers("/api/today/**").permitAll()
                .requestMatchers("/api/customer/**").permitAll()
                .requestMatchers("/api/menu/**").permitAll()
                .requestMatchers("/api/hotels/by-slug/**").permitAll()
                .requestMatchers("/api/admin/system-settings").permitAll()
                .requestMatchers("/api/admin/system-settings/**").permitAll()
                // WebSocket & Socket.io
                .requestMatchers("/socket.io/**").permitAll()
                .requestMatchers("/ws/**").permitAll()
                // Misc
                .requestMatchers("/api/", "/api").permitAll()
                .requestMatchers("/api/health").permitAll()
                // Uploaded file serving
                .requestMatchers("/uploads/**").permitAll()
                // Print agent — local service, no user auth needed
                .requestMatchers("/api/print-agent/**").permitAll()
                // Everything else needs JWT
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(List.of("*"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}