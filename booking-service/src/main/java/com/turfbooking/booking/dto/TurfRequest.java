package com.turfbooking.booking.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class TurfRequest {
    @NotBlank(message = "Turf name is required")
    private String name;
    private String description;
    @NotBlank(message = "Sport type is required")
    private String sportType;
    private String address;
    private String city;
    @NotNull(message = "Price per person is required")
    @Positive(message = "Price must be positive")
    private BigDecimal pricePerPerson;
    @Min(value = 1, message = "Minimum players must be at least 1")
    private Integer minPlayers;
    @Min(value = 2, message = "Maximum players must be at least 2")
    private Integer maxPlayers;
}
