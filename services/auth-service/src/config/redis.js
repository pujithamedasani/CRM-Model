const { createClient } = require('redis');
const { createLogger } = require('../../../../shared/src/middleware/logger');

const logger = createLogger('auth-service');
let client = null;

async function connectRedis() {
  if (process.env.REDIS_DISABLED === 'true') {
    logger.warn('Redis disabled via env — skipping');
    return null;
  }
  try {
    client = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
      socket: { connectTimeout: 2000, reconnectStrategy: false },
    });
    client.on('error', (err) => logger.warn('Redis error (non-fatal):', err.message));

    const connectPromise = client.connect();
    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Redis timeout')), 3000)
    );
    await Promise.race([connectPromise, timeout]);
    logger.info('Redis connected');
    return client;
  } catch (err) {
    logger.warn('Redis unavailable — running without cache (OK for local dev):', err.message);
    try { if (client) client.quit().catch(() => {}); } catch (_) {}
    client = null;
    return null;
  }
}

function getRedisClient() {
  return client;
}

module.exports = connectRedis;
module.exports.getRedisClient = getRedisClient;
