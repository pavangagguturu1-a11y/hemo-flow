package com.hemoflow.service;

import com.hemoflow.dto.*;
import com.hemoflow.entity.Appointment;
import com.hemoflow.entity.Donation;
import com.hemoflow.entity.Role;
import com.hemoflow.entity.User;
import com.hemoflow.exception.ApiException;
import com.hemoflow.repository.AppointmentRepository;
import com.hemoflow.repository.DonationRepository;
import com.hemoflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DonorService {

    public static final int WAITING_PERIOD_DAYS = 90;

    private final UserRepository userRepository;
    private final DonationRepository donationRepository;
    private final AppointmentRepository appointmentRepository;
    private final BloodCompatibilityUtil bloodCompatibilityUtil;

    @Transactional(readOnly = true)
    public DonorProfileResponse getProfile(Long donorId) {
        User donor = getDonorOrThrow(donorId);
        List<Donation> donations = donationRepository.findByDonorIdOrderByDonationDateDesc(donorId);
        double hemoglobin = donations.isEmpty() ? 14.2 : donations.get(0).getHemoglobinLevel();

        return DonorProfileResponse.builder()
                .id(donor.getId())
                .donorCode(String.format("HF-DNR-%04d", donor.getId()))
                .fullName(donor.getFullName())
                .email(donor.getEmail())
                .bloodGroup(donor.getBloodGroup())
                .hemoglobinLevel(hemoglobin)
                .bloodPressure("118/76 mmHg")
                .pulseBpm(72)
                .activeStatus("ACTIVE")
                .totalDonations((long) donations.size())
                .build();
    }

    @Transactional(readOnly = true)
    public DonorHistoryResponse getHistory(Long donorId) {
        getDonorOrThrow(donorId);
        List<Donation> donations = donationRepository.findByDonorIdOrderByDonationDateDesc(donorId);

        int totalVolumeMl = donations.stream().mapToInt(Donation::getVolumeMl).sum();
        double totalLiters = Math.round((totalVolumeMl / 1000.0) * 100.0) / 100.0;

        String tier;
        double nextMilestone;
        if (totalLiters >= 4.5) {
            tier = "Platinum Lifesaver";
            nextMilestone = 6.0;
        } else if (totalLiters >= 2.0) {
            tier = "Crimson Guardian";
            nextMilestone = 4.5;
        } else if (totalLiters >= 0.9) {
            tier = "Silver Pulse";
            nextMilestone = 2.0;
        } else {
            tier = "First Responder";
            nextMilestone = 0.9;
        }

        List<DonationItemDto> items = donations.stream()
                .map(d -> DonationItemDto.builder()
                        .id(d.getId())
                        .donationDate(d.getDonationDate())
                        .location(d.getLocation())
                        .volumeMl(d.getVolumeMl())
                        .hemoglobinLevel(d.getHemoglobinLevel())
                        .status(d.getStatus())
                        .build())
                .toList();

        return DonorHistoryResponse.builder()
                .donorId(donorId)
                .totalDonations(donations.size())
                .totalVolumeMl(totalVolumeMl)
                .totalLiters(totalLiters)
                .milestoneTier(tier)
                .nextMilestoneLiters(nextMilestone)
                .donations(items)
                .build();
    }

    @Transactional(readOnly = true)
    public EligibilityResponse getEligibility(Long donorId) {
        return calculateEligibility(donorId, LocalDate.now());
    }

    @Transactional(readOnly = true)
    public EligibilityResponse calculateEligibility(Long donorId, LocalDate referenceDate) {
        getDonorOrThrow(donorId);
        List<Donation> donations = donationRepository.findByDonorIdOrderByDonationDateDesc(donorId);

        List<String> checklist = List.of(
                "Minimum 90-day recovery interval completed since last whole blood donation",
                "Hemoglobin screening verified at >= 12.5 g/dL clinical threshold",
                "Hydrated with at least 500 mL of water within 2 hours prior to arrival",
                "Iron-rich meal consumed and 7+ hours of restorative sleep completed",
                "Afebrile and free of acute infection or antibiotic therapy in past 7 days"
        );

        if (donations.isEmpty()) {
            return EligibilityResponse.builder()
                    .donorId(donorId)
                    .eligible(true)
                    .waitingPeriodDays(WAITING_PERIOD_DAYS)
                    .daysElapsed(WAITING_PERIOD_DAYS)
                    .daysRemaining(0)
                    .lastDonationDate(null)
                    .nextEligibleDate(referenceDate)
                    .latestHemoglobin(14.2)
                    .checklist(checklist)
                    .build();
        }

        Donation latest = donations.get(0);
        LocalDate lastDate = latest.getDonationDate();
        LocalDate nextEligibleDate = lastDate.plusDays(WAITING_PERIOD_DAYS);
        long rawRemaining = ChronoUnit.DAYS.between(referenceDate, nextEligibleDate);
        long daysRemaining = Math.max(0L, rawRemaining);
        long rawElapsed = ChronoUnit.DAYS.between(lastDate, referenceDate);
        long daysElapsed = Math.min(WAITING_PERIOD_DAYS, Math.max(0L, rawElapsed));

        return EligibilityResponse.builder()
                .donorId(donorId)
                .eligible(daysRemaining == 0)
                .waitingPeriodDays(WAITING_PERIOD_DAYS)
                .daysElapsed(daysElapsed)
                .daysRemaining(daysRemaining)
                .lastDonationDate(lastDate)
                .nextEligibleDate(daysRemaining == 0 ? referenceDate : nextEligibleDate)
                .latestHemoglobin(latest.getHemoglobinLevel())
                .checklist(checklist)
                .build();
    }

    @Transactional
    public AppointmentResponse scheduleAppointment(Long donorId, ScheduleAppointmentRequest request) {
        User donor = getDonorOrThrow(donorId);
        Appointment appointment = Appointment.builder()
                .donor(donor)
                .centerName(request.getCenterName().trim())
                .appointmentDate(request.getAppointmentDate())
                .timeSlot(request.getTimeSlot().trim())
                .donationType(request.getDonationType().trim())
                .status("SCHEDULED")
                .build();

        Appointment saved = appointmentRepository.save(appointment);
        return toAppointmentResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> getAppointments(Long donorId) {
        getDonorOrThrow(donorId);
        return appointmentRepository.findByDonorIdOrderByAppointmentDateAsc(donorId).stream()
                .map(this::toAppointmentResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CrossMatchMatrixResponse getCrossMatch(Long donorId) {
        getDonorOrThrow(donorId);
        return bloodCompatibilityUtil.buildMatrixResponse();
    }

    private User getDonorOrThrow(Long donorId) {
        User user = userRepository.findById(donorId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Donor record not found"));
        if (user.getRole() != Role.DONOR) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "User is not registered as a donor");
        }
        return user;
    }

    private AppointmentResponse toAppointmentResponse(Appointment appointment) {
        return AppointmentResponse.builder()
                .id(appointment.getId())
                .donorId(appointment.getDonor().getId())
                .centerName(appointment.getCenterName())
                .appointmentDate(appointment.getAppointmentDate())
                .timeSlot(appointment.getTimeSlot())
                .donationType(appointment.getDonationType())
                .status(appointment.getStatus())
                .build();
    }
}
