package com.hemoflow.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class DonorHistoryResponse {
    private Long donorId;
    private Integer totalDonations;
    private Integer totalVolumeMl;
    private Double totalLiters;
    private String milestoneTier;
    private Double nextMilestoneLiters;
    private List<DonationItemDto> donations;
}
