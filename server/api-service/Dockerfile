# 1. Base Image
FROM node:20-alpine AS base
WORKDIR /app

# 2. Dependencies
FROM base AS deps
COPY package*.json ./
RUN npm ci

# 3. Build
FROM deps AS build
COPY . .
RUN npx prisma generate
RUN npm run build

# 4. Production Image
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/prisma.config.ts ./prisma.config.ts
COPY --from=build /app/package.json ./

EXPOSE 3000

CMD ["node", "dist/main.js"]