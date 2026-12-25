const app = require('./app');
const env = require('./config/env');
const logger = require('./config/logger');
const prisma = require('./config/prisma');

const server = app.listen(env.port, () => {
  logger.info(`Kalikamai Youth Society API v${env.apiVersion} listening on port ${env.port}`, {
    environment: env.nodeEnv,
    cloudinary: env.isCloudinaryConfigured ? 'enabled' : 'local-fallback',
  });
});

const shutdown = async (signal) => {
  logger.info(`Received ${signal}. Gracefully shutting down...`);
  server.close(async () => {
    try {
      await prisma.$disconnect();
      logger.info('Database connection closed.');
    } catch (err) {
      logger.error('Error disconnecting database', { error: err.message });
    }
    process.exit(0);
  });

  setTimeout(() => {
    logger.error('Force exiting after graceful shutdown timeout.');
    process.exit(1);
  }, 10000).unref();
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Promise Rejection', { reason: String(reason) });
});
