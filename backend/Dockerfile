FROM node:22-alpine

WORKDIR /app

COPY backend/package*.json ./
RUN npm ci --omit=dev

COPY --chown=node:node backend/ ./
RUN mkdir -p /app/uploads && chown -R node:node /app

ENV NODE_ENV=production
EXPOSE 5000

USER node
CMD ["node", "server.js"]