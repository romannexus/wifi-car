# Frontend — Progress

Status as of 2026-12-11: scaffold only, nothing implemented yet. All files below contain a single placeholder comment.

## Setup
- [ ] `package.json` — dependencies, scripts (`dev`, `build`)
- [ ] `vite.config.ts` — Vite config
- [ ] `Dockerfile` — build/run image

## Core
- [ ] `src/types/telemetry.ts` — shared interfaces for `telemetry`/`command` payloads
- [ ] `src/hooks/useCarSocket.ts` — WS client with auto-reconnect, exposes telemetry + sendCommand
- [ ] `src/App.tsx` — layout, wires socket to components

## Components
- [ ] `src/components/ControlPad.tsx` — WASD capture, move-combo mapping, 150 ms heartbeat, on-screen buttons
- [ ] `src/components/ParkingRadar.tsx` — SVG car + 4 arcs with color thresholds + blocked indicator
- [ ] `src/components/StatusBar.tsx` — online indicator, mock toggle, maxSpeed slider
- [ ] `src/components/TelemetryChart.tsx` — distance history chart

## Integration
- [ ] End-to-end test against backend mock mode (no hardware)
- [ ] End-to-end test against real ESP32
