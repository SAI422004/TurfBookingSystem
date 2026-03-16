package com.turfbooking.booking.dto;

import lombok.*;
import java.math.BigDecimal;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class BookingResponse {
    private Long bookingId;
    private Long turfId;
    private String turfName;
    private Long slotId;
    private Long userId;
    private Integer playersJoined;
    private String status;
    private BigDecimal totalPrice;
    private String bookingDate;
    private String slotStartTime;
    private String slotEndTime;
    private String createdAt;
}
