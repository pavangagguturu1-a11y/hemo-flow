package com.hemoflow.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class InventorySummaryResponse {
    private List<BloodInventoryItemDto> items;
    private Integer totalVolumeMl;
    private Long criticalCount;
    private Integer criticalThresholdMl;
}
