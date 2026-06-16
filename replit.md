# FindMyStuff

An AI-powered lost & found platform for colleges, offices, and public spaces — users report lost or found items, and AI matches them using image recognition and smart tagging.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/findmystuff run dev` — run the frontend (port 23785)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string (auto-provisioned)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS v4 + framer-motion + wouter
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for all API contracts)
- `lib/db/src/schema/` — Drizzle schema: `items.ts`, `matches.ts`, `activity.ts`
- `artifacts/api-server/src/routes/` — Express route handlers: `items.ts`, `stats.ts`, `matches.ts`, `health.ts`
- `artifacts/findmystuff/src/` — React frontend (pages, components, CSS theme)
- `lib/api-client-react/src/generated/` — Generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — Generated Zod schemas for server validation (do not edit)

## Architecture decisions

- OpenAPI-first: all API contracts defined in `openapi.yaml` → codegen → typed hooks + Zod schemas
- Dark mode only: CSS variables set to a dark navy palette (no light mode toggle)
- Glassmorphism UI with glow effects using CSS custom properties + Tailwind utilities
- Seed data pre-loaded: 12 items, 3 matches, 8 activity entries for realistic first load
- AI analysis is simulated on the report form (no external AI API in first build)

## Product

- **Dashboard** — hero banner, 4 live stat cards (total items, reunited, active matches, avg resolution), recent activity feed, recently found items grid
- **Report Item** — multi-step wizard (Details → Photo → AI Scan → Submit), simulated AI tag analysis
- **Browse Items** — searchable/filterable grid by status (All / Lost / Found) and keyword
- **AI Matches** — ranked match candidates with confidence bars and one-click Claim flow

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Run `pnpm --filter @workspace/api-spec run codegen` after every OpenAPI spec change before touching backend or frontend code
- Do NOT add leaf workspace packages (`findmystuff`, `api-server`) to the root `tsconfig.json` references
- `report_type` and `item_status` are Postgres enums — adding new values requires a migration

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
