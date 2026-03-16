package com.turfbooking.booking.repository;

import com.turfbooking.booking.entity.Slot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface SlotRepository extends JpaRepository<Slot, Long> {
    List<Slot> findByTurfTurfIdAndDate(Long turfId, LocalDate date);
    List<Slot> findByTurfTurfIdAndDateAndIsAvailableTrue(Long turfId, LocalDate date);
    List<Slot> findByTurfTurfId(Long turfId);
    List<Slot> findByDateAndStartTimeBetween(LocalDate date, LocalTime start, LocalTime end);
}
