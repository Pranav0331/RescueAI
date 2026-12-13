import { createApp } from './app.js';
import { env, isGeminiConfigured } from './config/env.js';
import { logger } from './utilities/logger.js';

const app = createApp();

const server = app.listen(env.PORT, '0.0.0.0', () => {
  logger.info('RescueAI backend listening', {
    port: env.PORT,
    environment: env.NODE_ENV,
    geminiConfigured: isGeminiConfigured(),
  });
});

function shutdown(signal: string): void {
  logger.info('Shutdown signal received', { signal });
  server.close((err) => {
    if (err) {
      logger.error('Error during HTTP server shutdown', { message: err.message });
      process.exit(1);
    }
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
