-- =====================================================
-- TURF BOOKING PLATFORM - DATABASE SCHEMA
-- =====================================================

-- Grant turfadmin access to all service databases
-- (MYSQL_USER auto-grant only covers MYSQL_DATABASE, not these)
CREATE DATABASE IF NOT EXISTS turf_auth_db;
CREATE DATABASE IF NOT EXISTS turf_booking_db;
CREATE DATABASE IF NOT EXISTS turf_payment_db;

GRANT ALL PRIVILEGES ON turf_auth_db.* TO 'turfadmin'@'%';
GRANT ALL PRIVILEGES ON turf_booking_db.* TO 'turfadmin'@'%';
GRANT ALL PRIVILEGES ON turf_payment_db.* TO 'turfadmin'@'%';
FLUSH PRIVILEGES;

-- =====================================================
-- AUTH SERVICE DATABASE
-- =====================================================
USE turf_auth_db;

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role ENUM('ADMIN', 'USER', 'TURF_OWNER') NOT NULL DEFAULT 'USER',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email),
    INDEX idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Default admin user (password: Admin@123)
INSERT INTO users (name, email, password, role) VALUES
('Platform Admin', 'admin@turfbooking.com', '$2a$12$LJ3a5OHnkT5u8Kq7E9X0QOZy4gHvK1qYp6Wf3J.mNkR4xRvAqXXi', 'ADMIN');

-- =====================================================
-- BOOKING SERVICE DATABASE
-- =====================================================
CREATE DATABASE IF NOT EXISTS turf_booking_db;
USE turf_booking_db;

CREATE TABLE turfs (
    turf_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    owner_id BIGINT NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    sport_type VARCHAR(50) NOT NULL,
    address VARCHAR(500),
    city VARCHAR(100),
    price_per_person DECIMAL(10, 2) NOT NULL,
    min_players INT NOT NULL DEFAULT 2,
    max_players INT NOT NULL DEFAULT 22,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_turfs_owner (owner_id),
    INDEX idx_turfs_sport (sport_type),
    INDEX idx_turfs_city (city)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE slots (
    slot_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    turf_id BIGINT NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    date DATE NOT NULL,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (turf_id) REFERENCES turfs(turf_id) ON DELETE CASCADE,
    INDEX idx_slots_turf (turf_id),
    INDEX idx_slots_date (date),
    INDEX idx_slots_availability (turf_id, date, is_available),
    UNIQUE KEY uk_slot_turf_date_time (turf_id, date, start_time, end_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE bookings (
    booking_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    turf_id BIGINT NOT NULL,
    slot_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    players_joined INT NOT NULL DEFAULT 1,
    status ENUM('PENDING', 'CONFIRMED', 'CANCELLED', 'REJECTED', 'COMPLETED', 'AUTO_CANCELLED') NOT NULL DEFAULT 'PENDING',
    total_price DECIMAL(10, 2) NOT NULL,
    booking_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (turf_id) REFERENCES turfs(turf_id),
    FOREIGN KEY (slot_id) REFERENCES slots(slot_id),
    INDEX idx_bookings_user (user_id),
    INDEX idx_bookings_turf (turf_id),
    INDEX idx_bookings_slot (slot_id),
    INDEX idx_bookings_status (status),
    INDEX idx_bookings_date (booking_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- PAYMENT SERVICE DATABASE
-- =====================================================
CREATE DATABASE IF NOT EXISTS turf_payment_db;
USE turf_payment_db;

CREATE TABLE wallets (
    wallet_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    balance DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_wallets_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE transactions (
    transaction_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    wallet_id BIGINT NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    type ENUM('CREDIT', 'DEBIT', 'REFUND') NOT NULL,
    description VARCHAR(500),
    reference_id VARCHAR(100),
    status ENUM('SUCCESS', 'FAILED', 'PENDING') NOT NULL DEFAULT 'SUCCESS',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (wallet_id) REFERENCES wallets(wallet_id),
    INDEX idx_transactions_user (user_id),
    INDEX idx_transactions_wallet (wallet_id),
    INDEX idx_transactions_type (type),
    INDEX idx_transactions_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
