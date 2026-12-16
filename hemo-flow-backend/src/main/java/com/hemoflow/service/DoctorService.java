package com.hemoflow.service;

import com.hemoflow.dto.*;
import com.hemoflow.entity.BloodInventory;
import com.hemoflow.entity.DispatchLog;
import com.hemoflow.entity.Donation;
import com.hemoflow.entity.Role;
import com.hemoflow.entity.User;
import com.hemoflow.exception.ApiException;
import com.hemoflow.repository.BloodInventoryRepository;
import com.hemoflow.repository.DispatchLogRepository;
import com.hemoflow.repository.DonationRepository;
import com.hemoflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class DoctorService {

    public static final int CRITICAL_THRESHOLD_ML = 1800;

    private final BloodInventoryRepository inventoryRepository;
    private final UserRepository userRepository;
    private final DonationRepository donationRepository;
    private final DispatchLogRepository dispatchLogRepository;
    private final BloodCompatibilityUtil bloodCompatibilityUtil;

    @Transactional(readOnly = true)
    public InventorySummaryResponse getInventory() {
        List<String> order = BloodCompatibilityUtil.BLOOD_GROUPS;
        List<BloodInventory> all = inventoryRepository.findAll();

        List<BloodInventoryItemDto> items = all.stream()
                .sorted(Comparator.comparingInt(item -> {
                    int idx = order.indexOf(item.getBloodGroup());
                    return idx == -1 ? Integer.MAX_VALUE : idx;
                }))
                .map(item -> {
                    boolean critical = item.getUnitsMl() < CRITICAL_THRESHOLD_ML;
                    return BloodInventoryItemDto.builder()
                            .bloodGroup(item.getBloodGroup())
                            .unitsMl(item.getUnitsMl())
                            .status(critical ? "CRITICAL" : "STABLE")
                            .critical(critical)
                            .storageTempC(item.getStorageTempC())
                            .expiryDaysLeft(item.getExpiryDaysLeft())
                            .build();
                })
                .toList();

        int totalVolume = items.stream().mapToInt(BloodInventoryItemDto::getUnitsMl).sum();
        long criticalCount = items.stream().filter(BloodInventoryItemDto::isCritical).count();

        return InventorySummaryResponse.builder()
                .items(items)
                .totalVolumeMl(totalVolume)
                .criticalCount(criticalCount)
                .criticalThresholdMl(CRITICAL_THRESHOLD_ML)
                .build();
    }

    @Transactional(readOnly = true)
    public List<DonorRegistryItemDto> getDonors(String search, String bloodGroup) {
        List<User> donors = userRepository.findByRoleOrderByFullNameAsc(Role.DONOR);
        String q = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        String bg = bloodGroup == null ? "" : bloodGroup.trim().toUpperCase(Locale.ROOT);
        LocalDate today = LocalDate.now();

        return donors.stream()
                .filter(d -> bg.isEmpty() || bg.equals("ALL") || d.getBloodGroup().equalsIgnoreCase(bg))
                .filter(d -> q.isEmpty()
                        || d.getFullName().toLowerCase(Locale.ROOT).contains(q)
                        || d.getEmail().toLowerCase(Locale.ROOT).contains(q)
                        || d.getBloodGroup().toLowerCase(Locale.ROOT).contains(q))
                .map(d -> {
                    List<Donation> history = donationRepository.findByDonorIdOrderByDonationDateDesc(d.getId());
                    LocalDate lastDate = history.isEmpty() ? null : history.get(0).getDonationDate();
                    long daysRemaining = 0;
                    if (lastDate != null) {
                        long raw = ChronoUnit.DAYS.between(today, lastDate.plusDays(DonorService.WAITING_PERIOD_DAYS));
                        daysRemaining = Math.max(0L, raw);
                    }
                    boolean eligible = daysRemaining == 0;
                    return DonorRegistryItemDto.builder()
                            .id(d.getId())
                            .donorCode(String.format("HF-DNR-%04d", d.getId()))
                            .fullName(d.getFullName())
                            .email(d.getEmail())
                            .bloodGroup(d.getBloodGroup())
                            .totalDonations((long) history.size())
                            .lastDonationDate(lastDate)
                            .eligibleNow(eligible)
                            .daysUntilEligible(daysRemaining)
                            .status(eligible ? "ELIGIBLE" : "RECOVERY")
                            .build();
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public List<DispatchLogDto> getDispatchLogs() {
        return dispatchLogRepository.findAllByOrderByDispatchedAtDesc().stream()
                .map(this::toDispatchDto)
                .toList();
    }

    @Transactional
    public DispatchLogDto createDispatch(CreateDispatchRequest request) {
        String bg = request.getBloodGroup().trim().toUpperCase(Locale.ROOT);
        Optional<BloodInventory> inventoryOpt = inventoryRepository.findById(bg);
        if (inventoryOpt.isPresent()) {
            BloodInventory inv = inventoryOpt.get();
            if (inv.getUnitsMl() < request.getUnitsMl()) {
                throw new ApiException(HttpStatus.BAD_REQUEST,
                        "Insufficient reserves for " + bg + " (" + inv.getUnitsMl() + " mL available)");
            }
            int updatedUnits = inv.getUnitsMl() - request.getUnitsMl();
            inv.setUnitsMl(updatedUnits);
            inv.setStatus(updatedUnits < CRITICAL_THRESHOLD_ML ? "CRITICAL" : "STABLE");
            inventoryRepository.save(inv);
        }

        DispatchLog log = DispatchLog.builder()
                .hospitalName(request.getHospitalName().trim())
                .bloodGroup(bg)
                .unitsMl(request.getUnitsMl())
                .etaMinutes(request.getEtaMinutes())
                .status("IN_TRANSIT")
                .dispatchedAt(LocalDateTime.now())
                .build();

        return toDispatchDto(dispatchLogRepository.save(log));
    }

    @Transactional(readOnly = true)
    public TelemetryResponse getTelemetry() {
        List<TelemetryResponse.StorageChamberDto> chambers = List.of(
                TelemetryResponse.StorageChamberDto.builder()
                        .chamberId("VAULT-A1")
                        .name("Primary RBC Cold Vault A1")
                        .temperatureC(3.2)
                        .targetMinC(2.0)
                        .targetMaxC(6.0)
                        .humidityPercent(44.2)
                        .status("OPTIMAL")
                        .storedComponent("Packed Red Blood Cells (O-, O+, A-)")
                        .build(),
                TelemetryResponse.StorageChamberDto.builder()
                        .chamberId("VAULT-B2")
                        .name("Cryo-Safe Reserve Vault B2")
                        .temperatureC(3.6)
                        .targetMinC(2.0)
                        .targetMaxC(6.0)
                        .humidityPercent(45.8)
                        .status("OPTIMAL")
                        .storedComponent("Packed Red Blood Cells (A+, B-, B+)")
                        .build(),
                TelemetryResponse.StorageChamberDto.builder()
                        .chamberId("VAULT-C3")
                        .name("Rapid Dispatch Isolation Unit C3")
                        .temperatureC(4.0)
                        .targetMinC(2.0)
                        .targetMaxC(6.0)
                        .humidityPercent(43.5)
                        .status("CALIBRATED")
                        .storedComponent("AB-, AB+ & Cross-Matched Emergency Packs")
                        .build()
        );

        List<TelemetryResponse.ShelfAlarmDto> alarms = new ArrayList<>();
        inventoryRepository.findAll().stream()
                .filter(inv -> inv.getUnitsMl() < CRITICAL_THRESHOLD_ML)
                .forEach(inv -> alarms.add(TelemetryResponse.ShelfAlarmDto.builder()
                        .alarmId("ALM-" + inv.getBloodGroup().replace("+", "P").replace("-", "N"))
                        .shelfCode("SHELF-" + inv.getBloodGroup())
                        .severity("CRITICAL")
                        .message(inv.getBloodGroup() + " reserve at " + inv.getUnitsMl() + " mL (below " + CRITICAL_THRESHOLD_ML + " mL threshold)")
                        .timestamp("Active Monitoring")
                        .build()));

        alarms.add(TelemetryResponse.ShelfAlarmDto.builder()
                .alarmId("ALM-TEMP-01")
                .shelfCode("VAULT-A1")
                .severity("NOMINAL")
                .message("Thermal seal verified at +3.2°C within +2.0°C to +6.0°C clinical band")
                .timestamp("2 min ago")
                .build());
        alarms.add(TelemetryResponse.ShelfAlarmDto.builder()
                .alarmId("ALM-TEMP-03")
                .shelfCode("VAULT-C3")
                .severity("NOMINAL")
                .message("Rapid Dispatch Compressor stabilized at +4.0°C (Humidity 43.5%)")
                .timestamp("5 min ago")
                .build());

        List<TelemetryResponse.TelemetrySeriesPointDto> series = List.of(
                TelemetryResponse.TelemetrySeriesPointDto.builder().time("00:00").primaryVaultC(3.3).plasmaBankC(3.7).humidityPercent(44.0).build(),
                TelemetryResponse.TelemetrySeriesPointDto.builder().time("04:00").primaryVaultC(3.2).plasmaBankC(3.6).humidityPercent(44.5).build(),
                TelemetryResponse.TelemetrySeriesPointDto.builder().time("08:00").primaryVaultC(3.4).plasmaBankC(3.8).humidityPercent(45.1).build(),
                TelemetryResponse.TelemetrySeriesPointDto.builder().time("12:00").primaryVaultC(3.2).plasmaBankC(3.9).humidityPercent(44.2).build(),
                TelemetryResponse.TelemetrySeriesPointDto.builder().time("16:00").primaryVaultC(3.3).plasmaBankC(4.0).humidityPercent(43.8).build(),
                TelemetryResponse.TelemetrySeriesPointDto.builder().time("20:00").primaryVaultC(3.2).plasmaBankC(3.8).humidityPercent(44.2).build()
        );

        return TelemetryResponse.builder()
                .chambers(chambers)
                .alarms(alarms)
                .hourlySeries(series)
                .build();
    }

    @Transactional(readOnly = true)
    public CrossMatchMatrixResponse getCrossMatch() {
        return bloodCompatibilityUtil.buildMatrixResponse();
    }

    private DispatchLogDto toDispatchDto(DispatchLog log) {
        return DispatchLogDto.builder()
                .id(log.getId())
                .hospitalName(log.getHospitalName())
                .bloodGroup(log.getBloodGroup())
                .unitsMl(log.getUnitsMl())
                .etaMinutes(log.getEtaMinutes())
                .status(log.getStatus())
                .dispatchedAt(log.getDispatchedAt())
                .build();
    }
}
