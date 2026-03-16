package com.turfbooking.search.consumer;

import com.turfbooking.search.config.RabbitMQConfig;
import com.turfbooking.search.dto.TurfGeoData;
import com.turfbooking.search.service.GeoSearchService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class TurfEventConsumer {

    private final GeoSearchService geoSearchService;

    @RabbitListener(queues = RabbitMQConfig.TURF_CREATED_QUEUE)
    public void handleTurfCreated(Map<String, Object> event) {
        log.info("Received TurfCreated event: {}", event);
        try {
            TurfGeoData turf = TurfGeoData.builder()
                    .turfId(Long.valueOf(event.get("turfId").toString()))
                    .name((String) event.get("name"))
                    .sportType((String) event.get("sportType"))
                    .city((String) event.get("city"))
                    .build();

            geoSearchService.addTurfToGeoIndex(turf);
            geoSearchService.invalidateCache();
            log.info("Turf {} added to geo index", turf.getTurfId());
        } catch (Exception e) {
            log.error("Error processing TurfCreated event", e);
        }
    }

    @RabbitListener(queues = RabbitMQConfig.TURF_UPDATED_QUEUE)
    public void handleTurfUpdated(Map<String, Object> event) {
        log.info("Received TurfUpdated event: {}", event);
        try {
            Long turfId = Long.valueOf(event.get("turfId").toString());

            // Remove old entry and re-add
            geoSearchService.removeTurfFromGeoIndex(turfId);

            TurfGeoData turf = TurfGeoData.builder()
                    .turfId(turfId)
                    .name((String) event.get("name"))
                    .sportType((String) event.get("sportType"))
                    .build();

            geoSearchService.addTurfToGeoIndex(turf);
            geoSearchService.invalidateCache();
            log.info("Turf {} updated in geo index", turfId);
        } catch (Exception e) {
            log.error("Error processing TurfUpdated event", e);
        }
    }
}
