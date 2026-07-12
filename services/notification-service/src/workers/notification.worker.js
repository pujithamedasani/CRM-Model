const { Worker, Queue } = require('bullmq');
const { createLogger }  = require('../../../../shared/src/middleware/logger');
const {
  sendWelcomeEmail,
  sendInvoiceEmail,
  sendLeaveNotification,
  sendSalaryNotification,
  sendEmail,
} = require('../utils/mailer');
const Notification = require('../models/Notification.model');

const logger = createLogger('notification-worker');
const redisConfig = { connection: { url: process.env.REDIS_URL || 'redis://localhost:6379' } };

const notificationQueue = new Queue('notifications', redisConfig);

function startWorkers(io) {
  const worker = new Worker('notifications', async (job) => {
    const { type, data } = job.data;
    logger.info(`Processing notification job: ${type}`);


    const notification = await Notification.create({
      type,
      userId:  data.userId,
      title:   data.title || type,
      message: data.message || '',
      data,
    });


    if (data.userId && io) {
      io.to(`user-${data.userId}`).emit('notification', {
        id:      notification._id,
        type,
        title:   notification.title,
        message: notification.message,
        createdAt: notification.createdAt,
      });
    }


    switch (type) {
      case 'WELCOME':
        await sendWelcomeEmail(data.email, data.name, data.role, data.tempPassword);
        break;
      case 'INVOICE_GENERATED':
        await sendInvoiceEmail(data.email, data.customerName, data.invoiceNumber, data.pdfBuffer);
        break;
      case 'LEAVE_UPDATE':
        await sendLeaveNotification(data.email, data.employeeName, data.leaveType, data.status, data.startDate, data.endDate);
        break;
      case 'SALARY_PAID':
        await sendSalaryNotification(data.email, data.employeeName, data.month, data.year, data.netPay);
        break;
      case 'CUSTOM_EMAIL':
        await sendEmail({ to: data.email, subject: data.subject, html: data.html });
        break;
      default:
        logger.warn(`Unknown notification type: ${type}`);
    }

    return { success: true, notificationId: notification._id };
  }, { ...redisConfig, concurrency: 5 });

  worker.on('completed', (job) => logger.info(`Job ${job.id} completed`));
  worker.on('failed',    (job, err) => logger.error(`Job ${job.id} failed:`, err.message));

  logger.info(' Notification workers started');
  return worker;
}

module.exports = { notificationQueue, startWorkers };
