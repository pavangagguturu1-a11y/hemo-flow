package com.hemoflow.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Converts Neon / Render style DATABASE_URL (postgresql://user:pass@host/db?sslmode=require)
 * into Spring Datasource JDBC properties when SPRING_DATASOURCE_URL is not explicitly set.
 */
public class DatabaseUrlEnvironmentPostProcessor implements EnvironmentPostProcessor {

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        String explicitJdbc = environment.getProperty("SPRING_DATASOURCE_URL");
        if (explicitJdbc != null && !explicitJdbc.isBlank()) {
            return;
        }

        String databaseUrl = environment.getProperty("DATABASE_URL");
        if (databaseUrl == null || databaseUrl.isBlank()) {
            return;
        }

        String trimmed = databaseUrl.trim();
        if (trimmed.startsWith("jdbc:")) {
            Map<String, Object> props = Map.of("spring.datasource.url", trimmed);
            environment.getPropertySources().addFirst(new MapPropertySource("neonDatabaseUrl", props));
            return;
        }

        if (!trimmed.startsWith("postgres://") && !trimmed.startsWith("postgresql://")) {
            return;
        }

        try {
            String normalized = trimmed.replaceFirst("^postgres(ql)?://", "http://");
            URI uri = URI.create(normalized);
            String host = uri.getHost();
            int port = uri.getPort();
            String path = uri.getPath();
            String query = uri.getRawQuery();

            StringBuilder jdbc = new StringBuilder("jdbc:postgresql://").append(host);
            if (port > 0) {
                jdbc.append(":").append(port);
            }
            if (path != null) {
                jdbc.append(path);
            }
            if (query != null && !query.isBlank()) {
                String sanitizedQuery = java.util.Arrays.stream(query.split("&"))
                        .filter(p -> !p.startsWith("channel_binding="))
                        .collect(java.util.stream.Collectors.joining("&"));
                if (!sanitizedQuery.isBlank()) {
                    jdbc.append("?").append(sanitizedQuery);
                } else if (host != null && host.contains("neon.tech")) {
                    jdbc.append("?sslmode=require");
                }
            } else if (host != null && host.contains("neon.tech")) {
                jdbc.append("?sslmode=require");
            }

            Map<String, Object> props = new LinkedHashMap<>();
            props.put("spring.datasource.url", jdbc.toString());

            String userInfo = uri.getRawUserInfo();
            if (userInfo != null && !userInfo.isBlank()) {
                String[] parts = userInfo.split(":", 2);
                props.put("spring.datasource.username", URLDecoder.decode(parts[0], StandardCharsets.UTF_8));
                if (parts.length > 1) {
                    props.put("spring.datasource.password", URLDecoder.decode(parts[1], StandardCharsets.UTF_8));
                }
            }

            environment.getPropertySources().addFirst(new MapPropertySource("neonDatabaseUrl", props));
        } catch (IllegalArgumentException ignored) {
            // Fall back to configured spring.datasource.* properties
        }
    }
}
