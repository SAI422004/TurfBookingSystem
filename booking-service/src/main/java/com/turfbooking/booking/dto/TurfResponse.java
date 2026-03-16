package com.turfbooking.booking.dto;

import lombok.*;
import java.math.BigDecimal;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class TurfResponse {
    private Long turfId;
    private Long ownerId;
    private String name;
    private String description;
    private String sportType;
    private String address;
    private String city;
    private BigDecimal pricePerPerson;
    private Integer minPlayers;
    private Integer maxPlayers;
    private Boolean isActive;
    private String createdAt;
}
