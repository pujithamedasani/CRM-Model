const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'CRM — Auth Service API',
      version: '1.0.0',
      description: 'Authentication, Authorization, JWT, Refresh Tokens, and RBAC',
    },
    servers: [{ url: 'http://localhost:3001', description: 'Auth Service' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
      schemas: {
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email:    { type: 'string', format: 'email', example: 'admin@crm.com' },
            password: { type: 'string', format: 'password', example: 'Admin@1234' },
          },
        },
        RegisterRequest: {
          type: 'object',
          required: ['name', 'email', 'password', 'role'],
          properties: {
            name:     { type: 'string', example: 'John Doe' },
            email:    { type: 'string', format: 'email', example: 'john@crm.com' },
            password: { type: 'string', example: 'SecurePass@123' },
            role:     { type: 'string', enum: ['admin','hr','sales','manager','employee','accountant'] },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            success:      { type: 'boolean', example: true },
            message:      { type: 'string',  example: 'Login successful' },
            accessToken:  { type: 'string' },
            refreshToken: { type: 'string' },
            user: {
              type: 'object',
              properties: {
                id:          { type: 'string' },
                name:        { type: 'string' },
                email:       { type: 'string' },
                role:        { type: 'string' },
                permissions: { type: 'array', items: { type: 'string' } },
              },
            },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.js'],
};

module.exports = swaggerJsdoc(options);
