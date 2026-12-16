package com.hemoflow.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "blood_inventory")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BloodInventory {

    @Id
    @Column(name = "blood_group", length = 5)
    private String bloodGroup;

    @Column(name = "units_ml", nullable = false)
    private Integer unitsMl;

    @Column(name = "status", nullable = false, length = 20)
    private String status;

    @Column(name = "storage_temp_c", nullable = false)
    private Double storageTempC;

    @Column(name = "expiry_days_left", nullable = false)
    private Integer expiryDaysLeft;
}
