import { io } from "socket.io-client";
import baseUrl from "./BaseURL";

const socketOrigin = new URL(baseUrl).origin;

const socket = io(socketOrigin, {
  withCredentials: true,
  autoConnect: false,
  transports: ["websocket"]
});

// Listen for successful connections
socket.on("connect", () => {
  console.log("Socket connected:", socket.id);
});

// Listen for disconnections
socket.on("disconnect", (reason) => {
  console.log("Socket disconnected:", reason);
});

// Listen for connection errors
socket.on("connect_error", (error) => {
  console.error("Socket connection error:", error.message);
});

// Reconnect when the user's session has been refreshed
if (typeof window !== "undefined") {
  window.addEventListener("family-diary:session-refreshed", () => {
    if (!socket.connected) {
      socket.connect();
    }
  });
}

export default socket;
