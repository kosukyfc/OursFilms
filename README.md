# StreamFlix 🎬

A production-ready Netflix clone built with Next.js 15, NestJS 10, and a full modern stack.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15 (App Router) + React 19 + TypeScript |
| Styling | Tailwind CSS + Framer Motion + Radix UI |
| State | Zustand + TanStack Query |
| Backend | NestJS 10 + Prisma ORM |
| Database | PostgreSQL 16 + Redis 7 |
| Auth | JWT (access + refresh tokens) + OAuth |
| Video | Shaka Player + HLS.js + FFmpeg (BullMQ) |
| Storage | AWS S3 / MinIO + CloudFront |
| Real-time | Socket.io |
| Billing | Stripe |
| Monorepo | Turborepo |
| CI/CD | GitHub Actions + Docker |

## Quick Start

### Prerequisites
- Node.js 20+
- Docker + Docker Compose
- FFmpeg (for local transcoding)

### 1. Clone & Install

```bash
git clone https://github.com/your-org/streamflix.git
cd streamflix
npm install
```

### 2. Environment Setup

```bash
cp .env.example apps/api/.env
cp .env.example apps/web/.env.local
# Edit both files with your values
```

### 3. Start Infrastructure

```bash
docker-compose up -d postgres redis minio
```

### 4. Database Setup

```bash
cd apps/api
npx prisma migrate dev --name init
npx ts-node prisma/seed.ts
```

### 5. Start Development

```bash
# From root
npm run dev
```

- Frontend: http://localhost:3000
- API: http://localhost:4000/api
- Swagger: http://localhost:4000/api/docs
- MinIO Console: http://localhost:9001

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@streamflix.com | Admin123! |
| User | demo@streamflix.com | Demo123! |

## Production Deployment

### Docker Compose

```bash
docker-compose up -d
```

### Environment Variables

See `.env.example` for all required variables.

### MinIO Setup (dev)

After starting MinIO, create the `streamflix` bucket:
```bash
# Via MinIO console at http://localhost:9001
# Or via mc CLI:
mc alias set local http://localhost:9000 minioadmin minioadmin123
mc mb local/streamflix
mc anonymous set download local/streamflix
```

## Features

### Phase 1 (MVP) ✅
- [x] User registration + login + JWT auth
- [x] Multi-profile system (up to 5 profiles)
- [x] Kid profiles with content filtering
- [x] Profile PIN protection
- [x] Content catalog (movies + series)
- [x] HLS adaptive streaming (Shaka Player)
- [x] Watch progress tracking
- [x] Continue watching
- [x] My List

### Phase 2 ✅
- [x] Advanced video player with full controls
- [x] Focus Mode (immersive lock)
- [x] AI recommendations (content-based + collaborative)
- [x] Home rows (trending, new, recommended)
- [x] Content detail pages with episode lists
- [x] Search with filters
- [x] Rating system (thumbs + stars)
- [x] Real-time sync via Socket.io

### Phase 3 ✅
- [x] Admin panel with analytics
- [x] FFmpeg transcoding pipeline (BullMQ)
- [x] Stripe subscription billing
- [x] Multi-language subtitles
- [x] In-app notifications
- [x] Docker + CI/CD
- [x] Swagger API docs

## API Documentation

Swagger UI available at `/api/docs` in development.

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for system diagrams.

## License

MIT
