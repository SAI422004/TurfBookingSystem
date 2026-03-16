package com.turfbooking.booking.service;

import com.turfbooking.booking.dto.*;
import com.turfbooking.booking.entity.Booking;
import com.turfbooking.booking.entity.BookingStatus;
import com.turfbooking.booking.entity.Slot;
import com.turfbooking.booking.entity.Turf;
import com.turfbooking.booking.exception.ApiException;
import com.turfbooking.booking.repository.BookingRepository;
import com.turfbooking.booking.repository.SlotRepository;
import com.turfbooking.booking.repository.TurfRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TurfService {

    private final TurfRepository turfRepository;
    private final BookingRepository bookingRepository;
    private final SlotRepository slotRepository;
    private final BookingEventPublisher eventPublisher;

    @Lazy
    @Autowired
    private BookingService bookingService;

    @Transactional
    public TurfResponse createTurf(TurfRequest request, Long ownerId) {
        Turf turf = Turf.builder()
                .ownerId(ownerId)
                .name(request.getName())
                .description(request.getDescription())
                .sportType(request.getSportType())
                .address(request.getAddress())
                .city(request.getCity())
                .pricePerPerson(request.getPricePerPerson())
                .minPlayers(request.getMinPlayers() != null ? request.getMinPlayers() : 2)
                .maxPlayers(request.getMaxPlayers() != null ? request.getMaxPlayers() : 22)
                .build();

        Turf saved = turfRepository.save(turf);
        log.info("Turf created: {} by owner: {}", saved.getTurfId(), ownerId);

        Map<String, Object> event = new HashMap<>();
        event.put("turfId", saved.getTurfId());
        event.put("name", saved.getName());
        event.put("sportType", saved.getSportType());
        event.put("city", saved.getCity());
        eventPublisher.publishTurfCreated(event);

        return mapToResponse(saved);
    }

    public TurfResponse getTurfById(Long turfId) {
        Turf turf = turfRepository.findById(turfId)
                .orElseThrow(() -> new ApiException("Turf not found with id: " + turfId, HttpStatus.NOT_FOUND));
        return mapToResponse(turf);
    }

    public List<TurfResponse> getAllTurfs() {
        return turfRepository.findByIsActiveTrue().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<TurfResponse> getTurfsByOwner(Long ownerId) {
        return turfRepository.findByOwnerIdAndIsActiveTrue(ownerId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<TurfResponse> getTurfsBySport(String sportType) {
        return turfRepository.findBySportTypeIgnoreCase(sportType).stream()
                .filter(Turf::getIsActive)
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public TurfResponse updateTurf(Long turfId, TurfRequest request, Long ownerId) {
        Turf turf = turfRepository.findById(turfId)
                .orElseThrow(() -> new ApiException("Turf not found", HttpStatus.NOT_FOUND));

        if (!turf.getOwnerId().equals(ownerId)) {
            throw new ApiException("Not authorized to update this turf", HttpStatus.FORBIDDEN);
        }

        turf.setName(request.getName());
        turf.setDescription(request.getDescription());
        turf.setSportType(request.getSportType());
        turf.setAddress(request.getAddress());
        turf.setCity(request.getCity());
        turf.setPricePerPerson(request.getPricePerPerson());
        if (request.getMinPlayers() != null) turf.setMinPlayers(request.getMinPlayers());
        if (request.getMaxPlayers() != null) turf.setMaxPlayers(request.getMaxPlayers());

        Turf updated = turfRepository.save(turf);

        Map<String, Object> event = new HashMap<>();
        event.put("turfId", updated.getTurfId());
        event.put("name", updated.getName());
        event.put("sportType", updated.getSportType());
        eventPublisher.publishTurfUpdated(event);

        return mapToResponse(updated);
    }

    @Transactional
    public void deactivateTurf(Long turfId, Long ownerId) {
        Turf turf = turfRepository.findById(turfId)
                .orElseThrow(() -> new ApiException("Turf not found", HttpStatus.NOT_FOUND));

        if (!turf.getOwnerId().equals(ownerId)) {
            throw new ApiException("Not authorized", HttpStatus.FORBIDDEN);
        }

        // Cancel all active bookings and refund the players
        List<BookingStatus> activeStatuses = List.of(BookingStatus.PENDING, BookingStatus.CONFIRMED);
        List<Booking> activeBookings = bookingRepository.findByTurfTurfIdAndStatusIn(turfId, activeStatuses);

        for (Booking booking : activeBookings) {
            booking.setStatus(BookingStatus.CANCELLED);
            bookingRepository.save(booking);

            // Re-open the slot so it is no longer locked
            Slot slot = booking.getSlot();
            slot.setIsAvailable(true);
            slotRepository.save(slot);

            // Issue refund to the player's wallet
            bookingService.processRefund(booking);

            // Publish cancellation event so notification service can inform the player
            Map<String, Object> event = new HashMap<>();
            event.put("bookingId", booking.getBookingId());
            event.put("userId", booking.getUserId());
            event.put("turfName", turf.getName());
            event.put("refundAmount", booking.getTotalPrice());
            eventPublisher.publishBookingCancelled(event);

            log.info("Booking {} cancelled and refund of {} issued to user {} due to turf deactivation",
                    booking.getBookingId(), booking.getTotalPrice(), booking.getUserId());
        }

        turf.setIsActive(false);
        turfRepository.save(turf);

        log.info("Turf {} deactivated by owner {}. {} active booking(s) cancelled and refunded.",
                turfId, ownerId, activeBookings.size());
    }

    private TurfResponse mapToResponse(Turf turf) {
        return TurfResponse.builder()
                .turfId(turf.getTurfId())
                .ownerId(turf.getOwnerId())
                .name(turf.getName())
                .description(turf.getDescription())
                .sportType(turf.getSportType())
                .address(turf.getAddress())
                .city(turf.getCity())
                .pricePerPerson(turf.getPricePerPerson())
                .minPlayers(turf.getMinPlayers())
                .maxPlayers(turf.getMaxPlayers())
                .isActive(turf.getIsActive())
                .createdAt(turf.getCreatedAt() != null ? turf.getCreatedAt().toString() : null)
                .build();
    }
}
