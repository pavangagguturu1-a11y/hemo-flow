package com.hemoflow.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;

@Data
@Builder
public class DonorRegistryItemDto {
    private Long id;
    private String donorCode;
    private String fullName;
    private String email;
    private String bloodGroup;
    private Long totalDonations;
    private LocalDate lastDonationDate;
    private boolean eligibleNow;
    private long daysUntilEligible;
    private String status;
}
