const mongoose = require('mongoose');
const { createLogger } = require('../../../../shared/src/middleware/logger');

const logger = createLogger('auth-service');

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not defined in environment');

  try {
    await mongoose.connect(uri);
    logger.info(`MongoDB connected: ${mongoose.connection.name}`);

    mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));
    mongoose.connection.on('reconnected', () => logger.info('MongoDB reconnected'));
  } catch (err) {
    logger.error('MongoDB connection failed:', err.message);
    throw err;
  }
}

module.exports = connectDB;
