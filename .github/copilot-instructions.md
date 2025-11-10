# Copilot / AI Agent Instructions — next-office-assets

This file gives focused, actionable guidance for an AI coding agent to be productive in this repository.

High-level architecture

- Next.js (App Router) front-end lives in `app/` (layouts and server components). Pages and API routes use the App Router conventions.
- API endpoints are implemented as `route.ts` files under `app/api/*` and return `NextResponse` objects (e.g. `app/api/employees/route.ts`).
- Business logic is organized under `backend/` with `controllers/` (HTTP-level logic) and `services/` (domain logic). API routes sometimes import those modules.
- Prisma is used for DB access. The Prisma client is centralized in `lib/prisma.ts` and the generated client lives under `app/generated/prisma/`.

Key files to reference (examples)

- `app/api/employees/route.ts` — example of query parsing, pagination and `prisma.employee.findMany` + `count`.
- `lib/prisma.ts` — single global Prisma client pattern (avoid creating multiple clients in dev).
- `backend/controllers/asset.controller.ts` — controller conventions: call service functions, call `authenticate(req)` from middleware, return `NextResponse.json(...)`, and handle Prisma errors (example: check `err.code === 'P2002'`).
- `prisma/schema.prisma` — canonical data models (User, Asset, Employee, AssignmentHistory) and enums (Role, Status, AssetStatus).

Project-specific conventions

- Use the App Router pattern. Server code and API routes should use the `Request` / `NextResponse` APIs (not Express). Look for `route.ts` files under `app/api/*`.
- Database access always goes through the shared Prisma client exported from `lib/prisma.ts`. Do not instantiate `new PrismaClient()` elsewhere.
- Controllers return safe JSON fallbacks on error (e.g. `NextResponse.json([], { status: 200 })`) instead of throwing in some endpoints — maintain this pattern for consistent responses unless intentionally changing behavior.
- Authorization is handled by middleware utilities (`backend/middleware/auth.middleware.ts` and `utils/roles.ts`). Verify role checks like `isAdmin(user.role)` or `isHR(user.role)` before sensitive operations.

Developer workflows & commands (from `package.json`)

- Start dev server: `npm run dev` (executes `next dev --webpack`).
- Build: `npm run build` (`next build --webpack`).
- Start production server: `npm run start` (`next start`).
- Lint: `npm run lint` (runs `eslint`).

Prisma / DB tasks (discoverable patterns)

- Migrations present in `prisma/migrations/`; to run locally use standard Prisma CLI commands: `npx prisma migrate dev` and `npx prisma generate`. (The project includes `prisma` in devDependencies.)

Source-of-truth patterns for responses and errors

- Use `NextResponse.json(value, { status })` consistently in API code.
- Handle Prisma unique constraint errors (code `P2002`) and return HTTP 409 where appropriate (see `backend/controllers/asset.controller.ts`).

Typescript & imports

- Path aliases: `@/*` resolves to project root (see `tsconfig.json`). Use `@/lib/prisma` etc when importing from server code.

What to change vs. what to preserve

- Preserve: central Prisma client, `app/api/*` route shape, controller -> service layering, and middleware-based auth checks.
- Safe to change: response shapes for new endpoints if you update callers; prefer backward-compatible changes for existing public API endpoints.

Quick examples (where to look)

- Create/list employees: `app/api/employees/route.ts` — shows `GET` query parsing and `POST` create pattern.
- DB client: `lib/prisma.ts` — reuse this export: `import prisma from '@/lib/prisma'`.
- Controllers: `backend/controllers/*.ts` and services in `backend/services/*.ts`.

If you need missing info, ask for:

- preferred HTTP error format (current code sometimes returns plain `{ error: message }`, other endpoints return empty arrays as fallbacks),
- intended public API contracts for each endpoint (if breaking changes are planned),
- dev environment variables (DB connection, JWT_SECRET) and preferred test commands.

End of guidance — please review and tell me any missing details or preferences to include (for example, preferred JSON error shape, or any CI/test commands to document).
