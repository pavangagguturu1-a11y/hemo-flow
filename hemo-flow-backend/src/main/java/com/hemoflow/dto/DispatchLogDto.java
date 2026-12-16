package com.hemoflow.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class DispatchLogDto {
    private Long id;
    private String hospitalName;
    private String bloodGroup;
    private Integer unitsMl;
    private Integer etaMinutes;
    private String status;
    private LocalDateTime dispatchedAt;
}
