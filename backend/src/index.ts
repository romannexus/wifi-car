// Entry point for the HTTP and WebSocket servers.
import { WebSocketServer } from "ws";
import mockCar from "./services/mockCar";

const wss = new WebSocketServer({ port: 8080 });

let i = "";

wss.on("listening", () => {
  console.log("Initialized");
});

wss.on("connection", (ws) => {
  console.log("Someone connected");

  ws.on("error", (error) => {
    console.log(error);
  });

  i = mockCar(ws);

  ws.on("message", (msg) => {
    console.log(msg);
  });

  wss.on("close", () => {
    clearInterval(i);
    console.log("Someone disconnected");
  });
});
