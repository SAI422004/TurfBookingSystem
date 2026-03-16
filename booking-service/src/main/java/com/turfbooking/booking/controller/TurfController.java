package com.turfbooking.booking.controller;

import com.turfbooking.booking.dto.*;
import com.turfbooking.booking.service.SlotService;
import com.turfbooking.booking.service.TurfService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/turfs")
@RequiredArgsConstructor
@Tag(name = "Turf Management", description = "Turf CRUD and slot management APIs")
public class TurfController {

    private final TurfService turfService;
    private final SlotService slotService;

    @PostMapping
    @Operation(summary = "Create a new turf (TURF_OWNER)")
    public ResponseEntity<TurfResponse> createTurf(
            @Valid @RequestBody TurfRequest request,
            @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        return ResponseEntity.status(HttpStatus.CREATED).body(turfService.createTurf(request, userId));
    }

    @GetMapping
    @Operation(summary = "Get all active turfs")
    public ResponseEntity<List<TurfResponse>> getAllTurfs() {
        return ResponseEntity.ok(turfService.getAllTurfs());
    }

    @GetMapping("/{turfId}")
    @Operation(summary = "Get turf by ID")
    public ResponseEntity<TurfResponse> getTurf(@PathVariable Long turfId) {
        return ResponseEntity.ok(turfService.getTurfById(turfId));
    }

    @GetMapping("/owner")
    @Operation(summary = "Get turfs by current owner")
    public ResponseEntity<List<TurfResponse>> getOwnerTurfs(
            @RequestHeader(value = "X-User-Id", required = false) Long ownerId) {
        return ResponseEntity.ok(turfService.getTurfsByOwner(ownerId));
    }

    @GetMapping("/sport/{sportType}")
    @Operation(summary = "Get turfs by sport type")
    public ResponseEntity<List<TurfResponse>> getTurfsBySport(@PathVariable String sportType) {
        return ResponseEntity.ok(turfService.getTurfsBySport(sportType));
    }

    @PutMapping("/{turfId}")
    @Operation(summary = "Update turf (TURF_OWNER)")
    public ResponseEntity<TurfResponse> updateTurf(
            @PathVariable Long turfId,
            @Valid @RequestBody TurfRequest request,
            @RequestHeader(value = "X-User-Id", required = false) Long ownerId) {
        return ResponseEntity.ok(turfService.updateTurf(turfId, request, ownerId));
    }

    @DeleteMapping("/{turfId}")
    @Operation(summary = "Deactivate turf (TURF_OWNER)")
    public ResponseEntity<Void> deactivateTurf(
            @PathVariable Long turfId,
            @RequestHeader(value = "X-User-Id", required = false) Long ownerId) {
        turfService.deactivateTurf(turfId, ownerId);
        return ResponseEntity.noContent().build();
    }

    // ----- Slot Endpoints -----

    @PostMapping("/{turfId}/slots")
    @Operation(summary = "Create a slot for a turf (TURF_OWNER)")
    public ResponseEntity<SlotResponse> createSlot(
            @PathVariable Long turfId,
            @Valid @RequestBody SlotRequest request,
            @RequestHeader(value = "X-User-Id", required = false) Long ownerId) {
        return ResponseEntity.status(HttpStatus.CREATED).body(slotService.createSlot(turfId, request, ownerId));
    }

    @PostMapping("/{turfId}/slots/bulk")
    @Operation(summary = "Create multiple slots for a turf (TURF_OWNER)")
    public ResponseEntity<List<SlotResponse>> createBulkSlots(
            @PathVariable Long turfId,
            @Valid @RequestBody List<SlotRequest> requests,
            @RequestHeader(value = "X-User-Id", required = false) Long ownerId) {
        return ResponseEntity.status(HttpStatus.CREATED).body(slotService.createBulkSlots(turfId, requests, ownerId));
    }

    @GetMapping("/{turfId}/slots")
    @Operation(summary = "Get slots for a turf")
    public ResponseEntity<List<SlotResponse>> getSlots(
            @PathVariable Long turfId,
            @RequestParam(required = false) LocalDate date) {
        return ResponseEntity.ok(slotService.getSlots(turfId, date));
    }

    @GetMapping("/{turfId}/slots/available")
    @Operation(summary = "Get available slots for a turf on a given date")
    public ResponseEntity<List<SlotResponse>> getAvailableSlots(
            @PathVariable Long turfId,
            @RequestParam LocalDate date) {
        return ResponseEntity.ok(slotService.getAvailableSlots(turfId, date));
    }
}
