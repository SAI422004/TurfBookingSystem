package com.turfbooking.search.config;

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
    public static final String TURF_CREATED_QUEUE = "search.turf.created.queue";
    public static final String TURF_UPDATED_QUEUE = "search.turf.updated.queue";

    @Bean
    public TopicExchange exchange() {
        return new TopicExchange(EXCHANGE_NAME);
    }

    @Bean
    public Queue searchTurfCreatedQueue() {
        return QueueBuilder.durable(TURF_CREATED_QUEUE).build();
    }

    @Bean
    public Queue searchTurfUpdatedQueue() {
        return QueueBuilder.durable(TURF_UPDATED_QUEUE).build();
    }

    @Bean
    public Binding turfCreatedBinding(Queue searchTurfCreatedQueue, TopicExchange exchange) {
        return BindingBuilder.bind(searchTurfCreatedQueue).to(exchange).with("turf.created");
    }

    @Bean
    public Binding turfUpdatedBinding(Queue searchTurfUpdatedQueue, TopicExchange exchange) {
        return BindingBuilder.bind(searchTurfUpdatedQueue).to(exchange).with("turf.updated");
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
