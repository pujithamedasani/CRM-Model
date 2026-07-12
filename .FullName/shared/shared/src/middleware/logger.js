const winston = require('winston');

const { combine, timestamp, printf, colorize, errors } = winston.format;

/** Custom log format */
const logFormat = printf(({ level, message, timestamp, stack, service, ...meta }) => {
  const svc = service ? `[${service}]` : '';
  const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
  return `${timestamp} ${level} ${svc} ${stack || message}${metaStr}`;
});

/**
 * Creates a Winston logger instance for a given service.
 * @param {string} serviceName
 */
function createLogger(serviceName = 'service') {
  return winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    defaultMeta: { service: serviceName },
    format: combine(
      errors({ stack: true }),
      timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      logFormat,
    ),
    transports: [
      new winston.transports.Console({
        format: combine(
          colorize({ all: true }),
          errors({ stack: true }),
          timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
          logFormat,
        ),
      }),
      new winston.transports.File({
        filename: `logs/${serviceName}-error.log`,
        level: 'error',
      }),
      new winston.transports.File({
        filename: `logs/${serviceName}-combined.log`,
      }),
    ],
    exceptionHandlers: [
      new winston.transports.File({ filename: `logs/${serviceName}-exceptions.log` }),
    ],
  });
}

module.exports = { createLogger };
