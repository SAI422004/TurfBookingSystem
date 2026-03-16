function bookingConfirmationTemplate(data) {
  return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa;">
      <div style="background: linear-gradient(135deg, #1a73e8, #0d47a1); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
        <h1 style="margin: 0; font-size: 24px;">🏟️ Booking Confirmed!</h1>
      </div>
      <div style="padding: 30px; background: white;">
        <p style="font-size: 16px; color: #333;">Your booking has been successfully created!</p>
        <div style="background: #f1f3f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; color: #666;">Booking ID</td><td style="padding: 8px 0; font-weight: bold;">#${data.bookingId || 'N/A'}</td></tr>
            <tr><td style="padding: 8px 0; color: #666;">Turf</td><td style="padding: 8px 0; font-weight: bold;">${data.turfName || 'N/A'}</td></tr>
            <tr><td style="padding: 8px 0; color: #666;">Date</td><td style="padding: 8px 0; font-weight: bold;">${data.slotDate || 'N/A'}</td></tr>
            <tr><td style="padding: 8px 0; color: #666;">Time</td><td style="padding: 8px 0; font-weight: bold;">${data.slotStartTime || ''} - ${data.slotEndTime || ''}</td></tr>
            <tr><td style="padding: 8px 0; color: #666;">Players</td><td style="padding: 8px 0; font-weight: bold;">${data.playersJoined || 1}</td></tr>
            <tr><td style="padding: 8px 0; color: #666;">Amount Paid</td><td style="padding: 8px 0; font-weight: bold; color: #1a73e8;">₹${data.totalPrice || '0'}</td></tr>
          </table>
        </div>
        <p style="color: #888; font-size: 13px;">Note: Booking may be auto-cancelled if minimum players requirement is not met 30 minutes before the slot.</p>
      </div>
      <div style="background: #f1f3f5; padding: 15px; text-align: center; border-radius: 0 0 8px 8px;">
        <p style="margin: 0; color: #888; font-size: 12px;">© TurfBooking Platform</p>
      </div>
    </div>
  `;
}

function bookingCancellationTemplate(data) {
  return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #e53935, #b71c1c); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
        <h1 style="margin: 0; font-size: 24px;">❌ Booking Cancelled</h1>
      </div>
      <div style="padding: 30px; background: white;">
        <p style="font-size: 16px; color: #333;">Your booking has been cancelled.</p>
        <div style="background: #fff3f3; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #e53935;">
          <p><strong>Booking ID:</strong> #${data.bookingId || 'N/A'}</p>
          <p><strong>Turf:</strong> ${data.turfName || 'N/A'}</p>
          ${data.reason ? `<p><strong>Reason:</strong> ${data.reason}</p>` : ''}
          ${data.refundAmount ? `<p><strong>Refund Amount:</strong> ₹${data.refundAmount}</p>` : ''}
        </div>
        <p style="color: #333;">The refund has been credited to your wallet.</p>
      </div>
      <div style="background: #f1f3f5; padding: 15px; text-align: center; border-radius: 0 0 8px 8px;">
        <p style="margin: 0; color: #888; font-size: 12px;">© TurfBooking Platform</p>
      </div>
    </div>
  `;
}

function refundProcessedTemplate(data) {
  return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #43a047, #2e7d32); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
        <h1 style="margin: 0; font-size: 24px;">💰 Refund Processed</h1>
      </div>
      <div style="padding: 30px; background: white;">
        <p style="font-size: 16px; color: #333;">A refund has been credited to your wallet.</p>
        <div style="background: #f1f8e9; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #43a047;">
          <p><strong>Booking ID:</strong> #${data.bookingId || 'N/A'}</p>
          <p><strong>Refund Amount:</strong> <span style="font-size: 20px; color: #43a047;">₹${data.refundAmount || '0'}</span></p>
        </div>
      </div>
      <div style="background: #f1f3f5; padding: 15px; text-align: center; border-radius: 0 0 8px 8px;">
        <p style="margin: 0; color: #888; font-size: 12px;">© TurfBooking Platform</p>
      </div>
    </div>
  `;
}

function walletTopUpTemplate(data) {
  return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #fb8c00, #ef6c00); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
        <h1 style="margin: 0; font-size: 24px;">💳 Wallet Top-Up</h1>
      </div>
      <div style="padding: 30px; background: white;">
        <p style="font-size: 16px; color: #333;">Your wallet has been successfully topped up!</p>
        <div style="background: #fff8e1; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #fb8c00;">
          <p><strong>Amount Added:</strong> <span style="font-size: 20px; color: #fb8c00;">₹${data.amount || '0'}</span></p>
          ${data.newBalance ? `<p><strong>New Balance:</strong> ₹${data.newBalance}</p>` : ''}
        </div>
      </div>
      <div style="background: #f1f3f5; padding: 15px; text-align: center; border-radius: 0 0 8px 8px;">
        <p style="margin: 0; color: #888; font-size: 12px;">© TurfBooking Platform</p>
      </div>
    </div>
  `;
}

module.exports = {
  bookingConfirmationTemplate,
  bookingCancellationTemplate,
  refundProcessedTemplate,
  walletTopUpTemplate
};
