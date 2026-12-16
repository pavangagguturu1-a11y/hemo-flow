package com.hemoflow.controller;

import com.hemoflow.dto.*;
import com.hemoflow.exception.ApiException;
import com.hemoflow.security.UserPrincipal;
import com.hemoflow.service.DonorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/donor")
@RequiredArgsConstructor
public class DonorController {

    private final DonorService donorService;

    @GetMapping("/{id}/profile")
    public ResponseEntity<DonorProfileResponse> getProfile(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        verifyDonorOwnership(id, principal);
        return ResponseEntity.ok(donorService.getProfile(id));
    }

    @GetMapping("/{id}/history")
    public ResponseEntity<DonorHistoryResponse> getHistory(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        verifyDonorOwnership(id, principal);
        return ResponseEntity.ok(donorService.getHistory(id));
    }

    @GetMapping("/{id}/eligibility")
    public ResponseEntity<EligibilityResponse> getEligibility(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        verifyDonorOwnership(id, principal);
        return ResponseEntity.ok(donorService.getEligibility(id));
    }

    @PostMapping("/{id}/schedule")
    public ResponseEntity<AppointmentResponse> scheduleAppointment(
            @PathVariable Long id,
            @Valid @RequestBody ScheduleAppointmentRequest request,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        verifyDonorOwnership(id, principal);
        return ResponseEntity.status(HttpStatus.CREATED).body(donorService.scheduleAppointment(id, request));
    }

    @GetMapping("/{id}/appointments")
    public ResponseEntity<List<AppointmentResponse>> getAppointments(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        verifyDonorOwnership(id, principal);
        return ResponseEntity.ok(donorService.getAppointments(id));
    }

    @GetMapping("/{id}/cross-match")
    public ResponseEntity<CrossMatchMatrixResponse> getCrossMatch(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        verifyDonorOwnership(id, principal);
        return ResponseEntity.ok(donorService.getCrossMatch(id));
    }

    private void verifyDonorOwnership(Long requestedId, UserPrincipal principal) {
        if (principal != null && principal.getUserId() != null && !principal.getUserId().equals(requestedId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access restricted to authenticated donor profile");
        }
    }
}
