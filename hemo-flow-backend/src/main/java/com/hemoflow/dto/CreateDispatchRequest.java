package com.hemoflow.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class CreateDispatchRequest {
    @NotBlank(message = "Hospital name is required")
    private String hospitalName;

    @NotBlank(message = "Blood group is required")
    @Pattern(regexp = "^(O-|O\\+|A-|A\\+|B-|B\\+|AB-|AB\\+)$", message = "Invalid blood group")
    private String bloodGroup;

    @NotNull(message = "Units (mL) is required")
    @Min(value = 150, message = "Minimum dispatch is 150 mL")
    @Max(value = 2500, message = "Maximum single dispatch is 2500 mL")
    private Integer unitsMl;

    @NotNull(message = "ETA minutes is required")
    @Min(value = 1, message = "ETA must be at least 1 minute")
    @Max(value = 240, message = "ETA cannot exceed 240 minutes")
    private Integer etaMinutes;
}
