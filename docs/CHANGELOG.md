# Changelog

All notable changes to ATECH Fitness are documented in this file.
Format follows Conventional Commits and semantic versioning per Phase Exit Gate.

## [1.0.0] - 2026-12-26

### Phase 6: Gamification, Anti-Cheat, Safety & Launch Hardening
- Implemented seasonal XP, streaks, 3D Digital Medal Shelf, 100% free community Segments & Leaderboards, Club vs. Club monthly mileage battles, and Shoe/Gear Rotation Tracker (`500-800 km` replacement alerts).
- Added Automated Anti-Cheat telemetry screening (`SPEED_SPIKE_VEHICLE`, `GPS_TELEPORT_JUMP`, `CADENCE_MISMATCH`, `DUPLICATE_GPX_FINGERPRINT`) with organizer/admin review queue, PAGASA-aligned Heat-Index hydration advisories, one-tap Emergency SOS GPS pin beacon, and indoor treadmill cadence calibration.
- Completed production security hardening (HSTS, CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` on both API and Web), Philippine Data Privacy Act (RA 10173) Privacy Policy & Terms pages, self-serve data export and account deletion, EAS Build profiles (`apps/mobile/eas.json`), and full E2E test suite.

## [0.6.0] - 2026-12-26

### Phase 5: Virtual Marathons, Live Race Rooms & Self-Serve Checkout
- Implemented the Virtual Challenge Engine (`single_shot`, `cumulative`, `streak`, `team_relay`), instant e-Bib generation (`ATECH-2026-XXXX`), verifiable QR e-Certificates, and self-serve in-app distance switching and cancellation before cutoff.
- Added WebSocket Live Race Rooms with Starting Corral countdown, live rank gaps, adaptive Ghost Runner pacer delta, zero-login Spectator Live Cheer page (`/live/[token]`), and audio cheer delivery.
- Integrated modular GCash/Maya/Card/InstaPay checkout (`free_digital`, `medal_only`, `full_kit` in `DECIMAL(10,2)` PHP) with HMAC-signed webhooks and end-to-end fulfillment tracking (`packed -> qc_photo_logged -> in_transit -> delivered`).

## [0.5.0] - 2026-12-26

### Phase 4: Strava-Style Activity History, Zero-Login Web Links & Social Share Studio
- Built Strava-style React Native Activity Feed & History using `FlashList`, filter pills (`All`, `21K`, `By Road`, `Saved`), dark route mini-maps, clickable road tags, Kudos/Comments, and one-tap `SHARE WEB`.
- Created zero-login Next.js SSR public activity pages (`/run/[slug]`) with interactive route viewer, masked Home/Office Privacy Zone banner, kilometer splits, stored road breakdown, QR verification seal, and dynamic OpenGraph image route (`/api/og/run/[slug]`).
- Implemented the React Native Social Share Studio with `react-native-view-shot`, `expo-sharing`, transparent PNG route overlays, 9:16/4:5 finisher cards, metric visibility toggles, 15s Route Replay MP4 job endpoint, and native IG/FB/TikTok/Web share triggers.

## [0.4.0] - 2026-12-26

### Phase 3: Stored Road & Location Intelligence Engine
- Added BullMQ spatial worker (`apps/api/src/workers/spatial-worker.ts`) performing automatic Home/Office Privacy Zone clipping (`200m-1000m`) and OSM/OSRM map matching.
- Implemented ordered road segment extraction (`activity_roads`), barangay/city reverse geocoding, lifetime user road history rollups (`user_road_history`), road search (`/api/roads?q=`), and personal heatmap GeoJSON (`/api/roads/heatmap`).
- Built the React Native "Roads Logged" explorer with multi-color MapLibre Personal Heatmap, instant search bar, and road-by-road elevation and distance stats.

## [0.3.0] - 2026-12-26

### Phase 2: Interactive MapLibre Vector Map & Online-First GPS Tracker
- Integrated `@maplibre/maplibre-react-native` with custom ATECH Dark Slate styling, glowing emerald (`#10B981`) GPS trail polyline, and pulsing runner marker.
- Implemented background 1Hz GPS recording (`expo-location` + `expo-task-manager`), WebSocket live streaming (`@fastify/websocket`), and `expo-sqlite` offline waypoint buffering with automatic reconnect flush.
- Built the Live Track telemetry HUD with floating current road pill, live cheer banner, 4-metric `tabular-nums` sheet, `expo-speech` 1 km audio split cues, and thumb-reachable `Pause`, `Finish`, and `SOS` controls.

## [0.2.0] - 2026-12-26

### Phase 1: Spatial Database Schema (PostGIS), Auth & React Native Navigation Shell
- Added PostgreSQL + PostGIS Prisma schema (`packages/db/prisma/schema.prisma`) with GIST spatial indexes, soft deletes, and `DECIMAL(10,2)` currency precision across all core tables.
- Implemented Argon2id password hashing, JWT access/refresh token rotation, RBAC middleware (`athlete`, `club_admin`, `organizer`, `super_admin`), and Home/Office Privacy Zone CRUD (`200m-1000m`) in `apps/api`.
- Built the React Native `expo-router` 5-tab Dark Slate shell (`Feed`, `Map`, `History`, `Roads`, `Share`) with `lucide-react-native` icons, `expo-secure-store` JWT persistence, and Medals/Profile modal.

## [0.1.0] - 2026-12-26

### Phase 0: Repository Foundation, Monorepo & ATECH Design Tokens
- Initialized Turborepo + pnpm monorepo (`apps/mobile`, `apps/web`, `apps/api`, `packages/db`, `packages/shared`, `packages/ui`).
- Configured TypeScript strict mode, ESLint 9 flat config, Prettier, `.gitignore`, `.env.example`, and living documentation.
- Added ATECH / Artex dark and light design tokens (`#0F172A` / `#1E293B`), telemetry and PHP/Asia-Manila formatters, Zod domain schemas, and standardized API response envelope in `@atech/shared`.
- Added `docker-compose.yml` for PostgreSQL 16 + PostGIS 3.4 and Redis 7, plus `/api/health` endpoint with dependency verification.
