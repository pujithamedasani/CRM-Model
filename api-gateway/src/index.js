require('dotenv').config();
const express    = require('express');
const helmet     = require('helmet');
const cors       = require('cors');
const morgan     = require('morgan');
const swaggerUi  = require('swagger-ui-express');

const { createLogger }  = require('../../shared/src/middleware/logger');
const { apiLimiter }    = require('../../shared/src/middleware/rateLimiter');
const { errorHandler }  = require('../../shared/src/middleware/errorHandler');
const proxyRouter       = require('./routes/proxy');
const swaggerSpec       = require('./config/swagger');

const logger = createLogger('api-gateway');
const app    = express();
const PORT   = process.env.PORT || 8080;

app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',')
    : ['http://localhost:3000', 'http://localhost:80', 'http://localhost:5173', 'https://crm1-model.netlify.app', 'https://crm-model-five.vercel.app'],
  methods:     ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  credentials: true,
}));

app.use(morgan('combined', {
  stream: { write: (msg) => logger.info(msg.trim()) },
}));

app.use(apiLimiter);

app.use((req, _res, next) => {
  req.headers['x-request-id'] = req.headers['x-request-id'] ||
    `gw-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  next();
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'CRM API Gateway',
  customCss: '.swagger-ui .topbar { background: #1a1a2e; }',
}));

app.get('/health', (_req, res) => {
  res.json({
    status: 'healthy',
    service: 'api-gateway',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptime: `${Math.floor(process.uptime())}s`,
  });
});

app.get('/', (_req, res) => {
  res.json({
    message: 'CRM API Gateway',
    version: '1.0.0',
    docs: '/api-docs',
    health: '/health',
    services: {
      auth:         `${process.env.AUTH_SERVICE_URL}/api-docs`,
      users:        `${process.env.USER_SERVICE_URL}/api-docs`,
      customers:    `${process.env.CUSTOMER_SERVICE_URL}/api-docs`,
      sales:        `${process.env.SALES_SERVICE_URL}/api-docs`,
      billing:      `${process.env.BILLING_SERVICE_URL}/api-docs`,
      inventory:    `${process.env.INVENTORY_SERVICE_URL}/api-docs`,
      hr:           `${process.env.HR_SERVICE_URL}/api-docs`,
      notifications:`${process.env.NOTIFICATION_SERVICE_URL}/api-docs`,
      reports:      `${process.env.REPORT_SERVICE_URL}/api-docs`,
      files:        `${process.env.FILE_SERVICE_URL}/api-docs`,
    },
  });
});

app.use('/api', proxyRouter);

app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(` API Gateway running on http://localhost:${PORT}`);
  logger.info(` Swagger docs at http://localhost:${PORT}/api-docs`);
});

module.exports = app;
