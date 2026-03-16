package com.turfbooking.booking.repository;

import com.turfbooking.booking.entity.Booking;
import com.turfbooking.booking.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByUserId(Long userId);
    List<Booking> findByTurfTurfId(Long turfId);
    List<Booking> findByTurfOwnerId(Long ownerId);
    List<Booking> findByStatus(BookingStatus status);

    @Query("SELECT b FROM Booking b WHERE b.userId = :userId AND b.slot.date = :date " +
           "AND b.slot.startTime = :startTime AND b.status IN ('PENDING', 'CONFIRMED')")
    List<Booking> findConflictingBookings(@Param("userId") Long userId,
                                          @Param("date") LocalDate date,
                                          @Param("startTime") LocalTime startTime);

    @Query("SELECT b FROM Booking b WHERE b.slot.date = :date " +
           "AND b.slot.startTime <= :cutoffTime " +
           "AND b.status IN ('PENDING', 'CONFIRMED')")
    List<Booking> findBookingsNearingStartTime(@Param("date") LocalDate date,
                                                @Param("cutoffTime") LocalTime cutoffTime);

    @Query("SELECT COALESCE(SUM(b.playersJoined), 0) FROM Booking b " +
           "WHERE b.slot.slotId = :slotId AND b.status IN ('PENDING', 'CONFIRMED')")
    int countPlayersForSlot(@Param("slotId") Long slotId);

    List<Booking> findBySlotSlotIdAndStatusIn(Long slotId, List<BookingStatus> statuses);

    List<Booking> findByTurfTurfIdAndStatusIn(Long turfId, List<BookingStatus> statuses);
}
