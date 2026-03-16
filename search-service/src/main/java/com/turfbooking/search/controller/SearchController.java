package com.turfbooking.search.controller;

import com.turfbooking.search.dto.TurfGeoData;
import com.turfbooking.search.service.GeoSearchService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
@Tag(name = "Search", description = "Geo-location turf search APIs")
public class SearchController {

    private final GeoSearchService geoSearchService;

    @GetMapping("/nearby")
    @Operation(summary = "Search turfs near a location within a radius (km)")
    public ResponseEntity<List<TurfGeoData>> searchNearby(
            @RequestParam(defaultValue = "5") Double radius) {
        List<TurfGeoData> results = geoSearchService.searchNearby(radius);
        return ResponseEntity.ok(results);
    }

    @GetMapping("/sport/{sportType}")
    @Operation(summary = "Search turfs by sport type")
    public ResponseEntity<List<TurfGeoData>> searchBySport(@PathVariable String sportType) {
        List<TurfGeoData> results = geoSearchService.searchBySport(sportType);
        return ResponseEntity.ok(results);
    }

    @GetMapping("/popular")
    @Operation(summary = "Get popular turfs")
    public ResponseEntity<List<TurfGeoData>> getPopularTurfs() {
        List<TurfGeoData> results = geoSearchService.getPopularTurfs();
        return ResponseEntity.ok(results);
    }

    @PostMapping("/index")
    @Operation(summary = "Add turf to geo index (internal)")
    public ResponseEntity<Void> addToIndex(@RequestBody TurfGeoData turf) {
        geoSearchService.addTurfToGeoIndex(turf);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/index/{turfId}")
    @Operation(summary = "Remove turf from geo index (internal)")
    public ResponseEntity<Void> removeFromIndex(@PathVariable Long turfId) {
        geoSearchService.removeTurfFromGeoIndex(turfId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/cache/invalidate")
    @Operation(summary = "Invalidate search cache (internal)")
    public ResponseEntity<Void> invalidateCache() {
        geoSearchService.invalidateCache();
        return ResponseEntity.ok().build();
    }
}
