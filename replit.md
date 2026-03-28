# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: Replit Auth (OpenID Connect with PKCE)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── car-matcher/        # Car Match Finder web app (React + Vite)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   ├── replit-auth-web/    # Replit Auth browser hook (useAuth)
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Car Match Finder App

A website that guides car buyers to their best-fit car make and model.

### Pages

1. **Landing page** (`/`) — Requires login to proceed. Shows a hero section with a compelling CTA. Uses Replit Auth.
2. **Preferences page** (`/preferences`) — Protected route. Users fill in their preferences (budget, body style, fuel type, primary use, passengers, priorities) and click "Find My Match" to get AI-powered car recommendations.

### Auth

- Uses Replit Auth (OIDC with PKCE)
- Frontend: `useAuth()` from `@workspace/replit-auth-web`
- Backend: sessions stored in PostgreSQL, managed via `openid-client`

### Car Matching Logic

- 12 pre-defined car models in a database within `artifacts/api-server/src/routes/cars.ts`
- Scored by budget fit, body style, fuel type, primary use, passengers, and priorities
- Returns top 5 matches with match score, pros/cons, description, and fuel economy

### API Endpoints

- `GET /api/auth/user` — Current auth state
- `GET /api/login` — Start OIDC login flow
- `GET /api/callback` — OIDC callback
- `GET /api/logout` — Logout
- `POST /api/cars/match` — Match cars from preferences (requires auth)

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/car-matcher` (`@workspace/car-matcher`)

React + Vite frontend. Pages in `src/pages/`, components in `src/components/`.

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes in `src/routes/`, auth in `src/lib/auth.ts`.

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL.

- Schema includes auth tables (users, sessions) via `lib/db/src/schema/auth.ts`
- `pnpm --filter @workspace/db run push` to push schema changes

### `lib/api-spec` (`@workspace/api-spec`)

OpenAPI 3.1 spec and Orval codegen config.

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/replit-auth-web` (`@workspace/replit-auth-web`)

Browser auth hook. Exports `useAuth()` for React components.

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec.
