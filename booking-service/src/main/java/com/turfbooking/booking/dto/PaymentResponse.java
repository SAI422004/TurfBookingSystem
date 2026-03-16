package com.turfbooking.booking.dto;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class PaymentResponse {
    private boolean success;
    private String message;
    private String transactionId;
}
