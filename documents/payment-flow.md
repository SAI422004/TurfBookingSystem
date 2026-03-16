# 💳 Payment Service — Complete Guide (Basic to Advanced)
> **Project:** TurfBooking Microservices  
> **Technology:** .NET 8 ASP.NET Core Web API + Entity Framework Core + MySQL  
> **Architecture:** Microservices with API Gateway  

---

## Table of Contents
1. [What is a Payment Service?](#1-what-is-a-payment-service)
2. [Architecture Overview](#2-architecture-overview)
3. [Project Folder Structure](#3-project-folder-structure)
4. [Layer-by-Layer Deep Dive](#4-layer-by-layer-deep-dive)
   - [Models (Database Entities)](#41-models--database-entities)
   - [DTOs (Data Transfer Objects)](#42-dtos--data-transfer-objects)
   - [DbContext (Database Access)](#43-dbcontext--database-access)
   - [Interface (Contract)](#44-interface--contract)
   - [Service (Business Logic)](#45-service--business-logic)
   - [Controllers (API Endpoints)](#46-controllers--api-endpoints)
   - [Program.cs (Startup / DI)](#47-programcs--startup--dependency-injection)
5. [Payment Flow Diagrams](#5-payment-flow-diagrams)
   - [Wallet Creation Flow](#51-wallet-creation-flow)
   - [Top-Up Flow](#52-top-up-flow)
   - [Payment (Debit) Flow](#53-payment-debit-flow)
   - [Refund Flow](#54-refund-flow)
6. [Database Schema](#6-database-schema)
7. [API Endpoints Reference](#7-api-endpoints-reference)
8. [Key .NET Concepts Used](#8-key-net-concepts-used)
9. [Design Patterns Used](#9-design-patterns-used)
10. [Advanced Concepts](#10-advanced-concepts)
11. [Interview Q&A](#11-interview-qa)

---

## 1. What is a Payment Service?

A **Payment Service** is an independent microservice responsible for:
- Managing a user's **digital wallet** (balance)
- Processing **payments** (deducting money from a wallet)
- Processing **refunds** (adding money back to a wallet)
- Recording every financial action as a **transaction** for audit/history

In **TurfBooking**, when a user books a turf slot, the Booking Service calls the Payment Service to deduct the cost from the user's wallet. If a booking is cancelled, the Payment Service refunds the amount.

---

## 2. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT (React Frontend)                  │
└───────────────────────────────┬─────────────────────────────────┘
                                │  HTTP Request
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API GATEWAY (Spring Cloud)                    │
│         Routes: /api/payment/** → payment-service:8084          │
└───────────────────────────────┬─────────────────────────────────┘
                                │ Proxied Request
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│              PAYMENT SERVICE (.NET 8 Web API)                   │
│                                                                  │
│  ┌────────────────┐    ┌──────────────┐    ┌────────────────┐  │
│  │  Controllers   │───▶│   Services   │───▶│  DbContext     │  │
│  │  (REST Layer)  │    │ (Biz Logic)  │    │  (EF Core)     │  │
│  └────────────────┘    └──────────────┘    └───────┬────────┘  │
│                                                     │           │
└─────────────────────────────────────────────────────┼───────────┘
                                                      │ SQL Queries
                                                      ▼
                              ┌──────────────────────────────────┐
                              │      MySQL Database               │
                              │  Tables: wallets, transactions    │
                              └──────────────────────────────────┘
```

### Microservice Communication Pattern
```
Booking-Service (Java)
    │
    │  POST /api/payment/process
    │  Body: { userId, amount, description, referenceId }
    ▼
Payment-Service (.NET)
    │  (deducts from wallet, saves transaction)
    ▼
  Returns: { success: true, message, transactionId }
```

---

## 3. Project Folder Structure

```
payment-service/
│
├── Controllers/
│   ├── PaymentController.cs     ← Handles payment & refund endpoints
│   └── WalletController.cs      ← Handles wallet CRUD & top-up
│
├── Services/
│   ├── IWalletService.cs        ← Interface (contract/abstraction)
│   └── WalletService.cs         ← Actual business logic implementation
│
├── Models/
│   ├── Wallet.cs                ← Wallet database entity
│   └── Transaction.cs           ← Transaction entity + Enums
│
├── DTOs/
│   └── DTOs.cs                  ← Request/Response data shapes
│
├── Data/
│   └── PaymentDbContext.cs      ← EF Core database context
│
├── Program.cs                   ← App startup, DI registration
├── appsettings.json             ← Config (DB connection string)
├── PaymentService.csproj        ← Project file (NuGet packages)
└── Dockerfile                   ← For Docker containerization
```

---

## 4. Layer-by-Layer Deep Dive

### 4.1 Models — Database Entities

Models represent your **database tables** in C# code. EF Core maps these classes to actual table rows.

#### `Wallet.cs`
```csharp
public class Wallet
{
    public long WalletId { get; set; }
    public long UserId { get; set; }
    public decimal Balance { get; set; } = 0.00m;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    
    // Navigation property — EF loads linked transactions
    public List<Transaction> Transactions { get; set; } = new();
}
```

**Key points:**
- `WalletId` → primary key (auto-increment)
- `UserId` → foreign key linking to auth-service user (unique index → 1 wallet per user)
- `decimal` is used for money (never `float` or `double` — precision issues!)
- `= 0.00m` → default balance is zero (`m` suffix = decimal literal)

#### `Transaction.cs`
```csharp
public enum TransactionType { CREDIT, DEBIT, REFUND }
public enum TransactionStatus { SUCCESS, FAILED, PENDING }

public class Transaction
{
    public long TransactionId { get; set; }
    public long UserId { get; set; }
    public long WalletId { get; set; }
    public decimal Amount { get; set; }
    public TransactionType Type { get; set; }    // CREDIT / DEBIT / REFUND
    public string? Description { get; set; }
    public string? ReferenceId { get; set; }     // BookingId from booking-service
    public TransactionStatus Status { get; set; } = TransactionStatus.SUCCESS;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public Wallet? Wallet { get; set; }           // Navigation back to wallet
}
```

**Why Enums?**
Enums prevent invalid values. Instead of storing random strings like "credit" or "CREDITS", the database only stores `CREDIT`, `DEBIT`, or `REFUND`.

---

### 4.2 DTOs — Data Transfer Objects

DTOs shape what data **enters** and **exits** your API — they are NOT the database entities.

```csharp
// What client sends to create a wallet
public record CreateWalletRequest(long UserId);

// What client sends for top-up
public record TopUpRequest(long UserId, decimal Amount);

// What booking-service sends to pay
public record PaymentProcessRequest(long UserId, decimal Amount, string? Description, string? ReferenceId);

// What booking-service sends for refund
public record RefundRequest(long UserId, decimal Amount, string? Description, string? ReferenceId);

// What we send BACK to the client (never exposing UpdatedAt etc.)
public record WalletDto(long WalletId, long UserId, decimal Balance, DateTime CreatedAt);

// Standard response for payment operations
public record PaymentResponse(bool Success, string Message, string? TransactionId);

// Transaction history item
public record TransactionDto(long TransactionId, long UserId, decimal Amount,
    string Type, string? Description, string? ReferenceId, string Status, DateTime CreatedAt);
```

**Why `record` instead of `class`?**
- C# `record` types are immutable by default
- Auto-generates `Equals`, `GetHashCode`, `ToString`
- Perfect for DTOs that should not change after creation

**Why separate DTOs from Models?**
- You may not want to expose all database fields (e.g., `UpdatedAt`, internal wallet IDs)
- Prevents **over-posting attacks** (client cannot set fields like `Balance` directly)
- Models can change independently of API contracts

---

### 4.3 DbContext — Database Access

```csharp
public class PaymentDbContext : DbContext
{
    // These are your "table handles"
    public DbSet<Wallet> Wallets { get; set; } = null!;
    public DbSet<Transaction> Transactions { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Map Wallet class → "wallets" table with specific column names
        modelBuilder.Entity<Wallet>(entity =>
        {
            entity.ToTable("wallets");
            entity.HasKey(e => e.WalletId);
            entity.Property(e => e.Balance)
                  .HasColumnType("decimal(12,2)");  // 12 digits, 2 decimal places
            entity.HasIndex(e => e.UserId).IsUnique(); // One wallet per user
        });

        modelBuilder.Entity<Transaction>(entity =>
        {
            entity.ToTable("transactions");
            // Store enum as string ("CREDIT") not integer (0)
            entity.Property(e => e.Type).HasConversion<string>();
            entity.Property(e => e.Status).HasConversion<string>();
            
            // Foreign key: Transaction.WalletId → Wallet.WalletId
            entity.HasOne(e => e.Wallet)
                  .WithMany(w => w.Transactions)
                  .HasForeignKey(e => e.WalletId);
        });
    }
}
```

**What is EF Core?**
Entity Framework Core is an **ORM** (Object-Relational Mapper). Instead of writing SQL manually, you use C# LINQ. EF Core generates and runs the SQL for you.

| Your C# Code | Generated SQL |
|---|---|
| `_context.Wallets.FirstOrDefaultAsync(w => w.UserId == 1)` | `SELECT * FROM wallets WHERE user_id = 1 LIMIT 1` |
| `_context.Wallets.Add(wallet)` + `SaveChangesAsync()` | `INSERT INTO wallets (...) VALUES (...)` |
| `wallet.Balance += 500` + `SaveChangesAsync()` | `UPDATE wallets SET balance = 500 WHERE wallet_id = 1` |

---

### 4.4 Interface — Contract

```csharp
public interface IWalletService
{
    Task<WalletDto> CreateWalletAsync(long userId);
    Task<WalletDto> GetWalletAsync(long userId);
    Task<WalletDto> TopUpAsync(long userId, decimal amount);
    Task<PaymentResponse> ProcessPaymentAsync(PaymentProcessRequest request);
    Task<PaymentResponse> ProcessRefundAsync(RefundRequest request);
    Task<List<TransactionDto>> GetTransactionsAsync(long userId);
}
```

**Why an Interface?**
- **Dependency Injection**: Controllers depend on `IWalletService`, not `WalletService` directly
- **Testability**: You can swap in a `MockWalletService` for unit tests
- **Loose Coupling**: Controllers don't care HOW it works, just WHAT it can do
- **SOLID Principle**: Dependency Inversion — depend on abstractions, not concretions

All methods are `async` and return `Task<T>` because database operations are I/O-bound (they wait for the DB to respond).

---

### 4.5 Service — Business Logic

The service is the **heart** of the payment system. All rules live here.

#### Top-Up Logic (Annotated)
```csharp
public async Task<WalletDto> TopUpAsync(long userId, decimal amount)
{
    // ✅ Validation — amount must be positive
    if (amount <= 0)
        throw new ArgumentException("Amount must be positive");

    // 🔍 Find wallet, auto-create if missing
    var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == userId);
    if (wallet == null)
    {
        wallet = new Wallet { UserId = userId, Balance = 0, ... };
        _context.Wallets.Add(wallet);
        await _context.SaveChangesAsync(); // Save first to get WalletId
    }

    // 💰 Update balance
    wallet.Balance += amount;
    wallet.UpdatedAt = DateTime.UtcNow;

    // 📝 Record the transaction (audit trail)
    var transaction = new Transaction
    {
        UserId = userId,
        WalletId = wallet.WalletId,
        Amount = amount,
        Type = TransactionType.CREDIT,     // Money coming IN
        Description = "Wallet top-up",
        Status = TransactionStatus.SUCCESS,
        CreatedAt = DateTime.UtcNow
    };

    _context.Transactions.Add(transaction);
    await _context.SaveChangesAsync();  // Saves BOTH wallet update AND new transaction

    // 📊 Log for monitoring
    _logger.LogInformation("Wallet topped up for user {UserId}, amount: {Amount}", userId, amount);
    
    return new WalletDto(wallet.WalletId, wallet.UserId, wallet.Balance, wallet.CreatedAt);
}
```

#### Payment (Debit) Logic (Annotated)
```csharp
public async Task<PaymentResponse> ProcessPaymentAsync(PaymentProcessRequest request)
{
    // 🔍 Find wallet
    var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == request.UserId);
    if (wallet == null)
        return new PaymentResponse(false, "Wallet not found. Please create a wallet first.", null);
    
    // ❌ Insufficient balance check
    if (wallet.Balance < request.Amount)
        return new PaymentResponse(false,
            $"Insufficient balance. Current: {wallet.Balance:F2}, Required: {request.Amount:F2}", null);
    
    // 💸 Deduct from wallet
    wallet.Balance -= request.Amount;
    wallet.UpdatedAt = DateTime.UtcNow;

    // 📝 Record DEBIT transaction
    var transaction = new Transaction
    {
        UserId = request.UserId,
        WalletId = wallet.WalletId,
        Amount = request.Amount,
        Type = TransactionType.DEBIT,           // Money going OUT
        Description = request.Description,
        ReferenceId = request.ReferenceId,      // BookingId for traceability
        Status = TransactionStatus.SUCCESS,
        CreatedAt = DateTime.UtcNow
    };

    _context.Transactions.Add(transaction);
    await _context.SaveChangesAsync();

    return new PaymentResponse(true, "Payment successful", transaction.TransactionId.ToString());
}
```

---

### 4.6 Controllers — API Endpoints

Controllers receive HTTP requests and delegate to the service.

#### `PaymentController.cs`
```csharp
[ApiController]
[Route("api/payment")]
public class PaymentController : ControllerBase
{
    private readonly IWalletService _walletService;

    // Constructor Injection — ASP.NET provides IWalletService automatically
    public PaymentController(IWalletService walletService)
    {
        _walletService = walletService;
    }

    // POST /api/payment/process
    [HttpPost("process")]
    public async Task<IActionResult> ProcessPayment([FromBody] PaymentProcessRequest request)
    {
        var response = await _walletService.ProcessPaymentAsync(request);
        if (response.Success)
            return Ok(response);         // HTTP 200
        return BadRequest(response);     // HTTP 400
    }

    // POST /api/payment/refund
    [HttpPost("refund")]
    public async Task<IActionResult> ProcessRefund([FromBody] RefundRequest request)
    {
        var response = await _walletService.ProcessRefundAsync(request);
        if (response.Success)
            return Ok(response);
        return BadRequest(response);
    }
}
```

#### `WalletController.cs`
```csharp
[ApiController]
[Route("api/wallet")]
public class WalletController : ControllerBase
{
    // GET  /api/wallet/health         → Health check
    // POST /api/wallet/create         → Create wallet for new user
    // GET  /api/wallet/{userId}       → Get wallet balance
    // POST /api/wallet/topup          → Add money to wallet
    // GET  /api/wallet/{userId}/transactions → Transaction history
}
```

---

### 4.7 Program.cs — Startup & Dependency Injection

```csharp
var builder = WebApplication.CreateBuilder(args);

// 1️⃣ Register Controllers with JSON settings
builder.Services.AddControllers()
    .AddJsonOptions(opts => {
        // Returns JSON as camelCase: { "walletId": 1 } not { "WalletId": 1 }
        opts.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
    });

// 2️⃣ Register Database (MySQL via EF Core)
builder.Services.AddDbContext<PaymentDbContext>(options =>
    options.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString),
        mySqlOptions => mySqlOptions.EnableRetryOnFailure(5, TimeSpan.FromSeconds(10), null)));
//                                  ↑ Retry up to 5 times if DB is not ready (important for Docker)

// 3️⃣ Register Service (Dependency Injection)
// Tells DI container: "When someone asks for IWalletService, give them WalletService"
builder.Services.AddScoped<IWalletService, WalletService>();
// AddScoped = New instance per HTTP request
// AddSingleton = One instance for entire app lifetime
// AddTransient = New instance every time it's requested

// 4️⃣ CORS — Allow API Gateway to call this service
builder.Services.AddCors(options =>
    options.AddDefaultPolicy(policy =>
        policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader()));

var app = builder.Build();

// 5️⃣ Auto-create DB tables on startup (no migrations needed)
using (var scope = app.Services.CreateScope()) {
    var db = scope.ServiceProvider.GetRequiredService<PaymentDbContext>();
    // Retry loop handles Docker startup timing (DB may not be ready immediately)
    for (int i = 0; i < 10; i++) {
        try { db.Database.EnsureCreated(); break; }
        catch { Thread.Sleep(3000); }  // Wait 3 seconds, retry
    }
}

app.UseSwagger();      // API documentation UI
app.UseSwaggerUI();
app.UseCors();
app.MapControllers();
app.Run();
```

---

## 5. Payment Flow Diagrams

### 5.1 Wallet Creation Flow

```
User Registers (Auth Service)
         │
         │ POST /api/wallet/create
         │ Body: { "userId": 123 }
         ▼
  WalletController.CreateWallet()
         │
         ▼
  WalletService.CreateWalletAsync(123)
         │
         ├─── Query: Does wallet exist for userId=123?
         │         ↓ YES → Return existing wallet
         │         ↓ NO  → Create new Wallet { userId=123, balance=0 }
         │
         ▼
  INSERT INTO wallets (user_id, balance, ...) VALUES (123, 0, ...)
         │
         ▼
  Returns: WalletDto { walletId, userId, balance: 0.00 }
         │
         ▼
  HTTP 201 Created
```

### 5.2 Top-Up Flow

```
User clicks "Add Money ₹500"
         │
         │ POST /api/wallet/topup
         │ Body: { "userId": 123, "amount": 500 }
         ▼
  WalletController.TopUp()
         │
         ▼
  WalletService.TopUpAsync(123, 500)
         │
         ├─── Validate: amount > 0 ✅
         ├─── Find wallet for user 123
         ├─── wallet.Balance += 500   (0 → 500)
         ├─── wallet.UpdatedAt = NOW
         ├─── Create Transaction { type: CREDIT, amount: 500, status: SUCCESS }
         │
         ▼
  SaveChangesAsync()
  → UPDATE wallets SET balance = 500 WHERE user_id = 123
  → INSERT INTO transactions (..., type='CREDIT', amount=500, ...)
         │
         ▼
  Returns: WalletDto { balance: 500.00 }
         │
         ▼
  HTTP 200 OK
```

### 5.3 Payment (Debit) Flow

```
User Books Turf Slot (Booking Service)
         │
         │ POST /api/payment/process
         │ Body: {
         │   "userId": 123,
         │   "amount": 300,
         │   "description": "Turf booking",
         │   "referenceId": "BOOK-456"
         │ }
         ▼
  PaymentController.ProcessPayment()
         │
         ▼
  WalletService.ProcessPaymentAsync(request)
         │
         ├─── Find wallet for user 123 → balance = 500
         ├─── Check: 500 >= 300 ✅ (sufficient)
         ├─── wallet.Balance -= 300  (500 → 200)
         ├─── Create Transaction {
         │       type: DEBIT,
         │       amount: 300,
         │       referenceId: "BOOK-456",   ← Links to booking
         │       status: SUCCESS
         │    }
         │
         ▼
  SaveChangesAsync()
  → UPDATE wallets SET balance = 200 WHERE user_id = 123
  → INSERT INTO transactions (..., type='DEBIT', amount=300, reference_id='BOOK-456')
         │
         ▼
  Returns: PaymentResponse { success: true, message: "Payment successful", transactionId: "789" }
         │
         ▼
  HTTP 200 OK → Booking Service confirms booking
```

### 5.4 Refund Flow

```
User Cancels Booking (Booking Service)
         │
         │ POST /api/payment/refund
         │ Body: {
         │   "userId": 123,
         │   "amount": 300,
         │   "description": "Booking cancellation refund",
         │   "referenceId": "BOOK-456"
         │ }
         ▼
  PaymentController.ProcessRefund()
         │
         ▼
  WalletService.ProcessRefundAsync(request)
         │
         ├─── Find wallet for user 123 → balance = 200
         ├─── wallet.Balance += 300  (200 → 500)
         ├─── Create Transaction {
         │       type: REFUND,
         │       amount: 300,
         │       referenceId: "BOOK-456",
         │       status: SUCCESS
         │    }
         │
         ▼
  SaveChangesAsync()
  → UPDATE wallets SET balance = 500 WHERE user_id = 123
  → INSERT INTO transactions (..., type='REFUND', amount=300, ...)
         │
         ▼
  Returns: PaymentResponse { success: true, message: "Refund processed successfully" }
         │
         ▼
  HTTP 200 OK
```

---

## 6. Database Schema

### `wallets` Table
```sql
CREATE TABLE wallets (
    wallet_id  BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT NOT NULL UNIQUE,       -- One wallet per user
    balance    DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL
);
```

### `transactions` Table
```sql
CREATE TABLE transactions (
    transaction_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id        BIGINT NOT NULL,
    wallet_id      BIGINT NOT NULL,
    amount         DECIMAL(12, 2) NOT NULL,
    type           VARCHAR(20) NOT NULL,     -- 'CREDIT' | 'DEBIT' | 'REFUND'
    description    VARCHAR(500),
    reference_id   VARCHAR(100),             -- Booking ID / external ref
    status         VARCHAR(20) NOT NULL DEFAULT 'SUCCESS',
    created_at     DATETIME NOT NULL,
    
    FOREIGN KEY (wallet_id) REFERENCES wallets(wallet_id)
);
```

### Relationship
```
wallets (1) ───────────── (many) transactions
  wallet_id ◄────────────── wallet_id (FK)
```

---

## 7. API Endpoints Reference

| Method | Endpoint | Description | Request Body |
|--------|----------|-------------|--------------|
| `GET` | `/api/wallet/health` | Health check | None |
| `POST` | `/api/wallet/create` | Create wallet | `{ userId }` |
| `GET` | `/api/wallet/{userId}` | Get wallet & balance | None |
| `POST` | `/api/wallet/topup` | Add money to wallet | `{ userId, amount }` |
| `GET` | `/api/wallet/{userId}/transactions` | Transaction history | None |
| `POST` | `/api/payment/process` | Deduct for booking | `{ userId, amount, description, referenceId }` |
| `POST` | `/api/payment/refund` | Refund on cancellation | `{ userId, amount, description, referenceId }` |

---

## 8. Key .NET Concepts Used

### `async` / `await`
```csharp
// WITHOUT async/await (blocking — bad for web servers)
var wallet = _context.Wallets.FirstOrDefault(w => w.UserId == userId); // Thread is BLOCKED

// WITH async/await (non-blocking — thread is FREE while DB responds)
var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == userId);
```
The thread is released while waiting for the DB, allowing the server to handle other requests.

### Dependency Injection (DI)
```csharp
// Registration (Program.cs)
builder.Services.AddScoped<IWalletService, WalletService>();

// Usage (Controller Constructor)
public PaymentController(IWalletService walletService) 
{
    _walletService = walletService; // ASP.NET injects this automatically
}
```

### Record Types (C# 9+)
```csharp
// Old way (class with boilerplate)
public class WalletDto {
    public long WalletId { get; set; }
    public long UserId { get; set; }
    // ...constructor, Equals, GetHashCode manually
}

// New way (record — immutable, concise)
public record WalletDto(long WalletId, long UserId, decimal Balance, DateTime CreatedAt);
```

### LINQ (Language Integrated Query)
```csharp
// Get transactions for user, newest first
return await _context.Transactions
    .Where(t => t.UserId == userId)           // Filter
    .OrderByDescending(t => t.CreatedAt)      // Sort newest first
    .Select(t => new TransactionDto(...))      // Project/map to DTO
    .ToListAsync();                           // Execute as SQL + return list
```

---

## 9. Design Patterns Used

### Repository Pattern (via EF Core DbContext)
`PaymentDbContext` acts as the repository — it abstracts all data access.

### Service Layer Pattern
Business logic is separated in `WalletService`, keeping controllers thin (only HTTP concerns).

### Interface Segregation + Dependency Inversion (SOLID)
- `IWalletService` interface separates contract from implementation
- Controllers depend on the interface, not the concrete class

### DTO Pattern
`WalletDto`, `PaymentResponse`, etc. decouple the internal model from the API contract.

### Facade Pattern
`WalletService` provides a simplified interface for complex operations (wallet lookup + balance update + transaction creation) as a single method call.

---

## 10. Advanced Concepts

### 10.1 Why `decimal` for Money?
```csharp
// ❌ WRONG — float/double have floating point precision errors
double wrong = 0.1 + 0.2;  // = 0.30000000000000004 !!

// ✅ CORRECT — decimal is exact
decimal correct = 0.1m + 0.2m;  // = 0.3 exactly
```
Financial calculations **must** use `decimal`. The DB column is `DECIMAL(12,2)` → up to ₹9,999,999,999.99.

### 10.2 Atomic Operations (Database Transactions)
EF Core's `SaveChangesAsync()` wraps all pending changes in a **single database transaction**:
```csharp
wallet.Balance -= amount;           // Change 1: wallet update
_context.Transactions.Add(txn);    // Change 2: new transaction row
await _context.SaveChangesAsync(); // Both saved atomically — either BOTH succeed or BOTH rollback
```
This ensures you never have a state where balance is deducted but no transaction record exists.

### 10.3 Retry on Failure (Docker Resilience)
```csharp
mySqlOptions.EnableRetryOnFailure(5, TimeSpan.FromSeconds(10), null)
```
When the payment-service container starts, MySQL might not be ready yet. This tells EF Core to retry the connection up to **5 times**, waiting 10 seconds between each retry.

### 10.4 `EnsureCreated()` vs Migrations
```csharp
db.Database.EnsureCreated();  // Used in this project
```
- `EnsureCreated()` → Creates tables if they don't exist. **Good for development/demos**.
- `Migrations` → Version-controlled schema changes. **Better for production** (tracks changes over time).

### 10.5 ReferenceId — Cross-Service Linking
```csharp
ReferenceId = request.ReferenceId   // e.g., "BOOK-456"
```
The booking service passes its `bookingId` as `referenceId`. This allows:
- Auditors to trace every payment back to a specific booking
- The system to identify which transaction to refund when a booking is cancelled

### 10.6 Scoped vs Singleton vs Transient Lifetime
```csharp
builder.Services.AddScoped<IWalletService, WalletService>();
```
| Lifetime | When created | When destroyed | Best for |
|----------|-------------|----------------|----------|
| `Scoped` | Per HTTP request | End of request | Services, DbContext |
| `Singleton` | App start | App shutdown | Config, Caching |
| `Transient` | Every time requested | Immediately after use | Lightweight, stateless services |

`DbContext` is registered as `Scoped` by default — one DB connection per request.

---

## 11. Interview Q&A

**Q: Why is the payment service a separate microservice and not part of booking?**
> Payment is a distinct domain — it manages money, wallets, and financial transactions. Separating it allows independent scaling (payment may be called much more), independent deployment, and better security isolation. If the booking service goes down, the payment service still holds data integrity.

**Q: Why use .NET for payment service when the rest is Java (Spring Boot)?**
> Microservices allow polyglot persistence and development. .NET with EF Core is excellent for data-heavy services with strong typing. The API Gateway handles routing so services don't need to know each other's technology stack.

**Q: How do you ensure data consistency between wallet balance updates and transaction logging?**
> Both the balance update and the new transaction record are saved in a single `SaveChangesAsync()` call, which EF Core wraps in a database transaction. Either both changes commit successfully or both roll back on failure.

**Q: What happens if the payment service crashes mid-deduction?**
> If it crashes before `SaveChangesAsync()`, no changes persist (the DB never received them). If it crashes after, both wallet and transaction are already saved consistently. In a production system, you'd implement idempotency using `ReferenceId` to prevent duplicate charges on retries.

**Q: How does the Booking Service call the Payment Service?**
> The Booking Service (Java) makes an HTTP POST to `/api/payment/process` through the API Gateway. The gateway routes the request to the .NET payment service. The services are decoupled — they only communicate via REST APIs.

**Q: How would you add security to the payment service?**
> Add JWT validation middleware — verify the token from the API Gateway header. Also add authorization so users can only access their own wallet:
> ```csharp
> app.UseAuthentication();
> app.UseAuthorization();
> ```
> Controller endpoints would be decorated with `[Authorize]`.

---

*Document generated: 2026-03-11 | TurfBooking Payment Service v1.0*
