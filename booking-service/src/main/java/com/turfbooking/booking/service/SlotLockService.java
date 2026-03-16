package com.turfbooking.booking.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
@RequiredArgsConstructor
@Slf4j
public class SlotLockService {

    private final RedisTemplate<String, Object> redisTemplate;
    private static final String LOCK_PREFIX = "slot_lock:";
    private static final Duration LOCK_DURATION = Duration.ofMinutes(5);

    public boolean acquireLock(Long slotId) {
        String key = LOCK_PREFIX + slotId;
        Boolean acquired = redisTemplate.opsForValue().setIfAbsent(key, "LOCKED", LOCK_DURATION);
        if (Boolean.TRUE.equals(acquired)) {
            log.info("Lock acquired for slot: {}", slotId);
            return true;
        }
        log.warn("Failed to acquire lock for slot: {}", slotId);
        return false;
    }

    public void releaseLock(Long slotId) {
        String key = LOCK_PREFIX + slotId;
        redisTemplate.delete(key);
        log.info("Lock released for slot: {}", slotId);
    }

    public boolean isLocked(Long slotId) {
        String key = LOCK_PREFIX + slotId;
        return Boolean.TRUE.equals(redisTemplate.hasKey(key));
    }
}
