package com.turfbooking.booking.repository;

import com.turfbooking.booking.entity.Turf;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TurfRepository extends JpaRepository<Turf, Long> {
    List<Turf> findByOwnerId(Long ownerId);
    List<Turf> findBySportTypeIgnoreCase(String sportType);
    List<Turf> findByCityIgnoreCase(String city);
    List<Turf> findByIsActiveTrue();
    List<Turf> findByOwnerIdAndIsActiveTrue(Long ownerId);
}
