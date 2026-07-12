require('dotenv').config();
const express   = require('express');
const helmet    = require('helmet');
const cors      = require('cors');
const morgan    = require('morgan');
const mongoose  = require('mongoose');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const { createLogger } = require('../../../shared/src/middleware/logger');
const { apiLimiter }   = require('../../../shared/src/middleware/rateLimiter');
const { errorHandler } = require('../../../shared/src/middleware/errorHandler');

const logger = createLogger('billing-service');
const app    = express();
const PORT   = process.env.PORT || 3005;

app.use(helmet()); app.use(cors({ origin: '*', credentials: true }));
app.use(express.json()); app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev', { stream: { write: (m) => logger.info(m.trim()) } }));
app.use(apiLimiter);

const swaggerSpec = swaggerJsdoc({
  definition: { openapi: '3.0.0', info: { title: 'Billing Service API', version: '1.0.0',
      description: 'Invoice, GST, Payment, Credit Note management' },
    servers: [{ url: `http://localhost:${PORT}` }],
    components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer' } } } },
  apis: ['./src/routes/*.js', './src/models/*.js'],
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { customSiteTitle: 'Billing Service API' }));
app.get('/health', (_req, res) => res.json({ status: 'healthy', service: 'billing-service' }));

app.use('/api/invoices', require('./routes/invoice.routes'));
app.use('/api/payments', require('./routes/payment.routes'));

app.use(errorHandler);

mongoose.connect(process.env.MONGODB_URI)
  .then(() => { logger.info('MongoDB connected');
    app.listen(PORT, () => logger.info(` Billing Service on :${PORT} | Docs: /api-docs`)); })
  .catch((e) => { logger.error(e); process.exit(1); });

module.exports = app;

