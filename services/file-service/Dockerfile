FROM node:20-alpine
RUN apk add --no-cache curl
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev --legacy-peer-deps
COPY shared ./shared
COPY src ./src
RUN mkdir -p uploads logs
EXPOSE 3010
HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
  CMD curl -f http://localhost:3010/health || exit 1
CMD ["node", "src/index.js"]
