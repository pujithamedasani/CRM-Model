require('dotenv').config();
const express   = require('express');
const helmet    = require('helmet');
const cors      = require('cors');
const morgan    = require('morgan');
const swaggerUi = require('swagger-ui-express');

const connectDB      = require('./config/database');
const connectRedis   = require('./config/redis');
const swaggerSpec    = require('./config/swagger');
const authRoutes     = require('./routes/auth.routes');
const roleRoutes     = require('./routes/role.routes');
const { errorHandler } = require('../../../shared/src/middleware/errorHandler');
const { createLogger } = require('../../../shared/src/middleware/logger');
const { apiLimiter }   = require('../../../shared/src/middleware/rateLimiter');

const logger = createLogger('auth-service');
const app    = express();
const PORT   = process.env.PORT || 3001;

app.use(helmet());
app.use(cors({ origin: process.env.ALLOWED_ORIGINS?.split(',') || '*', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev', { stream: { write: (m) => logger.info(m.trim()) } }));
app.use(apiLimiter);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'CRM Auth Service API',
  customCss: '.swagger-ui .topbar { background: #0f3460; }',
}));

app.get('/health', (_req, res) => {
  res.json({ status: 'healthy', service: 'auth-service', timestamp: new Date().toISOString() });
});

app.use('/api/auth',  authRoutes);
app.use('/api/roles', roleRoutes);

app.use(errorHandler);

async function bootstrap() {
  await connectDB();
  await connectRedis();
  app.listen(PORT, () => {
    logger.info(` Auth Service running on http://localhost:${PORT}`);
    logger.info(` Swagger docs at http://localhost:${PORT}/api-docs`);
  });
}

bootstrap().catch((err) => {
  logger.error('Failed to start auth service', err);
  process.exit(1);
});

module.exports = app;

