# Turf Booking Microservices Platform

A production-ready, enterprise-grade turf booking system built with microservices architecture.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        API Gateway (:8080)                       │
│              Spring Cloud Gateway + JWT + Rate Limiting          │
└───────┬──────────┬──────────┬──────────┬──────────┬─────────────┘
        │          │          │          │          │
   ┌────▼───┐ ┌───▼────┐ ┌──▼───┐ ┌───▼────┐ ┌───▼────┐
   │  Auth  │ │Booking │ │Search│ │Payment │ │Notify  │
   │:8081   │ │:8082   │ │:8083 │ │:5001   │ │:3000   │
   │SpringBt│ │SpringBt│ │SprBt │ │.NET 8  │ │Node.js │
   └───┬────┘ └──┬──┬──┘ └──┬───┘ └──┬─────┘ └───┬────┘
       │         │  │       │        │            │
   ┌───▼─────────▼──┘  ┌───▼────┐   │       ┌───▼──────┐
   │    MySQL 8.0   │  │ Redis  │   │       │ RabbitMQ │
   │  (3 databases) │  │ 7.x   │   │       │   3.x    │
   └────────────────┘  └────────┘   │       └──────────┘
                                    │
                               ┌────▼───┐
                               │ MySQL  │
                               └────────┘
```

## Services

| Service | Tech Stack | Port | Description |
|---------|-----------|------|-------------|
| API Gateway | Spring Cloud Gateway | 8080 | JWT validation, rate limiting, routing |
| Auth Service | Spring Boot + Spring Security | 8081 | Authentication, authorization, RBAC |
| Booking Service | Spring Boot + JPA + Redis | 8082 | Turf, slot, and booking management |
| Payment Service | .NET 8 Web API | 5001 | Wallet and transaction management |
| Notification Service | Node.js + Express | 3000 | Event-driven email notifications |
| Search Service | Spring Boot + Redis Geo | 8083 | Geo-location turf search |

## Roles

| Role | Capabilities |
|------|-------------|
| **ADMIN** | Remove owners, block users, view all bookings, platform stats |
| **USER** | Search turfs, book slots, manage wallet, view history |
| **TURF_OWNER** | Create turfs/slots, accept/reject bookings, configure settings |

## Quick Start

### Prerequisites
- Docker & Docker Compose
- JDK 17+ (for local development)
- .NET 8 SDK (for Payment Service)
- Node.js 20+ (for Notification Service)

### Run with Docker Compose

```bash
docker-compose up --build
```

### Service URLs

| Service | URL |
|---------|-----|
| API Gateway | http://localhost:8080 |
| Auth Service | http://localhost:8081 |
| Booking Service | http://localhost:8082 |
| Search Service | http://localhost:8083 |
| Payment Service | http://localhost:5001 |
| Notification Service | http://localhost:3000 |
| RabbitMQ Management | http://localhost:15672 |

### Default Admin Credentials

```
Email: admin@turfbooking.com
Password: Admin@123
```

## API Endpoints

### Auth Service
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user/owner |
| POST | /api/auth/login | Login |
| GET | /api/auth/profile | Get profile |
| PUT | /api/admin/users/{id}/block | Block user |
| DELETE | /api/admin/owners/{id} | Remove owner |

### Booking Service
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/turfs | Create turf (OWNER) |
| GET | /api/turfs | Get all turfs |
| GET | /api/turfs/{id} | Get turf details |
| POST | /api/turfs/{id}/slots | Create slot |
| GET | /api/turfs/{id}/slots | Get available slots |
| POST | /api/bookings | Create booking |
| PUT | /api/bookings/{id}/cancel | Cancel booking |
| PUT | /api/bookings/{id}/accept | Accept booking (OWNER) |
| PUT | /api/bookings/{id}/reject | Reject booking (OWNER) |
| GET | /api/bookings/history | Booking history |
| GET | /api/admin/bookings | All bookings (ADMIN) |

### Payment Service
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/wallet/create | Create wallet |
| GET | /api/wallet/{userId} | Get wallet |
| POST | /api/wallet/topup | Top up wallet |
| POST | /api/payment/process | Process payment |
| POST | /api/payment/refund | Refund payment |
| GET | /api/wallet/{userId}/transactions | Transaction history |

### Search Service
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/search/nearby | Search nearby turfs |
| GET | /api/search/sport/{type} | Search by sport |
| GET | /api/search/popular | Get popular turfs |

## Environment Variables

Configure SMTP settings in `docker-compose.yml` for email notifications:

```yaml
SMTP_HOST: smtp.gmail.com
SMTP_PORT: 587
SMTP_USER: your-email@gmail.com
SMTP_PASS: your-app-password
```

## Database

The platform uses 3 separate MySQL databases:
- `turf_auth_db` — Users and authentication
- `turf_booking_db` — Turfs, slots, and bookings
- `turf_payment_db` — Wallets and transactions

Schema is auto-initialized via `database/schema.sql`.
