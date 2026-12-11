# CLAUDE.md (frontend/)

Local guidance for working in `frontend/`. Read the root `CLAUDE.md` first for the overall architecture and WebSocket JSON contract — this file documents the **ESP32_ROVER_HUD v1.1** implementation, which follows that contract (`direction` field, `60/25/15cm` color thresholds).

## Role

React + Vite + TypeScript "retro pixel console" HUD. Reads WASD key state, sends high-level movement commands over WebSocket (via the backend broker, with a built-in mock simulator for hardware-free UI work), and visualizes the 360° parking radar. No direct connection to the ESP32 — always through the backend's `/ws/client` endpoint when not in mock mode.

## Structure

- `src/types/telemetry.ts` — shared TS interfaces/types for telemetry, commands, PWM, packet log, and connection settings. Single source of truth for payload shapes.
- `src/utils/kinematics.ts` — pure functions: WASD-combo → `MoveDirection` (`resolveDirection`), direction → per-wheel PWM (`directionToWheelPwm`), `<15cm` obstacle blocking (`isDirectionBlocked`, `applyBlock`), PWM→wire `maxSpeed` scaling (`scaleToMaxSpeed`), and radar color/glow/formatting helpers (`sensorColor`, `sectorGlowCount`, `formatCm`).
- `src/hooks/useCarConnection.ts` — owns either a real WebSocket (`ws://localhost:8080/ws/client`, 2000 ms auto-reconnect) or an in-browser mock sensor simulator (100 ms tick, optional sine-wave `AUTO-WAVE`), a 30-entry packet log, `MAX_PWM`/mock settings, `sendCommand`, and `eStop`.
- `src/App.tsx` — root layout: 100vh, 2 columns (50/50). Left = `ParkingRadar`. Right = `PacketTerminal` (top half) + `ControlPad` (bottom half). Owns `useCarConnection()` and the current `activeDirection` state.
- `src/components/ParkingRadar.tsx` — thin composition layer: `<svg>` + `PlatformBody` + 2× `DrivenWheel` + 4× `SensorSector`. The actual drawing lives in `src/components/radar/`:
  - `radar/geometry.ts` — `polarToCartesian`/`arcPath`, shared by every sub-component.
  - `radar/PlatformBody.tsx` — static deco shell (deck outlines, mounting points/slots, passive casters). No props — never re-renders for sensor/PWM changes.
  - `radar/DrivenWheel.tsx` — one driven wheel (`side`/`x`/`pwm` props), reused for both left and right instead of duplicating the JSX.
  - `radar/SensorSector.tsx` — one FRONT/RIGHT/BACK/LEFT wedge: 3 color-coded arcs, name+distance label, `BLOCKED` badge.
- `src/components/PacketTerminal.tsx` — autoscrolling `LIVE_PACKET_STREAM` log (TX/RX/ALERT) plus `HARDWARE_CTRL` panel (`MAX_PWM` slider, `[E-STOP]`, `[MOCK: ON/OFF]`, and — only in mock mode — 4 sensor sliders + `AUTO-WAVE`).
- `src/components/ControlPad.tsx` — WASD + SPACE pixel keypad. Tracks held keys as a `Set`, reacts to keyboard and pointer (mouse/touch) input, sends a direction on every change plus a 120 ms heartbeat while any movement key is held, and `STOP` the instant all keys release.

## Styling

Tailwind CSS (npm install, `tailwind.config.ts` + `postcss.config.js`, `@tailwind` directives in `src/index.css`) for layout/spacing/colors, plus hand-written `@keyframes` in `index.css` for the radar pulse (`.radar-pulse`) and wheel tread animations (`.tread-up`/`.tread-down`). Fonts: `Silkscreen` (headings/labels) and `JetBrains Mono` (numeric/log text), loaded via Google Fonts `<link>` in `index.html`.

## Rules

- Strict TypeScript, no `any`.
- `ParkingRadar.tsx` arc colors/thresholds must match the root `CLAUDE.md` contract: `>60cm` green `#22C55E`, `25–60cm` amber `#EAB308`, `<25cm` red `#EF4444`, `<15cm` = critical (pulsing arcs + `BLOCKED` badge).
- Heartbeat is mandatory at 120 ms while any movement key is held; `STOP` fires immediately on release.

## Status

See `PROGRESS.md` in this directory for what's implemented.
