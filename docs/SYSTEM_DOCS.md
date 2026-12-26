# ATECH Fitness — System Documentation

**Version:** v3.0.1-spec
**Architecture:** React Native (Expo TypeScript) Mobile-First, Online-First + Next.js Public Web Portal + Fastify/WebSocket/BullMQ API + PostgreSQL/PostGIS + Redis

## 1. Monorepo Layout

- `apps/mobile` — React Native (Expo + TypeScript, `expo-router`, MapLibre Native, `expo-location`, `expo-sqlite`, `expo-speech`, `lucide-react-native`).
- `apps/web` — Next.js App Router (TypeScript) for zero-login public run pages (`/run/[slug]`), OpenGraph image generation (`/api/og/run/[slug]`), live spectator cheer pages, and Admin/Organizer portal.
- `apps/api` — Fastify REST API + WebSocket server (live GPS streaming & Live Race Rooms) + BullMQ workers (privacy-zone clipping, map matching, road extraction, anti-cheat screening, replay rendering).
- `packages/db` — PostgreSQL 16 + PostGIS 3.4 + Prisma ORM schema, migrations, and spatial helpers.
- `packages/shared` — ATECH/Artex design tokens, TypeScript domain types, Zod validation schemas, telemetry formatters, and API envelope helpers.
- `packages/ui` — Shared React web UI primitives themed with ATECH Elevated Deep Slate (`#0F172A` / `#1E293B`) and Lucide icons.

## 2. Core Engineering Standards

- **Zero Emojis Policy:** Strictly prohibited in UI, code, comments, commit messages, and documentation. Use Lucide Icons everywhere.
- **Localization:** Default timezone `Asia/Manila` (`UTC+8`). Monetary values stored as `DECIMAL(10,2)` with PHP (`₱`) default.
- **Data Safety:** Soft deletes (`is_deleted`, `deleted_at`) on all core tables. Automatic Home/Office Privacy Zone masking (`200m-1000m`) on all public geometry outputs.
- **Git Governance:** 1 Step = 1 Atomic Conventional Commit; 1 Phase = 1 Git Push after passing the Phase Exit Gate.

## 3. Production API & Web Routes (v1.0.0)

- **Health & Infra:** `GET /api/health`
- **Auth, RBAC & RA 10173 Privacy:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me`, `GET /api/auth/export`, `DELETE /api/auth/account`, `CRUD /api/privacy-zones`
- **GPS Tracking & Road Intelligence:** `POST /api/activities`, `GET /api/activities`, `POST /api/activities/:id/replay-mp4`, `GET /api/public/run/:slug`, `WS /ws/gps/:sessionId`, `GET /api/roads`, `GET /api/roads/heatmap`, `GET /api/activities/:id/roads`
- **Virtual Marathons & Live Race Rooms:** `GET/POST /api/challenges`, `POST /api/challenges/:id/register`, `PATCH /api/registrations/:id/distance`, `POST /api/registrations/:id/cancel`, `POST /api/registrations/:id/progress`, `GET /api/ecert/:qrCode`, `POST /api/live-races/join`, `POST /api/live-races/:roomId/telemetry`, `WS /ws/live-race/:roomId`, `GET /api/spectator/:token`, `POST /api/spectator/:token/cheer`
- **Modular Checkout & Fulfillment:** `POST /api/payments/checkout`, `POST /api/payments/webhook`, `GET /api/fulfillment/orders`, `PATCH /api/fulfillment/orders/:id`
- **Gamification & Safety:** `GET /api/gamification/summary`, `GET/POST /api/medals`, `GET/POST /api/gear/shoes`, `POST /api/gear/shoes/:id/log-km`, `GET /api/clubs/battles`, `POST /api/clubs/:id/join`, `GET /api/segments`, `POST /api/segments/:id/efforts`, `POST /api/safety/anti-cheat/screen`, `GET/PATCH /api/admin/anti-cheat/flags`, `GET /api/safety/heat-advisory`, `POST /api/safety/sos`, `POST /api/safety/sos/:id/resolve`, `POST /api/safety/treadmill-calibrate`
- **Public Zero-Login Web Routes (`apps/web`):** `/`, `/run/[slug]`, `/api/og/run/[slug]`, `/live/[token]`, `/privacy`, `/terms`
