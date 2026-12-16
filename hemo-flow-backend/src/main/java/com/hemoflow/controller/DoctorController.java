package com.hemoflow.controller;

import com.hemoflow.dto.*;
import com.hemoflow.service.DoctorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/doctor")
@RequiredArgsConstructor
public class DoctorController {

    private final DoctorService doctorService;

    @GetMapping("/inventory")
    public ResponseEntity<InventorySummaryResponse> getInventory() {
        return ResponseEntity.ok(doctorService.getInventory());
    }

    @GetMapping("/donors")
    public ResponseEntity<List<DonorRegistryItemDto>> getDonors(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String bloodGroup
    ) {
        return ResponseEntity.ok(doctorService.getDonors(search, bloodGroup));
    }

    @GetMapping("/dispatch")
    public ResponseEntity<List<DispatchLogDto>> getDispatchLogs() {
        return ResponseEntity.ok(doctorService.getDispatchLogs());
    }

    @PostMapping("/dispatch")
    public ResponseEntity<DispatchLogDto> createDispatch(@Valid @RequestBody CreateDispatchRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(doctorService.createDispatch(request));
    }

    @GetMapping("/telemetry")
    public ResponseEntity<TelemetryResponse> getTelemetry() {
        return ResponseEntity.ok(doctorService.getTelemetry());
    }

    @GetMapping("/cross-match")
    public ResponseEntity<CrossMatchMatrixResponse> getCrossMatch() {
        return ResponseEntity.ok(doctorService.getCrossMatch());
    }
}
