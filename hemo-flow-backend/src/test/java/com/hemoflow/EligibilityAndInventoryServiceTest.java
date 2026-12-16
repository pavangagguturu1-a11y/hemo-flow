package com.hemoflow;

import com.hemoflow.dto.BloodInventoryItemDto;
import com.hemoflow.dto.CreateDispatchRequest;
import com.hemoflow.dto.EligibilityResponse;
import com.hemoflow.dto.InventorySummaryResponse;
import com.hemoflow.dto.RegisterRequest;
import com.hemoflow.entity.User;
import com.hemoflow.repository.UserRepository;
import com.hemoflow.service.AuthService;
import com.hemoflow.service.DoctorService;
import com.hemoflow.service.DonorService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class EligibilityAndInventoryServiceTest {

    @Autowired
    private DonorService donorService;

    @Autowired
    private DoctorService doctorService;

    @Autowired
    private AuthService authService;

    @Autowired
    private UserRepository userRepository;

    @Test
    void seededDonorEnforcesNinetyDayWaitingPeriodFromLastDonation() {
        User vishal = userRepository.findByEmailIgnoreCase("vishal@hemoflow.org")
                .orElseThrow();

        var history = donorService.getHistory(vishal.getId());
        assertThat(history.getTotalDonations()).isEqualTo(4);
        assertThat(history.getTotalLiters()).isEqualTo(1.8);

        EligibilityResponse current = donorService.getEligibility(vishal.getId());
        assertThat(current.getWaitingPeriodDays()).isEqualTo(90);
        assertThat(current.getLastDonationDate()).isNotNull();
        assertThat(current.isEligible()).isFalse();
        assertThat(current.getDaysRemaining()).isEqualTo(14);
        assertThat(current.getDaysElapsed()).isEqualTo(76);

        LocalDate day89 = current.getLastDonationDate().plusDays(89);
        EligibilityResponse almostEligible = donorService.calculateEligibility(vishal.getId(), day89);
        assertThat(almostEligible.isEligible()).isFalse();
        assertThat(almostEligible.getDaysRemaining()).isEqualTo(1);

        LocalDate day90 = current.getLastDonationDate().plusDays(90);
        EligibilityResponse nowEligible = donorService.calculateEligibility(vishal.getId(), day90);
        assertThat(nowEligible.isEligible()).isTrue();
        assertThat(nowEligible.getDaysRemaining()).isEqualTo(0);
    }

    @Test
    void newlyRegisteredDonorWithoutHistoryIsImmediatelyEligible() {
        RegisterRequest req = new RegisterRequest();
        req.setFullName("Jordan Lee");
        req.setEmail("jordan.lee@hemoflow.org");
        req.setPassword("DonorTest@2026");
        req.setBloodGroup("A+");

        var auth = authService.register(req);
        EligibilityResponse eligibility = donorService.getEligibility(auth.getId());

        assertThat(eligibility.isEligible()).isTrue();
        assertThat(eligibility.getDaysRemaining()).isEqualTo(0);
        assertThat(eligibility.getLastDonationDate()).isNull();
    }

    @Test
    void inventoryTracksElevatedONegativeReserveAndEnforces1800MlCriticalThreshold() {
        InventorySummaryResponse summary = doctorService.getInventory();

        assertThat(summary.getItems()).hasSize(8);
        assertThat(summary.getCriticalThresholdMl()).isEqualTo(1800);
        assertThat(summary.getCriticalCount()).isEqualTo(0);

        BloodInventoryItemDto oNeg = summary.getItems().stream()
                .filter(i -> i.getBloodGroup().equals("O-"))
                .findFirst()
                .orElseThrow();
        assertThat(oNeg.getUnitsMl()).isEqualTo(2500);
        assertThat(oNeg.getStatus()).isEqualTo("STABLE");
        assertThat(oNeg.isCritical()).isFalse();

        assertThat(summary.getItems())
                .allSatisfy(item -> {
                    assertThat(item.getUnitsMl()).isGreaterThanOrEqualTo(1800);
                    assertThat(item.getStatus()).isEqualTo("STABLE");
                    assertThat(item.isCritical()).isFalse();
                });

        CreateDispatchRequest emergencyDispatch = new CreateDispatchRequest();
        emergencyDispatch.setHospitalName("Rajiv Gandhi Government General Hospital");
        emergencyDispatch.setBloodGroup("O-");
        emergencyDispatch.setUnitsMl(800);
        emergencyDispatch.setEtaMinutes(12);
        doctorService.createDispatch(emergencyDispatch);

        InventorySummaryResponse updated = doctorService.getInventory();
        assertThat(updated.getCriticalCount()).isEqualTo(1);
        BloodInventoryItemDto updatedONeg = updated.getItems().stream()
                .filter(i -> i.getBloodGroup().equals("O-"))
                .findFirst()
                .orElseThrow();
        assertThat(updatedONeg.getUnitsMl()).isEqualTo(1700);
        assertThat(updatedONeg.getStatus()).isEqualTo("CRITICAL");
        assertThat(updatedONeg.isCritical()).isTrue();
    }
}
