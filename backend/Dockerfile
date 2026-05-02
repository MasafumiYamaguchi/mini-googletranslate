FROM node:22-slim AS deps

WORKDIR /backend

COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-slim AS builder

WORKDIR /backend

COPY --from=deps /backend/node_modules ./node_modules

FROM node:22-slim AS runner

WORKDIR /backend

ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY --from=builder /backend/node_modules ./node_modules
COPY . .

EXPOSE 3000

CMD [ "node", "src/index.ts" ]