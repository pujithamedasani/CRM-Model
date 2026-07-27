FROM node:20-alpine

WORKDIR /app

# Install pm2 globally
RUN npm install -g pm2

# Copy the entire project
COPY . .

# Install dependencies for all services
RUN npm install --prefix shared --legacy-peer-deps
RUN npm install --prefix api-gateway --legacy-peer-deps
RUN npm install --prefix services/auth-service --legacy-peer-deps
RUN npm install --prefix services/user-service --legacy-peer-deps
RUN npm install --prefix services/customer-service --legacy-peer-deps
RUN npm install --prefix services/sales-service --legacy-peer-deps
RUN npm install --prefix services/billing-service --legacy-peer-deps
RUN npm install --prefix services/inventory-service --legacy-peer-deps
RUN npm install --prefix services/hr-service --legacy-peer-deps
RUN npm install --prefix services/notification-service --legacy-peer-deps
RUN npm install --prefix services/report-service --legacy-peer-deps
RUN npm install --prefix services/file-service --legacy-peer-deps

# Expose the API Gateway port
EXPOSE 8080

# Start all services using PM2
CMD ["pm2-runtime", "start", "ecosystem.config.js"]
