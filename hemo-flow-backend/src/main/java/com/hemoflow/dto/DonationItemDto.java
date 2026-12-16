package com.hemoflow.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;

@Data
@Builder
public class DonationItemDto {
    private Long id;
    private LocalDate donationDate;
    private String location;
    private Integer volumeMl;
    private Double hemoglobinLevel;
    private String status;
}
