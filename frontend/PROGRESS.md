# Frontend — Progress

Status as of 2026-12-11: **ESP32_ROVER_HUD v1.1 visual build complete** (UI + mock simulator; real WebSocket path implemented but untested against a live backend).

## Setup
- [x] `package.json` — React 19 + Vite + TypeScript + Tailwind deps, `dev`/`build`/`lint`/`preview` scripts
- [x] `vite.config.ts` — Vite + `@vitejs/plugin-react`
- [x] `tailwind.config.ts` / `postcss.config.js` — retro pixel theme tokens
- [ ] `Dockerfile` — still a placeholder

## Core
- [x] `src/types/telemetry.ts` — shared interfaces (v1.1 `direction`-based command contract)
- [x] `src/utils/kinematics.ts` — WASD→direction, direction→wheel PWM, `<15cm` blocking, color/glow/format helpers
- [x] `src/hooks/useCarConnection.ts` — WS client (2000 ms reconnect) + built-in mock sensor simulator + 30-entry packet log
- [x] `src/App.tsx` — 100vh 2-column layout, wires the hook to all components

## Components
- [x] `src/components/ControlPad.tsx` — WASD + SPACE, keyboard + pointer input, 120 ms heartbeat, blocked-direction highlighting
- [x] `src/components/ParkingRadar.tsx` — thin composition of `radar/PlatformBody.tsx`, `radar/DrivenWheel.tsx` (×2), `radar/SensorSector.tsx` (×4); shared trig in `radar/geometry.ts`
- [x] `src/components/PacketTerminal.tsx` — `LIVE_PACKET_STREAM` log + `HARDWARE_CTRL` panel (`MAX_PWM`, `E-STOP`, `MOCK` toggle, mock sensor sliders, `AUTO-WAVE`)

## Verified
- [x] `tsc -b` — no type errors (strict, no `any`)
- [x] `npm run build` — production build succeeds
- [x] Manual browser check (mock mode): radar renders, labels fit inside the SVG viewBox without clipping/overlap, WASD/pointer controls, E-STOP, MOCK toggle, and sensor sliders behave as expected

## Integration
- [x] Root `CLAUDE.md` updated to the `direction`/60-25-15cm contract — no more deviation between root and frontend docs
- [ ] End-to-end test against backend mock mode (`/api/mock`) once backend exists
- [ ] End-to-end test against real ESP32
