package com.hemoflow.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class HealthStatusResponse {
    private String service;
    private String status;
    private int port;
    private String databaseStatus;
    private int databasePort;
    private String databaseName;
}
