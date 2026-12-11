# CLAUDE.md (firmware/)

Local guidance for working in `firmware/`. Read the root `CLAUDE.md` first for the hardware spec, WebSocket JSON contracts, and firmware coding rules — this file only adds build/structure detail.

Hardware (MCU, motor driver, sensors, power circuits) is already finalized and ordered — do not change component choices or power logic.

## Structure

- `platformio.ini` — board/environment config and library deps (ArduinoWebsockets, ArduinoJson).
- `src/config.h` — GPIO pin assignments, Wi-Fi SSID/password, backend host IP/port. Edit this per deployment, never hardcode network creds elsewhere.
- `src/main.cpp` — entry point; creates the two FreeRTOS tasks (Core 0: Wi-Fi + WS client + command parsing + watchdog timer; Core 1: sensors + motors).
- `src/sensors.cpp` — round-robin polling of the 4 HC-SR04P sensors (FRONT/RIGHT/BACK/LEFT), interrupt-driven echo timing, ~25–30 ms per sensor.
- `src/motors.cpp` — MX1508 PWM output, differential-drive turning, max-PWM software cap (motors are 3–4.5 V on a 6 V rail), <15 cm collision lock, direction-reversal dead-time (~50 ms).

## Rules

- Never use `delay()` in the sensor-poll or WS loop — use `vTaskDelay()` or non-blocking `millis()`/`micros()` timing.
- Poll sensors strictly one at a time to avoid ultrasonic cross-talk.
- Enforce the <15 cm collision lock per-direction only — the opposite direction and in-place rotation must remain available.
- Enforce the >300 ms no-command watchdog → `STOP (0)` on all motors.
- Enforce the software max-PWM cap derived from the 3–4.5 V motor rating, independent of the `maxSpeed` value sent by the frontend.
- Telemetry/command JSON shapes must exactly match the contracts in the root `CLAUDE.md` (field names, units in cm, `200` = out-of-range).

## Build

```
pio run                  # build
pio run -t upload        # flash over USB-C
pio device monitor       # serial monitor
```

## Status

See `PROGRESS.md` in this directory for what's implemented vs. still a placeholder.
