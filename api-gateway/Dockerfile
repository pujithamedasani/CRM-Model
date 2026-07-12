FROM node:20-alpine

# Install curl for health checks
RUN apk add --no-cache curl

WORKDIR /app

# Copy package files first (layer cache optimization)
COPY package*.json ./
RUN npm install --omit=dev --legacy-peer-deps

# Copy shared library
COPY shared ./shared

# Copy app source
COPY src ./src

# Create logs directory
RUN mkdir -p logs

EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
  CMD curl -f http://localhost:8080/health || exit 1

CMD ["node", "src/index.js"]
