FROM node:20-alpine

WORKDIR /app

# Install pm2 globally
RUN npm install -g pm2

# Copy the entire project
COPY . .

# Install dependencies for all services
RUN npm install --prefix shared
RUN npm install --prefix api-gateway
RUN npm install --prefix services/auth-service
RUN npm install --prefix services/user-service
RUN npm install --prefix services/customer-service
RUN npm install --prefix services/sales-service
RUN npm install --prefix services/billing-service
RUN npm install --prefix services/inventory-service
RUN npm install --prefix services/hr-service
RUN npm install --prefix services/notification-service
RUN npm install --prefix services/report-service
RUN npm install --prefix services/file-service

# Expose the API Gateway port
EXPOSE 8080

# Start all services using PM2
CMD ["pm2-runtime", "start", "ecosystem.config.js"]
