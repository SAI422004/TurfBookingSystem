using Microsoft.EntityFrameworkCore;
using PaymentService.Data;
using PaymentService.DTOs;
using PaymentService.Models;

namespace PaymentService.Services;

public class WalletService : IWalletService
{
    private readonly PaymentDbContext _context;
    private readonly ILogger<WalletService> _logger;

    public WalletService(PaymentDbContext context, ILogger<WalletService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<WalletDto> CreateWalletAsync(long userId)
    {
        var existing = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == userId);
        if (existing != null)
        {
            return new WalletDto(existing.WalletId, existing.UserId, existing.Balance, existing.CreatedAt);
        }

        var wallet = new Wallet
        {
            UserId = userId,
            Balance = 0,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Wallets.Add(wallet);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Wallet created for user {UserId}", userId);
        return new WalletDto(wallet.WalletId, wallet.UserId, wallet.Balance, wallet.CreatedAt);
    }

    public async Task<WalletDto> GetWalletAsync(long userId)
    {
        var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == userId)
            ?? throw new Exception($"Wallet not found for user {userId}");
        return new WalletDto(wallet.WalletId, wallet.UserId, wallet.Balance, wallet.CreatedAt);
    }

    public async Task<WalletDto> TopUpAsync(long userId, decimal amount)
    {
        if (amount <= 0)
            throw new ArgumentException("Amount must be positive");

        var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == userId);
        if (wallet == null)
        {
            // Auto-create wallet
            wallet = new Wallet { UserId = userId, Balance = 0, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow };
            _context.Wallets.Add(wallet);
            await _context.SaveChangesAsync();
        }

        wallet.Balance += amount;
        wallet.UpdatedAt = DateTime.UtcNow;

        var transaction = new Transaction
        {
            UserId = userId,
            WalletId = wallet.WalletId,
            Amount = amount,
            Type = TransactionType.CREDIT,
            Description = "Wallet top-up",
            Status = TransactionStatus.SUCCESS,
            CreatedAt = DateTime.UtcNow
        };

        _context.Transactions.Add(transaction);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Wallet topped up for user {UserId}, amount: {Amount}", userId, amount);
        return new WalletDto(wallet.WalletId, wallet.UserId, wallet.Balance, wallet.CreatedAt);
    }

    public async Task<PaymentResponse> ProcessPaymentAsync(PaymentProcessRequest request)
    {
        var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == request.UserId);
        if (wallet == null)
        {
            return new PaymentResponse(false, "Wallet not found. Please create a wallet first.", null);
        }

        if (wallet.Balance < request.Amount)
        {
            return new PaymentResponse(false,
                $"Insufficient balance. Current: {wallet.Balance:F2}, Required: {request.Amount:F2}", null);
        }

        wallet.Balance -= request.Amount;
        wallet.UpdatedAt = DateTime.UtcNow;

        var transaction = new Transaction
        {
            UserId = request.UserId,
            WalletId = wallet.WalletId,
            Amount = request.Amount,
            Type = TransactionType.DEBIT,
            Description = request.Description ?? "Payment",
            ReferenceId = request.ReferenceId,
            Status = TransactionStatus.SUCCESS,
            CreatedAt = DateTime.UtcNow
        };

        _context.Transactions.Add(transaction);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Payment processed for user {UserId}, amount: {Amount}", request.UserId, request.Amount);
        return new PaymentResponse(true, "Payment successful", transaction.TransactionId.ToString());
    }

    public async Task<PaymentResponse> ProcessRefundAsync(RefundRequest request)
    {
        var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == request.UserId);
        if (wallet == null)
        {
            return new PaymentResponse(false, "Wallet not found", null);
        }

        wallet.Balance += request.Amount;
        wallet.UpdatedAt = DateTime.UtcNow;

        var transaction = new Transaction
        {
            UserId = request.UserId,
            WalletId = wallet.WalletId,
            Amount = request.Amount,
            Type = TransactionType.REFUND,
            Description = request.Description ?? "Refund",
            ReferenceId = request.ReferenceId,
            Status = TransactionStatus.SUCCESS,
            CreatedAt = DateTime.UtcNow
        };

        _context.Transactions.Add(transaction);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Refund processed for user {UserId}, amount: {Amount}", request.UserId, request.Amount);
        return new PaymentResponse(true, "Refund processed successfully", transaction.TransactionId.ToString());
    }

    public async Task<List<TransactionDto>> GetTransactionsAsync(long userId)
    {
        return await _context.Transactions
            .Where(t => t.UserId == userId)
            .OrderByDescending(t => t.CreatedAt)
            .Select(t => new TransactionDto(
                t.TransactionId,
                t.UserId,
                t.Amount,
                t.Type.ToString(),
                t.Description,
                t.ReferenceId,
                t.Status.ToString(),
                t.CreatedAt
            ))
            .ToListAsync();
    }
}
