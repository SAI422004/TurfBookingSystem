const { QUEUES } = require('../config/rabbitmq');
const { sendEmail } = require('../services/emailService');
const { refundProcessedTemplate, walletTopUpTemplate } = require('../templates/emailTemplates');
const logger = require('../config/logger');

async function startPaymentConsumer(channel) {
  // Refund Processed Consumer
  await channel.consume(QUEUES.REFUND_PROCESSED, async (msg) => {
    if (msg) {
      try {
        const data = JSON.parse(msg.content.toString());
        logger.info('Received RefundProcessed event:', data);

        const html = refundProcessedTemplate(data);
        logger.info(`Refund notification for user ${data.userId}: ₹${data.refundAmount}`);
        
        if (data.email) {
          await sendEmail(data.email, `Refund Processed - ₹${data.refundAmount}`, html);
        }

        channel.ack(msg);
      } catch (error) {
        logger.error('Error processing RefundProcessed event:', error);
        channel.nack(msg, false, true);
      }
    }
  });

  // Wallet Top-Up Consumer
  await channel.consume(QUEUES.WALLET_TOPUP, async (msg) => {
    if (msg) {
      try {
        const data = JSON.parse(msg.content.toString());
        logger.info('Received WalletTopUp event:', data);

        const html = walletTopUpTemplate(data);
        logger.info(`Wallet top-up notification for user ${data.userId}: ₹${data.amount}`);
        
        if (data.email) {
          await sendEmail(data.email, `Wallet Top-Up - ₹${data.amount}`, html);
        }

        channel.ack(msg);
      } catch (error) {
        logger.error('Error processing WalletTopUp event:', error);
        channel.nack(msg, false, true);
      }
    }
  });

  logger.info('Payment consumers started');
}

module.exports = { startPaymentConsumer };
