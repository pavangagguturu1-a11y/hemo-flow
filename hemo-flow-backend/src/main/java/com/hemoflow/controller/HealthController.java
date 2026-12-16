package com.hemoflow.controller;

import com.hemoflow.dto.HealthStatusResponse;
import com.hemoflow.repository.BloodInventoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/health")
@RequiredArgsConstructor
public class HealthController {

    private final BloodInventoryRepository inventoryRepository;

    @GetMapping
    public HealthStatusResponse getHealth() {
        String dbStatus = "RUNNING";
        try {
            inventoryRepository.count();
        } catch (Exception ex) {
            dbStatus = "DEGRADED";
        }
        return HealthStatusResponse.builder()
                .service("HEMO-FLOW Spring Boot API")
                .status("CONNECTED")
                .port(8080)
                .databaseStatus(dbStatus)
                .databasePort(5412)
                .databaseName("hemoflow_db")
                .build();
    }
}
