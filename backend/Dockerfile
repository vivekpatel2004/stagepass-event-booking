
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json ./
COPY backend/package.json backend/package.json
COPY frontend/package.json frontend/package.json

RUN npm install

COPY backend backend
COPY frontend frontend

RUN npm run db:generate -w backend
RUN npm run build -w backend

FROM node:22-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production

COPY package.json ./
COPY backend/package.json backend/package.json
COPY frontend/package.json frontend/package.json

RUN npm install --omit=dev

COPY --from=build /app/backend/dist backend/dist
COPY --from=build /app/backend/prisma backend/prisma
COPY --from=build /app/node_modules/.prisma node_modules/.prisma

EXPOSE 10000

CMD ["sh", "-c", "npm run db:deploy -w backend && npm run db:seed -w backend && npm run start -w backend"]
