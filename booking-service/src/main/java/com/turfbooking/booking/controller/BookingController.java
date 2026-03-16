package com.turfbooking.booking.controller;

import com.turfbooking.booking.dto.BookingRequest;
import com.turfbooking.booking.dto.BookingResponse;
import com.turfbooking.booking.service.BookingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
@Tag(name = "Booking", description = "Booking management APIs")
public class BookingController {

    private final BookingService bookingService;

    @PostMapping
    @Operation(summary = "Create a new booking (USER)")
    public ResponseEntity<BookingResponse> createBooking(
            @Valid @RequestBody BookingRequest request,
            @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingService.createBooking(request, userId));
    }

    @PutMapping("/{bookingId}/cancel")
    @Operation(summary = "Cancel a booking (USER)")
    public ResponseEntity<BookingResponse> cancelBooking(
            @PathVariable Long bookingId,
            @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        return ResponseEntity.ok(bookingService.cancelBooking(bookingId, userId));
    }

    @PutMapping("/{bookingId}/accept")
    @Operation(summary = "Accept a booking (TURF_OWNER)")
    public ResponseEntity<BookingResponse> acceptBooking(
            @PathVariable Long bookingId,
            @RequestHeader(value = "X-User-Id", required = false) Long ownerId) {
        return ResponseEntity.ok(bookingService.acceptBooking(bookingId, ownerId));
    }

    @PutMapping("/{bookingId}/reject")
    @Operation(summary = "Reject a booking (TURF_OWNER)")
    public ResponseEntity<BookingResponse> rejectBooking(
            @PathVariable Long bookingId,
            @RequestHeader(value = "X-User-Id", required = false) Long ownerId) {
        return ResponseEntity.ok(bookingService.rejectBooking(bookingId, ownerId));
    }

    @GetMapping("/history")
    @Operation(summary = "Get booking history for current user")
    public ResponseEntity<List<BookingResponse>> getUserBookings(
            @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        return ResponseEntity.ok(bookingService.getUserBookings(userId));
    }

    @GetMapping("/owner")
    @Operation(summary = "Get bookings for turf owner")
    public ResponseEntity<List<BookingResponse>> getOwnerBookings(
            @RequestHeader(value = "X-User-Id", required = false) Long ownerId) {
        return ResponseEntity.ok(bookingService.getOwnerBookings(ownerId));
    }

    @GetMapping("/turf/{turfId}")
    @Operation(summary = "Get bookings for a specific turf")
    public ResponseEntity<List<BookingResponse>> getTurfBookings(@PathVariable Long turfId) {
        return ResponseEntity.ok(bookingService.getTurfBookings(turfId));
    }

    @GetMapping("/admin/all")
    @Operation(summary = "Get all bookings (ADMIN)")
    public ResponseEntity<List<BookingResponse>> getAllBookings() {
        return ResponseEntity.ok(bookingService.getAllBookings());
    }
}
