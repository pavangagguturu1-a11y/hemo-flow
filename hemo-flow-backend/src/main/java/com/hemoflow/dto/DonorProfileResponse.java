package com.hemoflow.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class DonorProfileResponse {
    private Long id;
    private String donorCode;
    private String fullName;
    private String email;
    private String bloodGroup;
    private Double hemoglobinLevel;
    private String bloodPressure;
    private Integer pulseBpm;
    private String activeStatus;
    private Long totalDonations;
}
