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
