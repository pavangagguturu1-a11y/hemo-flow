package com.hemoflow;

import com.hemoflow.config.DatabaseUrlEnvironmentPostProcessor;
import org.junit.jupiter.api.Test;
import org.springframework.boot.SpringApplication;
import org.springframework.core.env.MapPropertySource;
import org.springframework.mock.env.MockEnvironment;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class DatabaseUrlEnvironmentPostProcessorTest {

    @Test
    void convertsNeonPostgresqlUriToJdbcProperties() {
        MockEnvironment env = new MockEnvironment();
        env.getPropertySources().addFirst(new MapPropertySource("env", Map.of(
                "DATABASE_URL",
                "postgresql://neondb_owner:secretPass123@ep-misty-heart-12345.us-east-2.aws.neon.tech/hemoflow_db?sslmode=require&channel_binding=require"
        )));

        new DatabaseUrlEnvironmentPostProcessor().postProcessEnvironment(env, new SpringApplication());

        assertThat(env.getProperty("spring.datasource.url"))
                .isEqualTo("jdbc:postgresql://ep-misty-heart-12345.us-east-2.aws.neon.tech/hemoflow_db?sslmode=require");
        assertThat(env.getProperty("spring.datasource.username")).isEqualTo("neondb_owner");
        assertThat(env.getProperty("spring.datasource.password")).isEqualTo("secretPass123");
    }

    @Test
    void appendsSslModeRequireAutomaticallyForNeonHostsWhenMissingQuery() {
        MockEnvironment env = new MockEnvironment();
        env.getPropertySources().addFirst(new MapPropertySource("env", Map.of(
                "DATABASE_URL",
                "postgres://neonuser:pass@ep-cool-lab-99.eu-central-1.aws.neon.tech/neondb"
        )));

        new DatabaseUrlEnvironmentPostProcessor().postProcessEnvironment(env, new SpringApplication());

        assertThat(env.getProperty("spring.datasource.url"))
                .isEqualTo("jdbc:postgresql://ep-cool-lab-99.eu-central-1.aws.neon.tech/neondb?sslmode=require");
    }
}
