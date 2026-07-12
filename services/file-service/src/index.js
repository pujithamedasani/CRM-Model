require('dotenv').config();
const express   = require('express');
const helmet    = require('helmet');
const cors      = require('cors');
const morgan    = require('morgan');
const path      = require('path');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const { createLogger } = require('../../../shared/src/middleware/logger');
const { apiLimiter, uploadLimiter } = require('../../../shared/src/middleware/rateLimiter');
const { errorHandler } = require('../../../shared/src/middleware/errorHandler');

const logger = createLogger('file-service');
const app    = express();
const PORT   = process.env.PORT || 3010;
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads');

const fs = require('fs');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

app.use(helmet()); app.use(cors({ origin: '*', credentials: true }));
app.use(express.json()); app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev', { stream: { write: (m) => logger.info(m.trim()) } }));
app.use(apiLimiter);

app.use('/uploads', express.static(UPLOAD_DIR));

const swaggerSpec = swaggerJsdoc({
  definition: { openapi: '3.0.0', info: { title: 'File Service API', version: '1.0.0' },
    servers: [{ url: `http://localhost:${PORT}` }],
    components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer' } } } },
  apis: ['./src/routes/*.js'],
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { customSiteTitle: 'File Service API' }));
app.get('/health', (_req, res) => res.json({ status: 'healthy', service: 'file-service' }));

app.use('/api/files', uploadLimiter, require('./routes/file.routes'));

app.use(errorHandler);

app.listen(PORT, () => logger.info(`File Service on :${PORT} | Uploads: ${UPLOAD_DIR}`));
module.exports = app;
