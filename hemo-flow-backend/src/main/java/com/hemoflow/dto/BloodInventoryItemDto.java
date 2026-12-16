package com.hemoflow.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class BloodInventoryItemDto {
    private String bloodGroup;
    private Integer unitsMl;
    private String status;
    private boolean critical;
    private Double storageTempC;
    private Integer expiryDaysLeft;
}
