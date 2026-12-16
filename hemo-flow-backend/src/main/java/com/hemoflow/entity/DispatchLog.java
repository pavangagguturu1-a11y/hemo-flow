package com.hemoflow.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "dispatch_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DispatchLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "hospital_name", nullable = false, length = 160)
    private String hospitalName;

    @Column(name = "blood_group", nullable = false, length = 5)
    private String bloodGroup;

    @Column(name = "units_ml", nullable = false)
    private Integer unitsMl;

    @Column(name = "eta_minutes", nullable = false)
    private Integer etaMinutes;

    @Column(name = "status", nullable = false, length = 30)
    private String status;

    @Column(name = "dispatched_at", nullable = false)
    private LocalDateTime dispatchedAt;

    @PrePersist
    protected void onCreate() {
        if (dispatchedAt == null) {
            dispatchedAt = LocalDateTime.now();
        }
    }
}
