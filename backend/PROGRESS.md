# Backend — Progress

Status as of 2026-12-11: scaffold only, nothing implemented yet. All files below contain a single placeholder comment.

## Setup
- [ ] `package.json` — dependencies, scripts (`dev`, `build`, `start`)
- [ ] `tsconfig.json` — TS compiler config
- [ ] `Dockerfile` — build/run image

## WebSocket broker
- [ ] `src/index.ts` — HTTP server + WS upgrade routing (`/ws/car`, `/ws/client`)
- [ ] `src/ws/carHandler.ts` — receive telemetry from ESP32, track `carOnline`
- [ ] `src/ws/uiHandler.ts` — broadcast telemetry to UI clients, receive commands from UI, forward to car

## Mock mode
- [ ] `src/services/mockCar.ts` — virtual sensor simulator + command handling

## REST
- [ ] `src/routes/api.ts` — `GET /api/health`
- [ ] `src/routes/api.ts` — `POST /api/mock`
- [ ] `src/routes/api.ts` — `POST /api/settings`

## Contracts / types
- [ ] Shared TS interfaces for `telemetry` and `command` messages matching README section 4
