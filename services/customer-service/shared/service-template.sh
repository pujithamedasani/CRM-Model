#!/bin/bash
# ─── Service Bootstrap Template ───────────────────────────────────────────────
# Each service follows this exact pattern. Paste this template for new services.

: <<'TEMPLATE'
require('dotenv').config();
const express   = require('express');
const helmet    = require('helmet');
const cors      = require('cors');
const morgan    = require('morgan');
const mongoose  = require('mongoose');
const swaggerUi = require('swagger-ui-express');
const { createLogger }  = require('../../../shared/src/middleware/logger');
const { apiLimiter }    = require('../../../shared/src/middleware/rateLimiter');
const { errorHandler }  = require('../../../shared/src/middleware/errorHandler');

const logger = createLogger('SERVICE_NAME');
const app    = express();
const PORT   = process.env.PORT || XXXX;

app.use(helmet());
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());
app.use(morgan('dev', { stream: { write: (m) => logger.info(m.trim()) } }));
app.use(apiLimiter);

// Swagger
const swaggerSpec = require('./config/swagger');
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { customSiteTitle: 'SERVICE_NAME API' }));

// Health
app.get('/health', (_req, res) => res.json({ status: 'healthy', service: 'SERVICE_NAME' }));

// Routes
app.use('/api/RESOURCE', require('./routes/RESOURCE.routes'));

app.use(errorHandler);

async function bootstrap() {
  await mongoose.connect(process.env.MONGODB_URI);
  logger.info('MongoDB connected');
  app.listen(PORT, () => logger.info(`SERVICE_NAME running on :${PORT}`));
}
bootstrap().catch((e) => { logger.error(e); process.exit(1); });
module.exports = app;
TEMPLATE
