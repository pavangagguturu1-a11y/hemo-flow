package com.hemoflow.repository;

import com.hemoflow.entity.BloodInventory;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BloodInventoryRepository extends JpaRepository<BloodInventory, String> {
}
