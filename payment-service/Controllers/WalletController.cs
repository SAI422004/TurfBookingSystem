using Microsoft.AspNetCore.Mvc;
using PaymentService.DTOs;
using PaymentService.Services;

namespace PaymentService.Controllers;

[ApiController]
[Route("api/wallet")]
public class WalletController : ControllerBase
{
    private readonly IWalletService _walletService;

    public WalletController(IWalletService walletService)
    {
        _walletService = walletService;
    }

    [HttpGet("health")]
    public IActionResult Health() => Ok(new { status = "UP" });

    [HttpPost("create")]
    public async Task<IActionResult> CreateWallet([FromBody] CreateWalletRequest request)
    {
        try
        {
            var wallet = await _walletService.CreateWalletAsync(request.UserId);
            return Created("", wallet);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("{userId}")]
    public async Task<IActionResult> GetWallet(long userId)
    {
        try
        {
            var wallet = await _walletService.GetWalletAsync(userId);
            return Ok(wallet);
        }
        catch (Exception ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    [HttpPost("topup")]
    public async Task<IActionResult> TopUp([FromBody] TopUpRequest request)
    {
        try
        {
            var wallet = await _walletService.TopUpAsync(request.UserId, request.Amount);
            return Ok(wallet);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("{userId}/transactions")]
    public async Task<IActionResult> GetTransactions(long userId)
    {
        var transactions = await _walletService.GetTransactionsAsync(userId);
        return Ok(transactions);
    }
}
