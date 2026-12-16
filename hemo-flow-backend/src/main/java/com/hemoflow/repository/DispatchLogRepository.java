package com.hemoflow.repository;

import com.hemoflow.entity.DispatchLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DispatchLogRepository extends JpaRepository<DispatchLog, Long> {
    List<DispatchLog> findAllByOrderByDispatchedAtDesc();
}
