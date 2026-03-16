package com.turfbooking.search.dto;

import lombok.*;
import java.io.Serializable;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TurfGeoData implements Serializable {
    private Long turfId;
    private String name;
    private String sportType;
    private String address;
    private String city;
    private BigDecimal pricePerPerson;
    private Integer minPlayers;
    private Integer maxPlayers;
    private Double distance;
}
