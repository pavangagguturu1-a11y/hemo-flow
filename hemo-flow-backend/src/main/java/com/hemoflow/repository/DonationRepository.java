package com.hemoflow.repository;

import com.hemoflow.entity.Donation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DonationRepository extends JpaRepository<Donation, Long> {
    List<Donation> findByDonorIdOrderByDonationDateDesc(Long donorId);
    Optional<Donation> findFirstByDonorIdOrderByDonationDateDesc(Long donorId);
    long countByDonorId(Long donorId);
}
