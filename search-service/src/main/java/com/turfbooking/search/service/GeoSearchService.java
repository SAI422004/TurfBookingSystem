package com.turfbooking.search.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.turfbooking.search.dto.TurfGeoData;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class GeoSearchService {

    private final RedisTemplate<String, Object> redisTemplate;
    private final WebClient bookingWebClient;
    private final ObjectMapper objectMapper;

    private static final String GEO_KEY = "turf:geo";
    private static final String TURF_CACHE_PREFIX = "turf:data:";
    private static final String POPULAR_TURFS_KEY = "turf:popular";
    private static final String SPORT_CACHE_PREFIX = "turf:sport:";

    public void addTurfToGeoIndex(TurfGeoData turf) {
        // Cache turf data
        String dataKey = TURF_CACHE_PREFIX + turf.getTurfId();
        redisTemplate.opsForValue().set(dataKey, turf, 1, TimeUnit.HOURS);

        log.info("Added turf {} to index", turf.getTurfId());
    }

    public void removeTurfFromGeoIndex(Long turfId) {
        redisTemplate.opsForGeo().remove(GEO_KEY, String.valueOf(turfId));
        redisTemplate.delete(TURF_CACHE_PREFIX + turfId);
        log.info("Removed turf {} from geo index", turfId);
    }

    public List<TurfGeoData> searchNearby(Double radiusKm) {
        // Without geo-coordinates, nearby search returns popular turfs
        return getPopularTurfs();
    }

    public List<TurfGeoData> searchBySport(String sportType) {
        String cacheKey = SPORT_CACHE_PREFIX + sportType.toLowerCase();
        Object cached = redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
            try {
                return objectMapper.convertValue(cached, new TypeReference<List<TurfGeoData>>() {});
            } catch (Exception e) {
                log.warn("Failed to deserialize cached sport turfs", e);
            }
        }

        // Fetch from booking service
        try {
            List<Map<String, Object>> turfs = bookingWebClient.get()
                    .uri("/api/turfs/sport/" + sportType)
                    .retrieve()
                    .bodyToMono(List.class)
                    .block();

            if (turfs != null) {
                List<TurfGeoData> result = turfs.stream()
                        .map(this::mapToTurfGeoData)
                        .collect(Collectors.toList());

                redisTemplate.opsForValue().set(cacheKey, result, 30, TimeUnit.MINUTES);
                return result;
            }
        } catch (Exception e) {
            log.error("Failed to fetch turfs by sport from booking service", e);
        }

        return Collections.emptyList();
    }

    public List<TurfGeoData> getPopularTurfs() {
        Object cached = redisTemplate.opsForValue().get(POPULAR_TURFS_KEY);
        if (cached != null) {
            try {
                return objectMapper.convertValue(cached, new TypeReference<List<TurfGeoData>>() {});
            } catch (Exception e) {
                log.warn("Failed to deserialize popular turfs", e);
            }
        }

        // Fetch all turfs from booking service
        try {
            List<Map<String, Object>> turfs = bookingWebClient.get()
                    .uri("/api/turfs")
                    .retrieve()
                    .bodyToMono(List.class)
                    .block();

            if (turfs != null) {
                List<TurfGeoData> result = turfs.stream()
                        .map(this::mapToTurfGeoData)
                        .limit(20)
                        .collect(Collectors.toList());

                redisTemplate.opsForValue().set(POPULAR_TURFS_KEY, result, 15, TimeUnit.MINUTES);
                return result;
            }
        } catch (Exception e) {
            log.error("Failed to fetch popular turfs", e);
        }

        return Collections.emptyList();
    }

    public void invalidateCache() {
        Set<String> keys = redisTemplate.keys(SPORT_CACHE_PREFIX + "*");
        if (keys != null && !keys.isEmpty()) {
            redisTemplate.delete(keys);
        }
        redisTemplate.delete(POPULAR_TURFS_KEY);
        log.info("Search cache invalidated");
    }

    private TurfGeoData getCachedTurf(Long turfId) {
        String key = TURF_CACHE_PREFIX + turfId;
        Object cached = redisTemplate.opsForValue().get(key);
        if (cached != null) {
            try {
                return objectMapper.convertValue(cached, TurfGeoData.class);
            } catch (Exception e) {
                log.warn("Failed to deserialize cached turf {}", turfId, e);
            }
        }

        // Fetch from booking service
        try {
            Map<String, Object> turf = bookingWebClient.get()
                    .uri("/api/turfs/" + turfId)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();

            if (turf != null) {
                TurfGeoData data = mapToTurfGeoData(turf);
                redisTemplate.opsForValue().set(key, data, 1, TimeUnit.HOURS);
                return data;
            }
        } catch (Exception e) {
            log.error("Failed to fetch turf {} from booking service", turfId, e);
        }

        return null;
    }

    @SuppressWarnings("unchecked")
    private TurfGeoData mapToTurfGeoData(Map<String, Object> map) {
        return TurfGeoData.builder()
                .turfId(map.get("turfId") != null ? Long.valueOf(map.get("turfId").toString()) : null)
                .name((String) map.get("name"))
                .sportType((String) map.get("sportType"))
                .address((String) map.get("address"))
                .city((String) map.get("city"))
                .pricePerPerson(map.get("pricePerPerson") != null ?
                        new java.math.BigDecimal(map.get("pricePerPerson").toString()) : null)
                .minPlayers(map.get("minPlayers") != null ? Integer.valueOf(map.get("minPlayers").toString()) : null)
                .maxPlayers(map.get("maxPlayers") != null ? Integer.valueOf(map.get("maxPlayers").toString()) : null)
                .build();
    }
}
