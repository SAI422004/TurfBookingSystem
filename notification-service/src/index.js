require('dotenv').config();
const express = require('express');
const { connectRabbitMQ } = require('./config/rabbitmq');
const { startBookingConsumer } = require('./consumers/bookingConsumer');
const { startPaymentConsumer } = require('./consumers/paymentConsumer');
const logger = require('./config/logger');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'UP', service: 'notification-service', timestamp: new Date().toISOString() });
});

// Status endpoint
app.get('/api/notifications/status', (req, res) => {
  res.json({ 
    status: 'running',
    rabbitmq: 'connected',
    email: process.env.SMTP_HOST ? 'configured' : 'not configured'
  });
});

async function startServer() {
  try {
    // Connect to RabbitMQ
    const channel = await connectRabbitMQ();
    logger.info('Connected to RabbitMQ');

    // Start consumers
    await startBookingConsumer(channel);
    await startPaymentConsumer(channel);
    logger.info('All consumers started');

    app.listen(PORT, () => {
      logger.info(`Notification service running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start notification service:', error);
    
    // Retry after delay
    setTimeout(() => {
      logger.info('Retrying connection...');
      startServer();
    }, 5000);
  }
}

startServer();
