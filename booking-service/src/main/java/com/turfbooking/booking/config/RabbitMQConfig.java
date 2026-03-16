package com.turfbooking.booking.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String EXCHANGE_NAME = "turf.booking.exchange";
    public static final String BOOKING_CREATED_QUEUE = "booking.created.queue";
    public static final String BOOKING_CANCELLED_QUEUE = "booking.cancelled.queue";
    public static final String REFUND_PROCESSED_QUEUE = "refund.processed.queue";
    public static final String WALLET_TOPUP_QUEUE = "wallet.topup.queue";
    public static final String TURF_CREATED_QUEUE = "turf.created.queue";
    public static final String TURF_UPDATED_QUEUE = "turf.updated.queue";

    public static final String BOOKING_CREATED_KEY = "booking.created";
    public static final String BOOKING_CANCELLED_KEY = "booking.cancelled";
    public static final String REFUND_PROCESSED_KEY = "refund.processed";
    public static final String WALLET_TOPUP_KEY = "wallet.topup";
    public static final String TURF_CREATED_KEY = "turf.created";
    public static final String TURF_UPDATED_KEY = "turf.updated";

    @Bean
    public TopicExchange exchange() {
        return new TopicExchange(EXCHANGE_NAME);
    }

    @Bean
    public Queue bookingCreatedQueue() {
        return QueueBuilder.durable(BOOKING_CREATED_QUEUE).build();
    }

    @Bean
    public Queue bookingCancelledQueue() {
        return QueueBuilder.durable(BOOKING_CANCELLED_QUEUE).build();
    }

    @Bean
    public Queue refundProcessedQueue() {
        return QueueBuilder.durable(REFUND_PROCESSED_QUEUE).build();
    }

    @Bean
    public Queue walletTopupQueue() {
        return QueueBuilder.durable(WALLET_TOPUP_QUEUE).build();
    }

    @Bean
    public Queue turfCreatedQueue() {
        return QueueBuilder.durable(TURF_CREATED_QUEUE).build();
    }

    @Bean
    public Queue turfUpdatedQueue() {
        return QueueBuilder.durable(TURF_UPDATED_QUEUE).build();
    }

    @Bean
    public Binding bookingCreatedBinding(Queue bookingCreatedQueue, TopicExchange exchange) {
        return BindingBuilder.bind(bookingCreatedQueue).to(exchange).with(BOOKING_CREATED_KEY);
    }

    @Bean
    public Binding bookingCancelledBinding(Queue bookingCancelledQueue, TopicExchange exchange) {
        return BindingBuilder.bind(bookingCancelledQueue).to(exchange).with(BOOKING_CANCELLED_KEY);
    }

    @Bean
    public Binding refundProcessedBinding(Queue refundProcessedQueue, TopicExchange exchange) {
        return BindingBuilder.bind(refundProcessedQueue).to(exchange).with(REFUND_PROCESSED_KEY);
    }

    @Bean
    public Binding walletTopupBinding(Queue walletTopupQueue, TopicExchange exchange) {
        return BindingBuilder.bind(walletTopupQueue).to(exchange).with(WALLET_TOPUP_KEY);
    }

    @Bean
    public Binding turfCreatedBinding(Queue turfCreatedQueue, TopicExchange exchange) {
        return BindingBuilder.bind(turfCreatedQueue).to(exchange).with(TURF_CREATED_KEY);
    }

    @Bean
    public Binding turfUpdatedBinding(Queue turfUpdatedQueue, TopicExchange exchange) {
        return BindingBuilder.bind(turfUpdatedQueue).to(exchange).with(TURF_UPDATED_KEY);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory) {
        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(jsonMessageConverter());
        return template;
    }
}
