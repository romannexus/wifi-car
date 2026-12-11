# CLAUDE.md (backend/)

Local guidance for working in `backend/`. Read the root `CLAUDE.md` first for the overall architecture and WebSocket JSON contracts — this file only adds backend-specific detail.

## Role

Node.js + TypeScript WebSocket broker between the ESP32 car and browser clients. No business/control logic lives here — that belongs in `firmware/`. The backend only relays messages, validates/types them, and (optionally) simulates a car via `mockCar.ts` when no hardware is connected. REST is service-only (`/api/health`, `/api/mock`, `/api/settings`) — never for real-time telemetry/commands.

## Structure

- `src/index.ts` — entry point, sets up the HTTP server and the two WebSocket upgrade paths (`/ws/car`, `/ws/client`).
- `src/ws/carHandler.ts` — handles the ESP32's WebSocket connection: receives `telemetry` messages, tracks car-online state.
- `src/ws/uiHandler.ts` — handles browser WebSocket connections: broadcasts telemetry to all UI clients, receives `command` messages from UI and forwards them to the car (or to `mockCar.ts` in mock mode).
- `src/services/mockCar.ts` — virtual car simulator (generates fake sensor telemetry, accepts commands) for frontend/backend development without hardware.
- `src/routes/api.ts` — REST endpoints: `GET /api/health`, `POST /api/mock` (toggle mock mode), `POST /api/settings`.

## Rules

- Strict TypeScript, no `any`. All WebSocket payload types must match the contracts in the root `CLAUDE.md` / `README.md` section 4 — keep/define them in `frontend/src/types/telemetry.ts` or a shared equivalent and reuse, don't redefine ad hoc shapes.
- Never add polling/HTTP-based control paths — control and telemetry are WebSocket-only.
- `package.json`, `tsconfig.json`, and `Dockerfile` in this directory are currently placeholders — there is no dependency list or build config yet. When implementing, prefer a minimal, non-framework-heavy WS server (e.g. `ws` package) unless there's a concrete reason for Express/Fastify.

## Status

See `PROGRESS.md` in this directory for what's implemented vs. still a placeholder.
