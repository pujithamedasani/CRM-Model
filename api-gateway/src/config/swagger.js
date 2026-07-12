const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'CRM System — API Gateway',
      version: '1.0.0',
      description: `
## CRM API Gateway

Single entry point for all CRM microservices.

All requests are authenticated via JWT Bearer token.

### Services
| Service | Port | Docs |
|---|---|---|
| Auth | 3001 | [/api-docs](http://localhost:3001/api-docs) |
| Users | 3002 | [/api-docs](http://localhost:3002/api-docs) |
| Customers | 3003 | [/api-docs](http://localhost:3003/api-docs) |
| Sales | 3004 | [/api-docs](http://localhost:3004/api-docs) |
| Billing | 3005 | [/api-docs](http://localhost:3005/api-docs) |
| Inventory | 3006 | [/api-docs](http://localhost:3006/api-docs) |
| HR | 3007 | [/api-docs](http://localhost:3007/api-docs) |
| Notifications | 3008 | [/api-docs](http://localhost:3008/api-docs) |
| Reports | 3009 | [/api-docs](http://localhost:3009/api-docs) |
| Files | 3010 | [/api-docs](http://localhost:3010/api-docs) |
      `,
      contact: { name: 'CRM Dev Team', email: 'dev@crm.internal' },
    },
    servers: [
      { url: 'http://localhost:8080', description: 'Development Gateway' },
      { url: 'http://localhost:80',   description: 'Nginx Production' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter the JWT token from /api/auth/login',
        },
      },
      schemas: {
        SuccessResponse: {
          type: 'object',
          properties: {
            success:   { type: 'boolean', example: true },
            message:   { type: 'string', example: 'Success' },
            data:      { type: 'object' },
            timestamp: { type: 'string', format: 'date-time' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Error message' },
          },
        },
        PaginationMeta: {
          type: 'object',
          properties: {
            total:   { type: 'integer', example: 100 },
            page:    { type: 'integer', example: 1 },
            limit:   { type: 'integer', example: 10 },
            pages:   { type: 'integer', example: 10 },
            hasNext: { type: 'boolean', example: true },
            hasPrev: { type: 'boolean', example: false },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.js'],
};

module.exports = swaggerJsdoc(options);
