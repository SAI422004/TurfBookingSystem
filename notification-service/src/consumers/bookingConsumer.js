const { QUEUES } = require('../config/rabbitmq');
const { sendEmail } = require('../services/emailService');
const { bookingConfirmationTemplate, bookingCancellationTemplate } = require('../templates/emailTemplates');
const logger = require('../config/logger');

async function startBookingConsumer(channel) {
  // Booking Created Consumer
  await channel.consume(QUEUES.BOOKING_CREATED, async (msg) => {
    if (msg) {
      try {
        const data = JSON.parse(msg.content.toString());
        logger.info('Received BookingCreated event:', data);

        const html = bookingConfirmationTemplate(data);
        // In production, fetch user email from Auth Service
        // For now, log the notification
        logger.info(`Booking confirmation notification for user ${data.userId}: Booking #${data.bookingId}`);
        
        // If email is provided in event data
        if (data.email) {
          await sendEmail(data.email, `Booking Confirmed - #${data.bookingId}`, html);
        }

        channel.ack(msg);
      } catch (error) {
        logger.error('Error processing BookingCreated event:', error);
        channel.nack(msg, false, true);
      }
    }
  });

  // Booking Cancelled Consumer
  await channel.consume(QUEUES.BOOKING_CANCELLED, async (msg) => {
    if (msg) {
      try {
        const data = JSON.parse(msg.content.toString());
        logger.info('Received BookingCancelled event:', data);

        const html = bookingCancellationTemplate(data);
        logger.info(`Booking cancellation notification for user ${data.userId}: Booking #${data.bookingId}`);
        
        if (data.email) {
          await sendEmail(data.email, `Booking Cancelled - #${data.bookingId}`, html);
        }

        channel.ack(msg);
      } catch (error) {
        logger.error('Error processing BookingCancelled event:', error);
        channel.nack(msg, false, true);
      }
    }
  });

  logger.info('Booking consumers started');
}

module.exports = { startBookingConsumer };
