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

const logger = createLogger('hr-service');
const app    = express();
const PORT   = process.env.PORT || 3007;

app.use(helmet()); app.use(cors({ origin: '*', credentials: true }));
app.use(express.json()); app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev', { stream: { write: (m) => logger.info(m.trim()) } }));
app.use(apiLimiter);

const swaggerSpec = swaggerJsdoc({
  definition: { openapi: '3.0.0', info: { title: 'HR Service API', version: '1.0.0',
      description: 'Employee, Attendance, Leave, Payroll, Recruitment management' },
    servers: [{ url: `http://localhost:${PORT}` }],
    components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer' } } } },
  apis: ['./src/routes/*.js', './src/models/*.js'],
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { customSiteTitle: 'HR Service API' }));
app.get('/health', (_req, res) => res.json({ status: 'healthy', service: 'hr-service' }));

app.use('/api/employees',   require('./routes/employee.routes'));
app.use('/api/attendance',  require('./routes/attendance.routes'));
app.use('/api/leaves',      require('./routes/leave.routes'));
app.use('/api/payroll',     require('./routes/payroll.routes'));
app.use('/api/departments', require('./routes/department.routes'));

app.use(errorHandler);

mongoose.connect(process.env.MONGODB_URI)
  .then(() => { logger.info('MongoDB connected');
    app.listen(PORT, () => logger.info(` HR Service on :${PORT} | Docs: /api-docs`)); })
  .catch((e) => { logger.error(e); process.exit(1); });

module.exports = app;
