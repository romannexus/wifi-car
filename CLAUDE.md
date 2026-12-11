# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project state

This repo is currently a **scaffold only**: every file under `backend/`, `frontend/`, and `firmware/` is a one-line placeholder comment describing its intended purpose — there is no working implementation, no installed dependencies, and no build/test tooling configured yet. `README.md` is the single source of truth (written for both humans and AI agents) describing the intended business logic, hardware spec, architecture, and data contracts. When implementing any part of this project, treat the README's contracts as binding, not as documentation of existing behavior.

Because `package.json`, `tsconfig.json`, Dockerfiles, and `platformio.ini` are placeholders, there are no build/lint/test commands to run yet. When you flesh these out, use `npm`/`vite`/`tsc` conventions for `backend/` and `frontend/`, and PlatformIO (`pio run`, `pio run -t upload`) for `firmware/`.

## Project overview

Wi-Fi Parking Car — a student embedded-systems project: an ESP32-based RC car with a 360° ultrasonic parking radar, hardware auto-braking near obstacles, and a real-time web telemetry dashboard.

Three components, strict separation of responsibility:
- **firmware/** (ESP32, C++/Arduino via PlatformIO) — owns all hardware logic: differential-drive PWM for left/right motors, round-robin polling of 4 ultrasonic sensors via interrupts, obstacle collision lock (<15 cm), and a comms watchdog (motors stop if no backend packet for >300 ms).
- **backend/** (Node.js + TypeScript) — a transparent WebSocket broker between the car and browser clients, plus a mock-car simulator for hardware-free development. REST is used only for service endpoints (`/api/health`, `/api/mock`, `/api/settings`), never for real-time control.
- **frontend/** (React + Vite + TypeScript) — reads WASD key combinations, sends high-level movement commands, and renders the SVG parking radar.

Zero-latency control is a hard requirement: all real-time communication goes over WebSockets, never HTTP polling.

## Architecture / data flow

```
ESP32 (car)  --WS client--> ws://<HOST_IP>:8080/ws/car --> Node backend (broker) --ws://localhost:8080/ws/client--> React frontend
```

- ESP32 runs FreeRTOS across both cores: Core 0 handles Wi-Fi + the WebSocket client, parses incoming JSON commands, and updates `lastCommandTime` for the watchdog. Core 1 handles sequential sensor polling (~25–30 ms per sensor, full 360° cycle ≈ 100–120 ms, via `attachInterrupt` for echo timing) and motor PWM / collision locking.
- Backend relays telemetry from car → all connected UI clients (`backend/src/ws/carHandler.ts`, `backend/src/ws/uiHandler.ts`), and relays UI commands → car. `backend/src/services/mockCar.ts` provides a virtual sensor simulator so frontend/backend work doesn't require real hardware.
- Frontend's `useCarConnection.ts` hook maintains the WebSocket connection with auto-reconnect (plus a built-in mock sensor simulator for hardware-free UI work); `ControlPad.tsx` captures held WASD keys and sends commands on change plus a 120 ms heartbeat; `ParkingRadar.tsx` renders the 4 sensor arcs; `PacketTerminal.tsx` shows car online/offline, the live packet log, the mock toggle, and the max-speed slider.

### WebSocket JSON contracts (must be followed exactly — see README section 4 for full examples)

**Telemetry**, ESP32 → backend → frontend, ~every 100 ms:
```json
{ "type": "telemetry", "carOnline": true, "sensors": { "front": 42, "right": 115, "back": 80, "left": 14 }, "blocked": { "front": false, "right": false, "back": false, "left": true } }
```
Distances are in cm; `200` means "out of range" (>200 cm).

**Commands**, frontend → backend → ESP32, on state change + 120 ms heartbeat:
```json
{ "type": "command", "direction": "FORWARD_LEFT", "maxSpeed": 180 }
```
`direction` is one of: `STOP`, `FORWARD` (W), `BACKWARD` (S), `LEFT` (A, pivot), `RIGHT` (D, pivot), `FORWARD_LEFT` (W+A), `FORWARD_RIGHT` (W+D), `BACKWARD_LEFT` (S+A), `BACKWARD_RIGHT` (S+D). `maxSpeed` is an integer `0..255`.

## Hardware spec (firmware/ constraints — do not change without explicit instruction)

Power and component choices are already finalized and ordered — do not alter power logic or swap component types when generating firmware code.

- MCU: ESP32-D0WD-V3 (DevKit V1, 30-pin).
- Chassis: 2WD differential drive (2 driven DC motors + 2 caster wheels); turning is via left/right wheel speed/direction difference.
- Motor driver: TC1508A/MX1508, 2-channel H-bridge, 4 PWM pins (IN1–IN4), 2–10 V, ≤1.5 A/channel.
- Distance sensors: 4× HC-SR04P (3.3–5 V variant, direct to 3.3 V logic, no voltage dividers), mounted FRONT/RIGHT/BACK/LEFT.
- Power: two separate 4×AA (6.0 V) circuits sharing a common GND — one for the ESP32 dev board `VIN`, one for the MX1508 driver. Motors are rated 3–4.5 V, so firmware must enforce a software cap on max PWM duty.

## Firmware coding rules

- No blocking code in the main sensor-polling or WebSocket loop — never use `delay()`; use FreeRTOS `vTaskDelay()` or non-blocking `millis()`/`micros()` timers.
- When reversing a motor's direction (`FORWARD` → `BACKWARD`), insert a short dead-time pause (~50 ms) or ramp down PWM first, to protect the MX1508 driver from current spikes.
- Sensors must be polled strictly one at a time (not concurrently) to avoid ultrasonic cross-talk between adjacent sensors.
- Obstacle lock threshold is configurable but defaults to <15 cm; it blocks motion only in the obstructed direction, movement away from the obstacle or in-place rotation remains allowed.
- Safety watchdog: if no command packet is received from the backend for >300 ms, all motors must go to `STOP (0)`.

## Backend/frontend coding rules

- Strict TypeScript in `backend/` and `frontend/` — no `any`. Types must match the WebSocket JSON contracts above (see `frontend/src/types/telemetry.ts` for the shared interfaces).
- `ParkingRadar.tsx` arc colors must track distance dynamically: `> 60 cm` green (`#22C55E`), `25–60 cm` amber (`#EAB308`), `< 25 cm` red (`#EF4444`), with an additional visual "blocked" indicator at `< 15 cm`.

## Local development

```bash
docker-compose up --build
```
- Frontend: `http://localhost:3000`
- Backend WS/REST: `http://localhost:8080`
- No hardware available: enable **Mock Car Mode** in the dashboard (`POST /api/mock`) to drive/test against the virtual car simulator.

Firmware: open `firmware/` in VS Code with the PlatformIO extension, set Wi-Fi SSID/password and the backend host IP in `firmware/src/config.h`, connect the ESP32 over USB-C, and Upload.
