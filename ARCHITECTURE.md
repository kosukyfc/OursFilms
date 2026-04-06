# StreamFlix Architecture

## System Overview

```mermaid
graph TB
    subgraph Client["Client Layer"]
        Browser["Browser / PWA"]
        Mobile["Mobile (Responsive)"]
    end

    subgraph CDN["CDN Layer"]
        CF["CloudFront / CDN"]
    end

    subgraph Frontend["Frontend (Vercel / Docker)"]
        Next["Next.js 15\nApp Router + React 19"]
    end

    subgraph API["API Layer"]
        NestJS["NestJS 10\nREST API"]
        WS["Socket.io\nWebSocket Gateway"]
    end

    subgraph Queue["Queue Layer"]
        Bull["BullMQ\nJob Queue"]
        Worker["Transcode Worker\nFFmpeg"]
    end

    subgraph Storage["Storage Layer"]
        S3["AWS S3 / MinIO\nVideo + Assets"]
        Redis["Redis 7\nCache + Sessions"]
        PG["PostgreSQL 16\nPrimary DB"]
    end

    subgraph Monitoring["Observability"]
        Sentry["Sentry\nError Tracking"]
        Prom["Prometheus\nMetrics"]
        Grafana["Grafana\nDashboards"]
    end

    Browser --> CF
    Mobile --> CF
    CF --> Next
    Next --> NestJS
    Next --> WS
    NestJS --> PG
    NestJS --> Redis
    NestJS --> S3
    NestJS --> Bull
    Bull --> Worker
    Worker --> S3
    NestJS --> Sentry
    NestJS --> Prom
    Prom --> Grafana
```

## Video Pipeline

```mermaid
sequenceDiagram
    participant Admin
    participant API
    participant Queue as BullMQ
    participant Worker as FFmpeg Worker
    participant S3

    Admin->>API: POST /videos/upload (multipart)
    API->>S3: Upload original file
    API->>Queue: Enqueue transcode job
    API-->>Admin: { videoId, jobId, status: PENDING }

    Queue->>Worker: Process job
    Worker->>S3: Download original
    Worker->>Worker: Transcode to HLS\n(240p/480p/720p/1080p)
    Worker->>S3: Upload HLS segments + playlists
    Worker->>API: Update status: READY

    Note over Worker,S3: master.m3u8 + rendition playlists\n+ .ts segments
```

## Auth Flow

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant DB
    participant Redis

    Client->>API: POST /auth/login
    API->>DB: Verify credentials
    DB-->>API: User record
    API->>DB: Create session (refreshToken)
    API-->>Client: { accessToken (15m), refreshToken (30d) }

    Note over Client: Store in Zustand + localStorage

    Client->>API: Request with Bearer token
    API->>API: Verify JWT
    API-->>Client: Response

    Note over Client,API: Token expired (401)
    Client->>API: POST /auth/refresh
    API->>DB: Verify refreshToken
    API->>DB: Rotate refreshToken
    API-->>Client: New { accessToken, refreshToken }
```

## Data Model Summary

```
User (1) ──── (N) Profile
User (1) ──── (N) Session
User (1) ──── (N) Notification

Profile (1) ──── (N) WatchProgress
Profile (1) ──── (N) WatchHistory
Profile (1) ──── (N) Rating
Profile (1) ──── (N) MyList

Content (1) ──── (N) Season ──── (N) Episode
Content (1) ──── (1) Video
Episode (1) ──── (1) Video
Video (1) ──── (N) Subtitle
Video (1) ──── (N) AudioTrack
Video (1) ──── (N) TranscodeJob
```

## Folder Structure

```
streamflix/
├── apps/
│   ├── api/                    # NestJS backend
│   │   ├── src/
│   │   │   ├── auth/           # JWT + OAuth
│   │   │   ├── users/          # User management
│   │   │   ├── profiles/       # Multi-profile
│   │   │   ├── content/        # Movies & series
│   │   │   ├── video/          # Streaming + transcode
│   │   │   ├── watch/          # Progress tracking
│   │   │   ├── recommendations/# AI recommendations
│   │   │   ├── admin/          # Admin panel API
│   │   │   ├── billing/        # Stripe integration
│   │   │   ├── notifications/  # Push + in-app
│   │   │   ├── gateway/        # Socket.io
│   │   │   ├── storage/        # S3/MinIO
│   │   │   ├── redis/          # Cache layer
│   │   │   └── prisma/         # ORM service
│   │   └── prisma/
│   │       ├── schema.prisma   # Full data model
│   │       └── seed.ts         # Demo data
│   └── web/                    # Next.js 15 frontend
│       └── src/
│           ├── app/            # App Router pages
│           ├── components/     # React components
│           │   ├── auth/       # Login/Register
│           │   ├── browse/     # Home + carousels
│           │   ├── content/    # Detail pages
│           │   ├── player/     # Shaka Player
│           │   ├── profiles/   # Profile selector
│           │   ├── admin/      # Admin panel
│           │   └── layout/     # Navbar
│           ├── store/          # Zustand stores
│           └── lib/            # API client + utils
├── packages/
│   ├── types/                  # Shared TypeScript types
│   └── config/                 # Shared config + Tailwind
├── docker-compose.yml
├── turbo.json
└── .github/workflows/ci.yml
```
