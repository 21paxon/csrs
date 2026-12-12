FROM node:24-bookworm-slim

ENV NODE_ENV=production
ENV PORT=3000

WORKDIR /app

COPY backend/package*.json ./

RUN npm ci --omit=dev --no-audit --no-fund \
    && npm cache clean --force

COPY --chown=node:node backend/ ./

# Copy frontend files to the path expected by the backend
COPY --chown=node:node frontend/ /frontend/

RUN mkdir -p uploads \
    && chown -R node:node /app

USER node

EXPOSE 3000

CMD ["node", "src/server.js"]
