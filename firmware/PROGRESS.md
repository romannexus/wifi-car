# Firmware — Progress

Status as of 2026-12-11: scaffold only, nothing implemented yet. All files below contain a single placeholder comment.

## Setup
- [ ] `platformio.ini` — board env, libraries (ArduinoWebsockets, ArduinoJson)
- [ ] `src/config.h` — pinout, Wi-Fi credentials, backend host/port

## Core 0 — networking
- [ ] `src/main.cpp` — Wi-Fi connect + WS client to `ws://<HOST_IP>:8080/ws/car`
- [ ] JSON command parsing (`move`, `maxSpeed`)
- [ ] `lastCommandTime` tracking + 300 ms watchdog → STOP

## Core 1 — sensors
- [ ] `src/sensors.cpp` — round-robin polling of 4x HC-SR04P with interrupt-based echo timing
- [ ] Telemetry JSON assembly + send (~every 100 ms)

## Core 1 — motors
- [ ] `src/motors.cpp` — PWM output for differential drive (4 move combos + pivots)
- [ ] Max-PWM software cap for 3–4.5 V motors on 6 V rail
- [ ] <15 cm per-direction collision lock
- [ ] Direction-reversal dead-time (~50 ms) to protect MX1508

## Integration
- [ ] Verified end-to-end against backend mock mode
- [ ] Verified end-to-end against real hardware (motors + all 4 sensors)
