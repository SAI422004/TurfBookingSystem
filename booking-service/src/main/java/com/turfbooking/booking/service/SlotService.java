package com.turfbooking.booking.service;

import com.turfbooking.booking.dto.SlotRequest;
import com.turfbooking.booking.dto.SlotResponse;
import com.turfbooking.booking.entity.Slot;
import com.turfbooking.booking.entity.Turf;
import com.turfbooking.booking.exception.ApiException;
import com.turfbooking.booking.repository.BookingRepository;
import com.turfbooking.booking.repository.SlotRepository;
import com.turfbooking.booking.repository.TurfRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class SlotService {

    private final SlotRepository slotRepository;
    private final TurfRepository turfRepository;
    private final BookingRepository bookingRepository;

    @Transactional
    public SlotResponse createSlot(Long turfId, SlotRequest request, Long ownerId) {
        Turf turf = turfRepository.findById(turfId)
                .orElseThrow(() -> new ApiException("Turf not found", HttpStatus.NOT_FOUND));

        if (!turf.getOwnerId().equals(ownerId)) {
            throw new ApiException("Not authorized to manage this turf's slots", HttpStatus.FORBIDDEN);
        }

        if (request.getStartTime().isAfter(request.getEndTime()) || request.getStartTime().equals(request.getEndTime())) {
            throw new ApiException("Start time must be before end time", HttpStatus.BAD_REQUEST);
        }

        Slot slot = Slot.builder()
                .turf(turf)
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .date(request.getDate())
                .isAvailable(true)
                .build();

        Slot saved = slotRepository.save(slot);
        log.info("Slot created: {} for turf: {}", saved.getSlotId(), turfId);
        return mapToResponse(saved);
    }

    @Transactional
    public List<SlotResponse> createBulkSlots(Long turfId, List<SlotRequest> requests, Long ownerId) {
        return requests.stream()
                .map(req -> createSlot(turfId, req, ownerId))
                .collect(Collectors.toList());
    }

    public List<SlotResponse> getSlots(Long turfId, LocalDate date) {
        List<Slot> slots;
        if (date != null) {
            slots = slotRepository.findByTurfTurfIdAndDate(turfId, date);
        } else {
            slots = slotRepository.findByTurfTurfId(turfId);
        }
        return slots.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<SlotResponse> getAvailableSlots(Long turfId, LocalDate date) {
        return slotRepository.findByTurfTurfIdAndDateAndIsAvailableTrue(turfId, date).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private SlotResponse mapToResponse(Slot slot) {
        int currentPlayers = bookingRepository.countPlayersForSlot(slot.getSlotId());
        return SlotResponse.builder()
                .slotId(slot.getSlotId())
                .turfId(slot.getTurf().getTurfId())
                .startTime(slot.getStartTime())
                .endTime(slot.getEndTime())
                .date(slot.getDate())
                .isAvailable(slot.getIsAvailable())
                .currentPlayers(currentPlayers)
                .build();
    }
}
