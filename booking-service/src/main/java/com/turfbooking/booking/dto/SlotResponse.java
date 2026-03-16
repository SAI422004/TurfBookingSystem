package com.turfbooking.booking.dto;

import lombok.*;
import java.time.LocalDate;
import java.time.LocalTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SlotResponse {
    private Long slotId;
    private Long turfId;
    private LocalTime startTime;
    private LocalTime endTime;
    private LocalDate date;
    private Boolean isAvailable;
    private int currentPlayers;
}
