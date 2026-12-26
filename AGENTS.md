# ATECH FITNESS — Master AI Agent Execution Plan (`AGENTS.md`)

**Repository:** `https://github.com/Xerman09/atech-fitness`

**Version:** `v3.0.1-spec` (React Native Mobile-First, Online-First Architecture)

**Target Agent:** Antigravity / Autonomous Engineering Agent

## 1. Project Vision & Core Concept

**ATECH Fitness** is a **React Native mobile-first, online-first** fitness tracking and virtual marathon platform that combines **Strava-style GPS tracking, interactive maps, and social clubs** with **Pinoy Fitness-style virtual challenges, e-Bibs, and physical finisher medals**—while directly solving both platforms' biggest limitations:

1. **Zero Core Paywalls:** Core stats, Year-in-Sport recaps, segment leaderboards, personal road heatmaps, and public web activity links are **100% free forever**.

2. **Zero Mandatory Strava API Dependency:** Built-in native online-first GPS tracker (with local SQLite offline buffering for trail dead zones) plus optional Garmin/Coros/Apple Health/GPX sync.

3. **Zero-Login Public Web Sharing:** Shared run links (`atechfitness.app/run/{slug}`) render a full interactive route map, splits, and road breakdown with **no forced sign-in wall**.

4. **Stored Road & Location Intelligence:** Every run is map-matched and reverse-geocoded to store exact roads, streets, trails, barangays, and cities traversed—enabling "Search by Road" and lifetime Personal Heatmaps.

5. **Self-Serve Virtual Marathons:** Instant e-Bibs, in-app distance switching/cancellation before cutoff, modular "Medal-Only" vs. "Full Kit" checkout (GCash/Maya/Card), QC photo proof, and courier tracking.

6. **Live Race-Day Energy & Anti-Cheat:** Online-first Live Race Rooms, real-time audio cheering from friends, adaptive ghost pacer, and automated telemetry anti-cheat screening.

## 2. Mandatory Git & Engineering Governance Rules

**CRITICAL — READ BEFORE WRITING CODE:**

1. **Strict Commit & Push Cadence:**

   * **Every Change Must Be Committed:** Whenever any code, UI, config, or documentation change is made, always commit all changes with a concise Conventional Commit message (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`).

   * **1 Step = 1 Atomic Git Commit:** Complete one numbered step (e.g., `Step 1.1`), verify it passes lint/typecheck/tests, then immediately commit using Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`).

   * **1 Phase = 1 Git Push:** Do **NOT** push after every step. Only execute `git push origin <branch-name>` once **all steps in that Phase are complete** and the **Phase Exit Gate** passes.

   * **Branching:** Create a dedicated branch per phase (`phase/0-foundation`, `phase/1-database-auth`, etc.) or push sequentially to `main` only if explicitly instructed by the user. Default: `git checkout -b phase/<n>-<name>` -> commit each step -> verify exit gate -> `git push -u origin phase/<n>-<name>`.

2. **Zero Emojis Policy:** Strictly prohibited in UI, code, comments, commit messages, and documentation. Use **Lucide Icons** (`lucide-react-native` for mobile, `lucide-react` for web) everywhere.

3. **ATECH / Artex Design System Tokens:**

   * Primary Dark Background: `#0F172A` (Elevated Deep Slate — never `#000000`)

   * Card / Elevated Surface: `#1E293B` (Slate Surface)

   * Primary Brand Accent: `#10B981` / `#059669` (Emerald — actions, GPS lock, active tabs)

   * Secondary Telemetry Accent: `#06B6D4` / `#0891B2` (Cyan/Teal — pace, cadence, live cheers)

   * Challenge & Medal Accent: `#F59E0B` / `#D97706` (Amber Gold — virtual races, streaks, medals)

   * Social & Alert Accents: `#E11D48` (Rose — IG/Reels) / `#F43F5E` (Emergency SOS)

   * Typography: `Inter` / System Sans with `fontVariant: ['tabular-nums']` on all timers, distances, and paces.

4. **Living Documentation:** Maintain `docs/SYSTEM_DOCS.md`, `docs/CHANGELOG.md`, and `docs/ISSUES.md` throughout development.

5. **Localization & Precision:** Default timezone `Asia/Manila` (`UTC+8`). All currency fields use `DECIMAL(10,2)` (PHP `₱` default, multi-currency ready). Soft deletes (`is_deleted`, `deleted_at`) on all core tables.

## 3. Locked Tech Stack & Monorepo Architecture

**Mobile Stack (LOCKED — React Native Only, Do NOT Use Flutter):**
* **Framework:** React Native + Expo (TypeScript, Expo Dev Builds / Prebuild for native modules)
* **Routing & Styling:** `expo-router` (file-based navigation) + NativeWind (Tailwind CSS for React Native) or strict `StyleSheet` using shared ATECH tokens
* **Maps & Location:** `@maplibre/maplibre-react-native`, `expo-location`, `expo-task-manager` (background 1Hz GPS tracking)
* **Offline & Audio:** `expo-sqlite` (offline GPS waypoint queue), `expo-speech` / `expo-av` (audio split cues, ghost pacer, live cheers)
* **Social Sharing:** `react-native-view-shot` (transparent PNG route overlays & finisher cards), `expo-sharing`, `react-native-share` (native IG/FB/TikTok intents)
* **Icons:** `lucide-react-native`

```
atech-fitness/
├── apps/
│   ├── mobile/          # React Native (Expo + TS) + MapLibre Native + SQLite offline GPS queue
│   ├── web/             # Next.js (App Router, TS) — Zero-login Public Run Pages, OG Images & Admin Portal
│   └── api/             # Node.js / NestJS (or Fastify) + WebSockets + BullMQ Workers
├── packages/
│   ├── db/              # PostgreSQL + PostGIS + Prisma ORM schema & migrations
│   ├── shared/          # Shared TypeScript types, Zod schemas, ATECH design tokens, formatters
│   └── ui/              # Shared web UI primitives (Lucide icons, Slate theme)
├── docs/
│   ├── SYSTEM_DOCS.md
│   ├── CHANGELOG.md
│   └── ISSUES.md
└── AGENTS.md
```

## 4. Phased Implementation Plan (1 Step = 1 Commit | 1 Phase = 1 Push)

### PHASE 0: Repository Foundation, Monorepo & ATECH Design Tokens

**Branch:** `phase/0-foundation`

* [ ] **Step 0.1 — Monorepo & Repo Hygiene Setup**

  * Initialize Turborepo / pnpm workspace (`apps/mobile` with React Native + Expo TypeScript template, `apps/web`, `apps/api`, `packages/db`, `packages/shared`).

  * Configure `.gitignore`, `.env.example`, ESLint, Prettier, TypeScript strict config, and `docs/SYSTEM_DOCS.md`, `docs/CHANGELOG.md`, `docs/ISSUES.md`.

  * **Commit:** `chore(repo): initialize React Native + Next.js monorepo workspace and living docs`

* [ ] **Step 0.2 — ATECH / Artex Design Tokens & Shared Utilities**

  * Create `packages/shared/src/tokens.ts` with Dark/Light slate color tokens, spacing scale, and `tabular-nums` typography presets compatible with both React Native and Web.

  * Add shared formatters (`formatPace`, `formatDistance`, `formatPHP`, `Asia/Manila` date formatting) and standardized API response envelope `{ success, data, meta, error }`.

  * **Commit:** `feat(shared): add ATECH design tokens, telemetry formatters, and API envelope`

* [ ] **Step 0.3 — Docker Local Infrastructure (PostGIS + Redis)**

  * Add `docker-compose.yml` for PostgreSQL 16 + PostGIS 3.4 and Redis 7 (for WebSockets & BullMQ queues) plus `/api/health` endpoint verifying DB and Redis connectivity.

  * **Commit:** `chore(infra): add PostGIS + Redis docker-compose and API health endpoint`

**Phase 0 Exit Gate:** `pnpm lint`, `pnpm typecheck`, and `/api/health` pass. Update `docs/CHANGELOG.md` to `v0.1.0`.

**Phase 0 Push:** `git push -u origin phase/0-foundation`

### PHASE 1: Spatial Database Schema (PostGIS), Auth & React Native Navigation Shell

**Branch:** `phase/1-database-auth`

* [ ] **Step 1.1 — Core PostGIS & Relational Prisma Schema**

  * Define tables in `packages/db/prisma/schema.prisma`: `users`, `privacy_zones`, `activities` (with `raw_geom` and `public_masked_geom`), `activity_roads`, `user_road_history`, `share_links`, `challenges`, `registrations`, `live_race_rooms`, `race_cheers`, `anti_cheat_flags`, `fulfillment_orders`, `medals`, `clubs`, `gear_shoes`, `sos_events`.

  * Enforce soft deletes (`is_deleted`, `deleted_at`), `DECIMAL(10,2)` for monetary columns, and spatial GIST indexes on geometry columns.

  * **Commit:** `feat(db): create PostGIS spatial and relational schema with migrations`

* [ ] **Step 1.2 — Authentication, RBAC & Privacy Zone API**

  * Implement JWT + refresh token auth (Argon2id hashing), RBAC (`athlete`, `club_admin`, `organizer`, `super_admin`), and CRUD endpoints for Home/Office Privacy Zones (`200m–1000m` radius).

  * **Commit:** `feat(auth): implement JWT auth, RBAC middleware, and privacy zone endpoints`

* [ ] **Step 1.3 — React Native 5-Tab Dark Slate Shell**

  * Configure `expo-router` in `apps/mobile` with ATECH Dark Slate tokens (`#0F172A` / `#1E293B`), `lucide-react-native` icons, `expo-secure-store` for JWT persistence, and the 5-tab bottom navigation bar: **Feed**, **Map**, **History**, **Roads**, **Share** (plus Medals/Profile drawer).

  * **Commit:** `feat(mobile): build React Native ATECH dark-slate 5-tab navigation shell`

**Phase 1 Exit Gate:** Prisma migrations apply cleanly; auth integration tests pass; React Native app compiles and renders cleanly on Android/iOS simulators. Update `docs/CHANGELOG.md` to `v0.2.0`.

**Phase 1 Push:** `git push -u origin phase/1-database-auth`

### PHASE 2: Interactive MapLibre Vector Map & Online-First GPS Tracker

**Branch:** `phase/2-map-gps-tracker`

* [ ] **Step 2.1 — MapLibre Dark Vector Map & Live Route Trace**

  * Integrate `@maplibre/maplibre-react-native` in `apps/mobile` with Expo config plugin, custom ATECH Dark Slate vector map style, pulsing live runner marker, and glowing emerald (`#10B981`) GPS trail polyline.

  * **Commit:** `feat(mobile-map): integrate MapLibre React Native dark vector map with live polyline`

* [ ] **Step 2.2 — Online-First GPS Telemetry + SQLite Offline Fallback**

  * Implement background 1Hz GPS recording using `expo-location` and `expo-task-manager` (lat, lng, altitude, speed, cadence) with adaptive Battery Saver mode.

  * Stream live points over WebSockets when online; automatically buffer to local `expo-sqlite` when signal drops and sync cleanly on reconnect.

  * **Commit:** `feat(gps): build React Native online-first GPS tracker with expo-sqlite offline buffer`

* [ ] **Step 2.3 — Live Track HUD, Current Road Chip & Audio Cues**

  * Build the Live Track screen HUD: floating current road pill (`ON: SESSION RD, BAGUIO`), 4-metric telemetry sheet (`Distance`, `Pace`, `Time`, `Elev` with `tabular-nums`), audio split cues via `expo-speech` (every 1 km), and thumb-reachable `Pause`, `Finish`, and `SOS` buttons.

  * **Commit:** `feat(mobile-ui): implement Live Track telemetry HUD, expo-speech cues, and controls`

**Phase 2 Exit Gate:** Simulated GPS run records smoothly in React Native, survives airplane-mode toggle via `expo-sqlite` buffer, and persists to `activities`. Update `docs/CHANGELOG.md` to `v0.3.0`.

**Phase 2 Push:** `git push -u origin phase/2-map-gps-tracker`

### PHASE 3: Stored Road & Location Intelligence Engine

**Branch:** `phase/3-road-intelligence`

* [ ] **Step 3.1 — Privacy Zone Clipping & Map Matching Worker**

  * Create BullMQ worker that: (1) clips start/end points inside the athlete's Home/Office `privacy_zones` to generate `public_masked_geom`, and (2) snaps GPS coordinates to OpenStreetMap roads via OSRM / Valhalla / Mapbox Map Matching API.

  * **Commit:** `feat(spatial): add privacy-zone clipping and map-matching BullMQ worker`

* [ ] **Step 3.2 — Road Extraction, Reverse Geocoding & PostGIS Vault**

  * Extract ordered road segments (`road_name`, `surface`, `barangay`, `city`, `dist_m`, `avg_pace`, `elev_m`) into `activity_roads` and roll up lifetime stats into `user_road_history`.

  * **Commit:** `feat(roads): implement road extraction, reverse geocoding, and user road vault`

* [ ] **Step 3.3 — React Native "Roads Logged" Explorer & Personal Heatmap**

  * Build the **Roads** tab featuring a multi-color MapLibre Personal Heatmap layer, search bar (by road, barangay, or city), and structured road list showing total runs, surface type, elevation, and cumulative distance.

  * **Commit:** `feat(mobile-roads): build React Native Roads Logged explorer and personal heatmap`

**Phase 3 Exit Gate:** Completing a test run automatically populates `activity_roads` and `user_road_history`, masks home coordinates, and renders on the Personal Heatmap. Update `docs/CHANGELOG.md` to `v0.4.0`.

**Phase 3 Push:** `git push -u origin phase/3-road-intelligence`

### PHASE 4: Strava-Style Activity History, Zero-Login Web Links & Social Share Studio

**Branch:** `phase/4-feed-web-social-sharing`

* [ ] **Step 4.1 — Strava-Style React Native Activity Feed & History**

  * Build the **Feed / History** view using `FlashList` with filter pills (`All`, `21K`, `By Road`, `Saved`), embedded dark vector mini-maps, clickable road tags traversed, Kudos/Comments, and a one-tap `SHARE WEB` button per activity.

  * **Commit:** `feat(mobile-feed): build Strava-style React Native activity feed with mini-maps`

* [ ] **Step 4.2 — Zero-Login Public Web Activity Pages & OpenGraph Banners**

  * Build Next.js SSR route `apps/web/src/app/run/[slug]/page.tsx` displaying an interactive MapLibre route viewer, kilometer splits, elevation chart, stored road breakdown, and verified QR seal—accessible to anyone on the internet with **zero login required**.

  * Add dynamic `/api/og/run/[slug]` OpenGraph banner generator for rich Facebook/Messenger/WhatsApp/X link previews.

  * **Commit:** `feat(web-share): create zero-login public run pages and dynamic OG preview generator`

* [ ] **Step 4.3 — One-Tap React Native Social Share Studio**

  * Build the **Share** tab using `react-native-view-shot`, `expo-sharing`, and `react-native-share`: transparent PNG route overlay export, 9:16 / 4:5 Virtual Marathon Finisher Card, in-app photo compositor with metric visibility toggles, 15s animated Route Replay MP4 export job, and direct share sheet intents for IG Stories, FB Stories, TikTok, and Messenger.

  * **Commit:** `feat(social-studio): implement React Native PNG overlays, photo compositor, and native shares`

**Phase 4 Exit Gate:** Pasting a public run URL in an incognito browser renders the full interactive route with masked home zone; React Native social card exports cleanly. Update `docs/CHANGELOG.md` to `v0.5.0`.

**Phase 4 Push:** `git push -u origin phase/4-feed-web-social-sharing`

### PHASE 5: Virtual Marathons, Live Race Rooms & Self-Serve Checkout

**Branch:** `phase/5-virtual-marathons`

* [ ] **Step 5.1 — Virtual Challenge Engine, e-Bibs & Self-Serve Registration**

  * Implement challenge formats (`Single-Shot`, `Cumulative`, `Streak`, `Team Relay`), instant personalized e-Bib generator, verifiable QR e-Certificates, and self-serve in-app distance switching/cancellation before cutoff.

  * **Commit:** `feat(races): build virtual marathon engine, e-Bibs, and self-serve registration`

* [ ] **Step 5.2 — Live Virtual Race-Day Rooms, Audio Cheering & Ghost Pacer**

  * Add WebSocket Live Race Rooms (Starting Corral countdown, live rank gaps), shareable spectator web link with "Send Cheer" audio playback (`expo-av`) in runner's earbuds, and adaptive Ghost Runner audio pacing cues.

  * **Commit:** `feat(live-race): add WebSocket live race rooms, audio cheering, and ghost pacer`

* [ ] **Step 5.3 — Modular Checkout (GCash/Maya/Card) & Fulfillment Tracking**

  * Integrate PayMongo/Xendit webhook checkout supporting Free Digital, Medal-Only, and Full Kit tiers, plus end-to-end fulfillment status tracking (`Packed -> QC Photo Logged -> In Transit -> Delivered`).

  * **Commit:** `feat(payments): integrate modular GCash/Maya checkout and QC fulfillment tracker`

**Phase 5 Exit Gate:** Full virtual marathon flow (register -> switch distance -> run in Live Race Room -> receive cheer -> unlock e-Cert) passes E2E tests. Update `docs/CHANGELOG.md` to `v0.6.0`.

**Phase 5 Push:** `git push -u origin phase/5-virtual-marathons`

### PHASE 6: Gamification, Anti-Cheat, Safety & Launch Hardening

**Branch:** `phase/6-gamification-safety-launch`

* [ ] **Step 6.1 — XP, Streaks, 3D Medal Shelf, Club Battles & Shoe Tracker**

  * Implement seasonal XP/streaks, 3D Digital Medal Shelf, free community Segments & Leaderboards, Club vs. Club monthly mileage battles, and Shoe/Gear Rotation Tracker (`500–800 km` alerts).

  * **Commit:** `feat(gamification): add XP, streaks, medal shelf, club battles, and shoe tracker`

* [ ] **Step 6.2 — Automated Anti-Cheat, Heat-Index Advisory & Emergency SOS**

  * Build Anti-Cheat telemetry screening worker (speed spikes, teleporting GPS jumps, cadence mismatch, duplicate GPX) + Admin review queue.

  * Add pre-run Weather & Heat-Index hydration advisories, one-tap Emergency SOS live GPS pin share, and indoor treadmill cadence calibration.

  * **Commit:** `feat(safety): add anti-cheat verification engine, heat advisories, and SOS beacon`

* [ ] **Step 6.3 — Security Hardening, RA 10173 Privacy Suite & Production QA**

  * Add Privacy Policy, Terms of Service, PH Data Privacy Act (RA 10173) compliance notices, self-serve account/data deletion, security headers (CSP/HSTS), EAS Build profiles (`eas.json`), and full Playwright/Jest E2E test suite.

  * **Commit:** `chore(launch): complete security hardening, RA 10173 privacy suite, and EAS build config`

**Phase 6 Exit Gate:** All lint, typecheck, unit, integration, and E2E tests green; zero high/critical vulnerabilities; `docs/CHANGELOG.md` updated to `v1.0.0`.

**Phase 6 Push:** `git push -u origin phase/6-gamification-safety-launch`

## 5. Quick Start Prompt for Antigravity

When handing this file to Antigravity inside `https://github.com/Xerman09/atech-fitness`, use:

> *"Read `AGENTS.md` completely. Build the mobile app strictly in **React Native (Expo TypeScript)**. Execute the build sequentially starting from **Phase 0, Step 0.1**. Follow the strict Git rule: **one atomic Conventional Commit per completed step**, and **one Git push per completed phase** after passing the Phase Exit Gate. Do not skip steps and do not use emojis anywhere in the codebase or UI."*