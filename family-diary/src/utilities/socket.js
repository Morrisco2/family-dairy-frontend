import { io } from "socket.io-client";
import baseUrl from "./BaseURL";

const socketOrigin = new URL(baseUrl).origin;

const socket = io(socketOrigin, {
  autoConnect: false,
  withCredentials: true,

  // Let Socket.IO negotiate and fall back when necessary.
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  timeout: 20000
});

socket.on("connect", () => {});

socket.on("disconnect", (reason) => {
  console.warn("Socket disconnected:", reason);

  // Socket.IO normally reconnects automatically for transport
  // disconnections. Server-forced disconnects need reconnect().
  if (reason === "io server disconnect") {
    socket.connect();
  }
});

socket.on("connect_error", (error) => {
  console.error("Socket connection error:", error.message);
});

socket.on("newNotification", (notification) => {
});

// Reconnect after the authentication session has been refreshed.
if (typeof window !== "undefined") {
  window.addEventListener("family-diary:session-refreshed", () => {
    if (!socket.connected) {
      socket.connect();
    }
  });
}

export default socket;
