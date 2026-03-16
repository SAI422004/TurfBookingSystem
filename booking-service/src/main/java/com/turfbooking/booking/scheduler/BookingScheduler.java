package com.turfbooking.booking.scheduler;

import com.turfbooking.booking.entity.Booking;
import com.turfbooking.booking.entity.BookingStatus;
import com.turfbooking.booking.entity.Slot;
import com.turfbooking.booking.repository.BookingRepository;
import com.turfbooking.booking.repository.SlotRepository;
import com.turfbooking.booking.service.BookingEventPublisher;
import com.turfbooking.booking.service.BookingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class BookingScheduler {

    private final BookingRepository bookingRepository;
    private final SlotRepository slotRepository;
    private final BookingService bookingService;
    private final BookingEventPublisher eventPublisher;

    /**
     * Runs every 5 minutes. Checks bookings where slot start time is within 30 minutes.
     * If minimum players not satisfied, auto-cancels and triggers refund.
     */
    @Scheduled(fixedRate = 300000) // 5 minutes
    @Transactional
    public void checkMinimumPlayersAndAutoCancelBookings() {
        log.info("Running auto-cancel scheduler...");

        LocalDate today = LocalDate.now();
        LocalTime cutoffTime = LocalTime.now().plusMinutes(30);

        List<Booking> upcomingBookings = bookingRepository.findBookingsNearingStartTime(today, cutoffTime);

        Map<Long, List<Booking>> bookingsBySlot = upcomingBookings.stream()
                .collect(java.util.stream.Collectors.groupingBy(b -> b.getSlot().getSlotId()));

        for (Map.Entry<Long, List<Booking>> entry : bookingsBySlot.entrySet()) {
            Long slotId = entry.getKey();
            List<Booking> slotBookings = entry.getValue();

            if (slotBookings.isEmpty()) continue;

            Booking firstBooking = slotBookings.get(0);
            int minPlayers = firstBooking.getTurf().getMinPlayers();
            int totalPlayers = slotBookings.stream()
                    .mapToInt(Booking::getPlayersJoined)
                    .sum();

            if (totalPlayers < minPlayers) {
                log.warn("Slot {} has {} players but needs minimum {}. Auto-cancelling all bookings.",
                        slotId, totalPlayers, minPlayers);

                for (Booking booking : slotBookings) {
                    booking.setStatus(BookingStatus.AUTO_CANCELLED);
                    bookingRepository.save(booking);

                    // Process refund
                    bookingService.processRefund(booking);

                    // Publish notification event
                    Map<String, Object> event = new HashMap<>();
                    event.put("bookingId", booking.getBookingId());
                    event.put("userId", booking.getUserId());
                    event.put("turfName", booking.getTurf().getName());
                    event.put("reason", "Minimum players requirement not met");
                    event.put("refundAmount", booking.getTotalPrice());
                    eventPublisher.publishBookingCancelled(event);
                }

                // Re-open the slot
                Slot slot = slotRepository.findById(slotId).orElse(null);
                if (slot != null) {
                    slot.setIsAvailable(true);
                    slotRepository.save(slot);
                }
            }
        }

        log.info("Auto-cancel scheduler completed.");
    }
}
