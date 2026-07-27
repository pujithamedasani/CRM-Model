module.exports = {
  apps: [
    { name: "api-gateway", script: "npm", args: "run dev", cwd: "./api-gateway", env: { PORT: 8080 } },
    { name: "auth", script: "npm", args: "run dev", cwd: "./services/auth-service", env: { PORT: 3001 } },
    { name: "user", script: "npm", args: "run dev", cwd: "./services/user-service", env: { PORT: 3002 } },
    { name: "customer", script: "npm", args: "run dev", cwd: "./services/customer-service", env: { PORT: 3003 } },
    { name: "sales", script: "npm", args: "run dev", cwd: "./services/sales-service", env: { PORT: 3004 } },
    { name: "billing", script: "npm", args: "run dev", cwd: "./services/billing-service", env: { PORT: 3005 } },
    { name: "inventory", script: "npm", args: "run dev", cwd: "./services/inventory-service", env: { PORT: 3006 } },
    { name: "hr", script: "npm", args: "run dev", cwd: "./services/hr-service", env: { PORT: 3007 } },
    { name: "notification", script: "npm", args: "run dev", cwd: "./services/notification-service", env: { PORT: 3008 } },
    { name: "report", script: "npm", args: "run dev", cwd: "./services/report-service", env: { PORT: 3009 } },
    { name: "file", script: "npm", args: "run dev", cwd: "./services/file-service", env: { PORT: 3010 } }
  ]
};
