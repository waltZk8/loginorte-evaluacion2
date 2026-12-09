FROM node:25-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html ./
COPY src ./src
COPY scripts ./scripts
ARG APP_VERSION=local
ENV APP_VERSION=$APP_VERSION
RUN npm run build

FROM node:25-alpine AS production
WORKDIR /app
ENV NODE_ENV=production PORT=8080
COPY --from=build --chown=node:node /app/dist ./dist
COPY --chown=node:node server.mjs ./server.mjs
COPY --chown=node:node lib ./lib
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:$PORT/version.json || exit 1
CMD ["node", "server.mjs"]
