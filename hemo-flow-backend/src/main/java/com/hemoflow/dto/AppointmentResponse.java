package com.hemoflow.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;

@Data
@Builder
public class AppointmentResponse {
    private Long id;
    private Long donorId;
    private String centerName;
    private LocalDate appointmentDate;
    private String timeSlot;
    private String donationType;
    private String status;
}
