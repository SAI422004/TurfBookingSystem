const amqp = require('amqplib');
const logger = require('./logger');

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://turfadmin:rabbitmq@123@localhost:5672';

const EXCHANGE_NAME = 'turf.booking.exchange';

const QUEUES = {
  BOOKING_CREATED: 'booking.created.queue',
  BOOKING_CANCELLED: 'booking.cancelled.queue',
  REFUND_PROCESSED: 'refund.processed.queue',
  WALLET_TOPUP: 'wallet.topup.queue',
};

let connection = null;

async function connectRabbitMQ() {
  try {
    connection = await amqp.connect(RABBITMQ_URL);
    const channel = await connection.createChannel();

    // Ensure exchange exists
    await channel.assertExchange(EXCHANGE_NAME, 'topic', { durable: true });

    // Ensure queues exist
    for (const queue of Object.values(QUEUES)) {
      await channel.assertQueue(queue, { durable: true });
    }

    // Bind queues
    await channel.bindQueue(QUEUES.BOOKING_CREATED, EXCHANGE_NAME, 'booking.created');
    await channel.bindQueue(QUEUES.BOOKING_CANCELLED, EXCHANGE_NAME, 'booking.cancelled');
    await channel.bindQueue(QUEUES.REFUND_PROCESSED, EXCHANGE_NAME, 'refund.processed');
    await channel.bindQueue(QUEUES.WALLET_TOPUP, EXCHANGE_NAME, 'wallet.topup');

    // Handle connection errors
    connection.on('error', (err) => {
      logger.error('RabbitMQ connection error:', err);
    });

    connection.on('close', () => {
      logger.warn('RabbitMQ connection closed. Reconnecting...');
      setTimeout(connectRabbitMQ, 5000);
    });

    logger.info('RabbitMQ connected and queues bound');
    return channel;
  } catch (error) {
    logger.error('Failed to connect to RabbitMQ:', error);
    throw error;
  }
}

module.exports = { connectRabbitMQ, QUEUES };
