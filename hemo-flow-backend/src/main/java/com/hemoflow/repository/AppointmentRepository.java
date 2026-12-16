package com.hemoflow.repository;

import com.hemoflow.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByDonorIdOrderByAppointmentDateAsc(Long donorId);
}
