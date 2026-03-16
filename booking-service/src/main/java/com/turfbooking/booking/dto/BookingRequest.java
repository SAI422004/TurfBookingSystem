package com.turfbooking.booking.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDate;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class BookingRequest {
    @NotNull(message = "Turf ID is required")
    private Long turfId;
    @NotNull(message = "Slot ID is required")
    private Long slotId;
    @Min(value = 1, message = "At least 1 player required")
    private Integer playersJoined;
    @NotNull(message = "Booking date is required")
    private LocalDate bookingDate;
}
