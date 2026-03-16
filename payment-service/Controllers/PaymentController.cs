using Microsoft.AspNetCore.Mvc;
using PaymentService.DTOs;
using PaymentService.Services;

namespace PaymentService.Controllers;

[ApiController]
[Route("api/payment")]
public class PaymentController : ControllerBase
{
    private readonly IWalletService _walletService;

    public PaymentController(IWalletService walletService)
    {
        _walletService = walletService;
    }

    [HttpPost("process")]
    public async Task<IActionResult> ProcessPayment([FromBody] PaymentProcessRequest request)
    {
        var response = await _walletService.ProcessPaymentAsync(request);
        if (response.Success)
        {
            return Ok(response);
        }
        return BadRequest(response);
    }

    [HttpPost("refund")]
    public async Task<IActionResult> ProcessRefund([FromBody] RefundRequest request)
    {
        var response = await _walletService.ProcessRefundAsync(request);
        if (response.Success)
        {
            return Ok(response);
        }
        return BadRequest(response);
    }
}
