FROM node:22-alpine AS base
RUN apk add --no-cache ffmpeg
WORKDIR /app

FROM base AS deps
COPY package.json turbo.json ./
COPY apps/api/package.json ./apps/api/
COPY packages/types/package.json ./packages/types/
COPY packages/config/package.json ./packages/config/
RUN npm install --workspace=@streamflix/api --workspace=@streamflix/types --workspace=@streamflix/config

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx turbo run build --filter=@streamflix/api
RUN npx prisma generate --schema=apps/api/prisma/schema.prisma

FROM base AS runner
COPY --from=builder /app/apps/api/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/api/prisma ./prisma
COPY --from=builder /app/apps/api/package.json ./

EXPOSE 4000
CMD ["node", "dist/main"]
