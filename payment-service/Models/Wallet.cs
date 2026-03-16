namespace PaymentService.Models;

public class Wallet
{
    public long WalletId { get; set; }
    public long UserId { get; set; }
    public decimal Balance { get; set; } = 0.00m;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public List<Transaction> Transactions { get; set; } = new();
}
