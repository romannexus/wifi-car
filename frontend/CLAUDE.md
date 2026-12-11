# CLAUDE.md (frontend/)

Local guidance for working in `frontend/`. Read the root `CLAUDE.md` first for the overall architecture and WebSocket JSON contracts — this file only adds frontend-specific detail.

## Role

React + Vite + TypeScript dashboard. Reads WASD key state, sends high-level `move` commands over WebSocket (via the backend broker), and visualizes the 360° parking radar and telemetry history. No direct connection to the ESP32 — always through the backend's `/ws/client` endpoint.

## Structure

- `src/App.tsx` — root component, owns the WebSocket connection (via `useCarSocket`) and layout.
- `src/hooks/useCarSocket.ts` — WebSocket client hook with automatic reconnection; exposes latest telemetry and a `sendCommand` function.
- `src/components/ControlPad.tsx` — tracks held WASD keys as a `Set`, maps combinations to `move` values (see table in root `CLAUDE.md`), sends on change **and** a 150 ms heartbeat even if unchanged (required for the firmware watchdog). Also provides on-screen buttons for touch/mouse use.
- `src/components/ParkingRadar.tsx` — SVG top-down car view with 4 dynamic arcs (front/right/back/left).
- `src/components/StatusBar.tsx` — car online/offline indicator, mock-mode toggle, max-speed slider (`maxSpeed`, 0–255).
- `src/components/TelemetryChart.tsx` — real-time distance history chart.
- `src/types/telemetry.ts` — shared TS interfaces for the WebSocket JSON contracts; keep these as the single source of truth for payload shapes on the frontend side.

## Rules

- Strict TypeScript, no `any`.
- `ParkingRadar.tsx` arc colors are not a style choice — they're a spec: `> 50 cm` → `#22c55e`, `20–50 cm` → `#eab308`, `< 20 cm` → `#ef4444`, plus a distinct blocked-state indicator at `< 15 cm` (driven by the `blocked` field in telemetry, not recomputed from distance).
- Command heartbeat is mandatory at 150 ms regardless of whether the move state changed — the firmware watchdog stops motors after 300 ms of silence.
- `package.json`, `vite.config.ts`, and `Dockerfile` are currently placeholders — no dependencies or build config exist yet.

## Status

See `PROGRESS.md` in this directory for what's implemented vs. still a placeholder.
