namespace PaymentService.Models;

public enum TransactionType
{
    CREDIT,
    DEBIT,
    REFUND
}

public enum TransactionStatus
{
    SUCCESS,
    FAILED,
    PENDING
}

public class Transaction
{
    public long TransactionId { get; set; }
    public long UserId { get; set; }
    public long WalletId { get; set; }
    public decimal Amount { get; set; }
    public TransactionType Type { get; set; }
    public string? Description { get; set; }
    public string? ReferenceId { get; set; }
    public TransactionStatus Status { get; set; } = TransactionStatus.SUCCESS;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Wallet? Wallet { get; set; }
}
