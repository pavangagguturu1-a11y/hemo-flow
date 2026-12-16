package com.hemoflow.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
@Builder
public class EligibilityResponse {
    private Long donorId;
    private boolean eligible;
    private int waitingPeriodDays;
    private long daysElapsed;
    private long daysRemaining;
    private LocalDate lastDonationDate;
    private LocalDate nextEligibleDate;
    private Double latestHemoglobin;
    private List<String> checklist;
}
