# opencode website Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-12-18

## Active Technologies
- TypeScript 5.x, Node.js 20+ LTS + Next.js 14 App Router, React 18, Tailwind CSS 3, Prisma 5, bcryptjs (existing only) (002-advanced-admin-panel)
- SQLite via Prisma for local/dev; additive Prisma migrations; deployed database configured by `DATABASE_URL` for hosted deployment (002-advanced-admin-panel)

- TypeScript 5.x, Node.js 20+ LTS + Next.js (App Router), React, Tailwind CSS, Prisma, bcryptjs (001-novacart-ecommerce)

## Project Structure

```text
src/app/          # Pages and API route handlers (single full-stack app)
src/components/   # Layout, product, cart, form, and UI components
src/lib/          # Auth, cart, validation, order, and DB helpers
src/server/       # Services and data-access implementations
prisma/           # Schema and seed script
tests/            # Unit and e2e checks
```

## Commands

npm test; npm run lint

## Code Style

TypeScript 5.x, Node.js 20+ LTS: Follow standard conventions

## Recent Changes
- 002-advanced-admin-panel: Added TypeScript 5.x, Node.js 20+ LTS + Next.js 14 App Router, React 18, Tailwind CSS 3, Prisma 5, bcryptjs (existing only)

- 001-novacart-ecommerce: Added TypeScript 5.x, Node.js 20+ LTS + Next.js (App Router), React, Tailwind CSS, Prisma, bcryptjs

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
