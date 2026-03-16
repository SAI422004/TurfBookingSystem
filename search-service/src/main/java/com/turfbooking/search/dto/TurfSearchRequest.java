package com.turfbooking.search.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TurfSearchRequest {
    private Double radiusKm;
    private String sportType;
}
