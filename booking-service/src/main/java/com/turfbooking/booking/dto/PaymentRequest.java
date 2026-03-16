package com.turfbooking.booking.dto;

import lombok.*;
import java.math.BigDecimal;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class PaymentRequest {
    private Long userId;
    private BigDecimal amount;
    private String description;
    private String referenceId;
}
