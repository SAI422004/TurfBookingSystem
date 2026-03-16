namespace PaymentService.DTOs;

public record WalletDto(long WalletId, long UserId, decimal Balance, DateTime CreatedAt);

public record CreateWalletRequest(long UserId);

public record TopUpRequest(long UserId, decimal Amount);

public record DeductRequest(long UserId, decimal Amount, string? Description, string? ReferenceId);

public record RefundRequest(long UserId, decimal Amount, string? Description, string? ReferenceId);

public record PaymentProcessRequest(long UserId, decimal Amount, string? Description, string? ReferenceId);

public record PaymentResponse(bool Success, string Message, string? TransactionId);

public record TransactionDto(
    long TransactionId,
    long UserId,
    decimal Amount,
    string Type,
    string? Description,
    string? ReferenceId,
    string Status,
    DateTime CreatedAt
);
