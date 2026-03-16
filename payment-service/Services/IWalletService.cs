using PaymentService.DTOs;

namespace PaymentService.Services;

public interface IWalletService
{
    Task<WalletDto> CreateWalletAsync(long userId);
    Task<WalletDto> GetWalletAsync(long userId);
    Task<WalletDto> TopUpAsync(long userId, decimal amount);
    Task<PaymentResponse> ProcessPaymentAsync(PaymentProcessRequest request);
    Task<PaymentResponse> ProcessRefundAsync(RefundRequest request);
    Task<List<TransactionDto>> GetTransactionsAsync(long userId);
}
