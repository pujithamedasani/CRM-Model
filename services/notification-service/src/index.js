require('dotenv').config();
const express   = require('express');
const helmet    = require('helmet');
const cors      = require('cors');
const morgan    = require('morgan');
const mongoose  = require('mongoose');
const http      = require('http');
const { Server } = require('socket.io');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const { createLogger } = require('../../../shared/src/middleware/logger');
const { apiLimiter }   = require('../../../shared/src/middleware/rateLimiter');
const { errorHandler } = require('../../../shared/src/middleware/errorHandler');
const { startWorkers } = require('./workers/notification.worker');

const logger = createLogger('notification-service');
const app    = express();
const server = http.createServer(app);
const PORT   = process.env.PORT || 3008;

const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

app.set('io', io);

io.on('connection', (socket) => {
  logger.info(` Socket connected: ${socket.id}`);


  socket.on('join', (userId) => {
    socket.join(`user-${userId}`);
    logger.info(`Socket ${socket.id} joined room user-${userId}`);
  });

  socket.on('disconnect', () => logger.info(`Socket disconnected: ${socket.id}`));
});

app.use(helmet()); app.use(cors({ origin: '*', credentials: true }));
app.use(express.json()); app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev', { stream: { write: (m) => logger.info(m.trim()) } }));
app.use(apiLimiter);

const swaggerSpec = swaggerJsdoc({
  definition: { openapi: '3.0.0', info: { title: 'Notification Service API', version: '1.0.0' },
    servers: [{ url: `http://localhost:${PORT}` }],
    components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer' } } } },
  apis: ['./src/routes/*.js'],
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { customSiteTitle: 'Notification Service API' }));
app.get('/health', (_req, res) => res.json({ status: 'healthy', service: 'notification-service', socketConnections: io.engine.clientsCount }));

app.use('/api/notifications', require('./routes/notification.routes'));

app.use(errorHandler);

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    logger.info('MongoDB connected');
    startWorkers(io);
    server.listen(PORT, () => logger.info(` Notification Service on :${PORT} | Socket.IO ready`));
  })
  .catch((e) => { logger.error(e); process.exit(1); });

module.exports = { app, io };
