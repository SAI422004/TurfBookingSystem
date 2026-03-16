package com.turfbooking.booking.service;

import com.turfbooking.booking.dto.*;
import com.turfbooking.booking.entity.*;
import com.turfbooking.booking.exception.ApiException;
import com.turfbooking.booking.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class BookingService {

    private final BookingRepository bookingRepository;
    private final TurfRepository turfRepository;
    private final SlotRepository slotRepository;
    private final SlotLockService slotLockService;
    private final BookingEventPublisher eventPublisher;
    private final WebClient paymentWebClient;

    @Transactional
    public BookingResponse createBooking(BookingRequest request, Long userId) {
        Long slotId = request.getSlotId();

        // 1. Acquire Redis lock
        if (!slotLockService.acquireLock(slotId)) {
            throw new ApiException("Slot is currently being processed. Please try again.", HttpStatus.CONFLICT);
        }

        try {
            // 2. Validate turf and slot
            Turf turf = turfRepository.findById(request.getTurfId())
                    .orElseThrow(() -> new ApiException("Turf not found", HttpStatus.NOT_FOUND));

            Slot slot = slotRepository.findById(slotId)
                    .orElseThrow(() -> new ApiException("Slot not found", HttpStatus.NOT_FOUND));

            if (!slot.getIsAvailable()) {
                throw new ApiException("Slot is not available", HttpStatus.BAD_REQUEST);
            }

            // 3. Check for conflicting bookings (same user, same time slot)
            List<Booking> conflicts = bookingRepository.findConflictingBookings(
                    userId, slot.getDate(), slot.getStartTime());
            if (!conflicts.isEmpty()) {
                throw new ApiException("You already have a booking at this time slot", HttpStatus.CONFLICT);
            }

            // 4. Check max players
            int currentPlayers = bookingRepository.countPlayersForSlot(slotId);
            int requestedPlayers = request.getPlayersJoined() != null ? request.getPlayersJoined() : 1;
            if (currentPlayers + requestedPlayers > turf.getMaxPlayers()) {
                throw new ApiException("Not enough spots available. Current: " + currentPlayers +
                        ", Max: " + turf.getMaxPlayers(), HttpStatus.BAD_REQUEST);
            }

            // 5. Calculate price
            BigDecimal totalPrice = turf.getPricePerPerson().multiply(BigDecimal.valueOf(requestedPlayers));

            // 6. Process payment via Payment Service
            PaymentRequest paymentRequest = PaymentRequest.builder()
                    .userId(userId)
                    .amount(totalPrice)
                    .description("Booking for " + turf.getName() + " on " + slot.getDate())
                    .referenceId("BOOK-" + System.currentTimeMillis())
                    .build();

            PaymentResponse paymentResponse;
            try {
                paymentResponse = paymentWebClient.post()
                        .uri("/api/payment/process")
                        .bodyValue(paymentRequest)
                        .retrieve()
                        .bodyToMono(PaymentResponse.class)
                        .block();
            } catch (Exception e) {
                log.error("Payment service error: {}", e.getMessage());
                throw new ApiException("Payment service unavailable. Please try again later.", HttpStatus.SERVICE_UNAVAILABLE);
            }

            if (paymentResponse == null || !paymentResponse.isSuccess()) {
                String msg = paymentResponse != null ? paymentResponse.getMessage() : "Payment failed";
                throw new ApiException(msg, HttpStatus.PAYMENT_REQUIRED);
            }

            // 7. Create booking
            Booking booking = Booking.builder()
                    .turf(turf)
                    .slot(slot)
                    .userId(userId)
                    .playersJoined(requestedPlayers)
                    .status(BookingStatus.PENDING)
                    .totalPrice(totalPrice)
                    .bookingDate(request.getBookingDate())
                    .build();

            Booking saved = bookingRepository.save(booking);

            // 8. Update slot if max capacity reached
            if (currentPlayers + requestedPlayers >= turf.getMaxPlayers()) {
                slot.setIsAvailable(false);
                slotRepository.save(slot);
            }

            // 9. Publish event
            Map<String, Object> event = new HashMap<>();
            event.put("bookingId", saved.getBookingId());
            event.put("userId", userId);
            event.put("turfName", turf.getName());
            event.put("slotDate", slot.getDate().toString());
            event.put("slotStartTime", slot.getStartTime().toString());
            event.put("slotEndTime", slot.getEndTime().toString());
            event.put("totalPrice", totalPrice);
            event.put("playersJoined", requestedPlayers);
            eventPublisher.publishBookingCreated(event);

            log.info("Booking created: {} for user: {}", saved.getBookingId(), userId);
            return mapToResponse(saved);

        } finally {
            // 10. Release lock
            slotLockService.releaseLock(slotId);
        }
    }

    @Transactional
    public BookingResponse cancelBooking(Long bookingId, Long userId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ApiException("Booking not found", HttpStatus.NOT_FOUND));

        if (!booking.getUserId().equals(userId)) {
            throw new ApiException("Not authorized to cancel this booking", HttpStatus.FORBIDDEN);
        }

        if (booking.getStatus() == BookingStatus.CANCELLED || booking.getStatus() == BookingStatus.AUTO_CANCELLED) {
            throw new ApiException("Booking is already cancelled", HttpStatus.BAD_REQUEST);
        }

        // Check if cancellation is allowed (1 hour before slot start)
        LocalDateTime slotStart = LocalDateTime.of(booking.getSlot().getDate(), booking.getSlot().getStartTime());
        if (LocalDateTime.now().plusHours(1).isAfter(slotStart)) {
            throw new ApiException("Cannot cancel booking less than 1 hour before slot start", HttpStatus.BAD_REQUEST);
        }

        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);

        // Re-open slot
        Slot slot = booking.getSlot();
        slot.setIsAvailable(true);
        slotRepository.save(slot);

        // Process refund
        processRefund(booking);

        // Publish event
        Map<String, Object> event = new HashMap<>();
        event.put("bookingId", booking.getBookingId());
        event.put("userId", userId);
        event.put("turfName", booking.getTurf().getName());
        event.put("refundAmount", booking.getTotalPrice());
        eventPublisher.publishBookingCancelled(event);

        return mapToResponse(booking);
    }

    @Transactional
    public BookingResponse acceptBooking(Long bookingId, Long ownerId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ApiException("Booking not found", HttpStatus.NOT_FOUND));

        if (!booking.getTurf().getOwnerId().equals(ownerId)) {
            throw new ApiException("Not authorized", HttpStatus.FORBIDDEN);
        }

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new ApiException("Only pending bookings can be accepted", HttpStatus.BAD_REQUEST);
        }

        booking.setStatus(BookingStatus.CONFIRMED);
        bookingRepository.save(booking);

        Map<String, Object> event = new HashMap<>();
        event.put("bookingId", booking.getBookingId());
        event.put("userId", booking.getUserId());
        event.put("turfName", booking.getTurf().getName());
        event.put("status", "CONFIRMED");
        eventPublisher.publishBookingCreated(event);

        return mapToResponse(booking);
    }

    @Transactional
    public BookingResponse rejectBooking(Long bookingId, Long ownerId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ApiException("Booking not found", HttpStatus.NOT_FOUND));

        if (!booking.getTurf().getOwnerId().equals(ownerId)) {
            throw new ApiException("Not authorized", HttpStatus.FORBIDDEN);
        }

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new ApiException("Only pending bookings can be rejected", HttpStatus.BAD_REQUEST);
        }

        booking.setStatus(BookingStatus.REJECTED);
        bookingRepository.save(booking);

        Slot slot = booking.getSlot();
        slot.setIsAvailable(true);
        slotRepository.save(slot);

        processRefund(booking);

        return mapToResponse(booking);
    }

    public List<BookingResponse> getUserBookings(Long userId) {
        return bookingRepository.findByUserId(userId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<BookingResponse> getOwnerBookings(Long ownerId) {
        return bookingRepository.findByTurfOwnerId(ownerId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<BookingResponse> getAllBookings() {
        return bookingRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<BookingResponse> getTurfBookings(Long turfId) {
        return bookingRepository.findByTurfTurfId(turfId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public void processRefund(Booking booking) {
        try {
            PaymentRequest refundRequest = PaymentRequest.builder()
                    .userId(booking.getUserId())
                    .amount(booking.getTotalPrice())
                    .description("Refund for booking #" + booking.getBookingId())
                    .referenceId("REFUND-" + booking.getBookingId())
                    .build();

            paymentWebClient.post()
                    .uri("/api/payment/refund")
                    .bodyValue(refundRequest)
                    .retrieve()
                    .bodyToMono(PaymentResponse.class)
                    .block();

            Map<String, Object> event = new HashMap<>();
            event.put("bookingId", booking.getBookingId());
            event.put("userId", booking.getUserId());
            event.put("refundAmount", booking.getTotalPrice());
            eventPublisher.publishRefundProcessed(event);

            log.info("Refund processed for booking: {}", booking.getBookingId());
        } catch (Exception e) {
            log.error("Failed to process refund for booking {}: {}", booking.getBookingId(), e.getMessage());
        }
    }

    private BookingResponse mapToResponse(Booking booking) {
        return BookingResponse.builder()
                .bookingId(booking.getBookingId())
                .turfId(booking.getTurf().getTurfId())
                .turfName(booking.getTurf().getName())
                .slotId(booking.getSlot().getSlotId())
                .userId(booking.getUserId())
                .playersJoined(booking.getPlayersJoined())
                .status(booking.getStatus().name())
                .totalPrice(booking.getTotalPrice())
                .bookingDate(booking.getBookingDate() != null ? booking.getBookingDate().toString() : null)
                .slotStartTime(booking.getSlot().getStartTime().toString())
                .slotEndTime(booking.getSlot().getEndTime().toString())
                .createdAt(booking.getCreatedAt() != null ? booking.getCreatedAt().toString() : null)
                .build();
    }
}
