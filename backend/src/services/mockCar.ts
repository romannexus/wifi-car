import type { WebSocket } from "ws";

export default function mockCar(ws: WebSocket) {
  let i = 14;
  const interval = setInterval(() => {
    ws.send(
      JSON.stringify({
        type: "telemetry",
        carOnline: true,
        sensors: {
          front: 42,
          right: 115,
          back: 80,
          left: i++,
        },
        blocked: {
          front: false,
          right: false,
          back: false,
          left: false,
        },
      }),
    );
  }, 1000);
  return String(interval);
}
