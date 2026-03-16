package com.turfbooking.booking.service;

import com.turfbooking.booking.config.RabbitMQConfig;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class BookingEventPublisher {

    private final RabbitTemplate rabbitTemplate;

    public void publishBookingCreated(Map<String, Object> eventData) {
        log.info("Publishing BookingCreated event: {}", eventData);
        rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE_NAME, RabbitMQConfig.BOOKING_CREATED_KEY, eventData);
    }

    public void publishBookingCancelled(Map<String, Object> eventData) {
        log.info("Publishing BookingCancelled event: {}", eventData);
        rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE_NAME, RabbitMQConfig.BOOKING_CANCELLED_KEY, eventData);
    }

    public void publishRefundProcessed(Map<String, Object> eventData) {
        log.info("Publishing RefundProcessed event: {}", eventData);
        rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE_NAME, RabbitMQConfig.REFUND_PROCESSED_KEY, eventData);
    }

    public void publishTurfCreated(Map<String, Object> eventData) {
        log.info("Publishing TurfCreated event: {}", eventData);
        rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE_NAME, RabbitMQConfig.TURF_CREATED_KEY, eventData);
    }

    public void publishTurfUpdated(Map<String, Object> eventData) {
        log.info("Publishing TurfUpdated event: {}", eventData);
        rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE_NAME, RabbitMQConfig.TURF_UPDATED_KEY, eventData);
    }
}
