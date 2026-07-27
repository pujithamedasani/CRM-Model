const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const jwt = require('jsonwebtoken');
const { authLimiter } = require('../../../shared/src/middleware/rateLimiter');

const router = express.Router();

const SERVICES = {
  auth:         process.env.AUTH_SERVICE_URL         || 'http://localhost:3001',
  users:        process.env.USER_SERVICE_URL          || 'http://localhost:3002',
  customers:    process.env.CUSTOMER_SERVICE_URL      || 'http://localhost:3003',
  sales:        process.env.SALES_SERVICE_URL         || 'http://localhost:3004',
  billing:      process.env.BILLING_SERVICE_URL       || 'http://localhost:3005',
  inventory:    process.env.INVENTORY_SERVICE_URL     || 'http://localhost:3006',
  hr:           process.env.HR_SERVICE_URL            || 'http://localhost:3007',
  notifications:process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3008',
  reports:      process.env.REPORT_SERVICE_URL        || 'http://localhost:3009',
  files:        process.env.FILE_SERVICE_URL          || 'http://localhost:3010',
};

const PUBLIC_ROUTES = [
  { method: 'POST', path: /^\/(api\/)?auth\/login$/ },
  { method: 'POST', path: /^\/(api\/)?auth\/register$/ },
  { method: 'POST', path: /^\/(api\/)?auth\/refresh$/ },
  { method: 'GET',  path: /^\/(api\/)?health$/ },
];

function isPublicRoute(req) {
  return PUBLIC_ROUTES.some(
    (r) => r.method === req.method && r.path.test(req.path),
  );
}

function verifyToken(req, res, next) {
  if (isPublicRoute(req)) return next();

  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
  }

  try {
    const token   = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.headers['x-user-id']          = decoded.userId || '';
    req.headers['x-user-role']        = decoded.role || '';
    req.headers['x-user-permissions'] = JSON.stringify(decoded.permissions || []);
    req.headers['x-user-email']       = decoded.email || '';
    next();
  } catch (err) {
    const msg = err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token';
    return res.status(401).json({ success: false, message: msg });
  }
}

function makeProxy(targetUrl, prefix) {
  return createProxyMiddleware({
    target:       targetUrl,
    changeOrigin: true,
    pathRewrite:  (path) => prefix + path,
    on: {
      error: (err, _req, res) => {
        console.error(`[Gateway] Proxy error → ${targetUrl}:`, err.message);
        res.status(502).json({
          success: false,
          message: 'Service temporarily unavailable. Please try again.',
        });
      },
    },
  });
}

router.use(verifyToken);

router.use('/auth', authLimiter, makeProxy(SERVICES.auth, '/api/auth'));

router.use('/users',         makeProxy(SERVICES.users,        '/api/users'));
router.use('/customers',     makeProxy(SERVICES.customers,    '/api/customers'));
router.use('/leads',         makeProxy(SERVICES.customers,    '/api/leads'));
router.use('/sales',         makeProxy(SERVICES.sales,        '/api/sales'));
router.use('/opportunities', makeProxy(SERVICES.sales,        '/api/opportunities'));
router.use('/quotations',    makeProxy(SERVICES.sales,        '/api/quotations'));
router.use('/orders',        makeProxy(SERVICES.sales,        '/api/orders'));
router.use('/billing',       makeProxy(SERVICES.billing,      '/api/billing'));
router.use('/invoices',      makeProxy(SERVICES.billing,      '/api/invoices'));
router.use('/products',      makeProxy(SERVICES.inventory,    '/api/products'));
router.use('/stock',         makeProxy(SERVICES.inventory,    '/api/stock'));
router.use('/suppliers',     makeProxy(SERVICES.inventory,    '/api/suppliers'));
router.use('/inventory',     makeProxy(SERVICES.inventory,    '/api/inventory'));
router.use('/hr',            makeProxy(SERVICES.hr,           '/api/hr'));
router.use('/employees',     makeProxy(SERVICES.hr,           '/api/employees'));
router.use('/leaves',        makeProxy(SERVICES.hr,           '/api/leaves'));
router.use('/payroll',       makeProxy(SERVICES.hr,           '/api/payroll'));
router.use('/attendance',    makeProxy(SERVICES.hr,           '/api/attendance'));
router.use('/departments',   makeProxy(SERVICES.hr,           '/api/departments'));
router.use('/notifications', makeProxy(SERVICES.notifications,'/api/notifications'));
router.use('/reports',       makeProxy(SERVICES.reports,      '/api/reports'));
router.use('/files',         makeProxy(SERVICES.files,        '/api/files'));

// WebSocket routing for Socket.io
router.use('/socket.io', createProxyMiddleware({
  target: SERVICES.notifications,
  changeOrigin: true,
  ws: true,
}));

module.exports = router;
