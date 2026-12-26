# Changelog

All notable changes to ATECH Fitness are documented in this file.
Format follows Conventional Commits and semantic versioning per Phase Exit Gate.

## [0.1.0] - 2026-12-26

### Phase 0: Repository Foundation, Monorepo & ATECH Design Tokens
- Initialized Turborepo + pnpm monorepo (`apps/mobile`, `apps/web`, `apps/api`, `packages/db`, `packages/shared`, `packages/ui`).
- Configured TypeScript strict mode, ESLint 9 flat config, Prettier, `.gitignore`, `.env.example`, and living documentation.
- Added ATECH / Artex dark and light design tokens (`#0F172A` / `#1E293B`), telemetry and PHP/Asia-Manila formatters, Zod domain schemas, and standardized API response envelope in `@atech/shared`.
- Added `docker-compose.yml` for PostgreSQL 16 + PostGIS 3.4 and Redis 7, plus `/api/health` endpoint with dependency verification.
