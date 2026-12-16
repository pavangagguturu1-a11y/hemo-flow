package com.hemoflow.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "donations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Donation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "donor_id", nullable = false)
    private User donor;

    @Column(name = "donation_date", nullable = false)
    private LocalDate donationDate;

    @Column(name = "location", nullable = false, length = 160)
    private String location;

    @Column(name = "volume_ml", nullable = false)
    private Integer volumeMl;

    @Column(name = "hemoglobin_level", nullable = false)
    private Double hemoglobinLevel;

    @Column(name = "status", nullable = false, length = 30)
    private String status;
}
