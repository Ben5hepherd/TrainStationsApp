# Build Angular UI
FROM node:20 AS ui-build
WORKDIR /src/TrainStationsInfo
COPY TrainStationsInfo/package*.json ./
RUN npm ci
COPY TrainStationsInfo/ ./
RUN npm run build -- --configuration production

# Runtime image
FROM node:20-slim
WORKDIR /app

COPY TrainStationsInfo.BFF/package*.json ./
RUN npm ci --omit=dev
COPY TrainStationsInfo.BFF/server.js ./server.js
COPY --from=ui-build /src/TrainStationsInfo/dist/TrainStationsInfo ./public

ENV PORT=3000
ENV UI_DIRECTORY=/app/public

EXPOSE 3000
USER node

CMD ["node", "server.js"]
