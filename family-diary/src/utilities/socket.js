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














// import { io } from "socket.io-client";
// import baseUrl from "./BaseURL";

// const socketOrigin = new URL(baseUrl).origin;

// const socket = io(socketOrigin, {
//   autoConnect: false,
//   withCredentials: true,

//   // Let Socket.IO negotiate and fall back when necessary.
//   reconnection: true,
//   reconnectionAttempts: Infinity,
//   reconnectionDelay: 1000,
//   reconnectionDelayMax: 5000,
//   timeout: 20000
// });

// socket.on("connect", () => {
//   console.log("Socket connected:", socket.id);
//   console.log("Socket transport:", socket.io.engine.transport.name);
// });

// socket.on("disconnect", (reason) => {
//   console.warn("Socket disconnected:", reason);

//   // Socket.IO normally reconnects automatically for transport
//   // disconnections. Server-forced disconnects need reconnect().
//   if (reason === "io server disconnect") {
//     socket.connect();
//   }
// });

// socket.on("connect_error", (error) => {
//   console.error("Socket connection error:", error.message);
// });

// socket.on("newNotification", (notification) => {
//   console.log("Socket received newNotification:", notification);
// });

// // Reconnect after the authentication session has been refreshed.
// if (typeof window !== "undefined") {
//   window.addEventListener("family-diary:session-refreshed", () => {
//     if (!socket.connected) {
//       socket.connect();
//     }
//   });
// }

// export default socket;






// import { io } from "socket.io-client";
// import baseUrl from "./BaseURL";

// const socketOrigin = new URL(baseUrl).origin;

// const socket = io(socketOrigin, {
//   withCredentials: true,
//   autoConnect: false,
//   transports: ["websocket"]
// });

// // Listen for successful connections
// socket.on("connect", () => {
//   console.log("Socket connected:", socket.id);
// });

// // Listen for disconnections
// socket.on("disconnect", (reason) => {
//   console.log("Socket disconnected:", reason);
// });

// // Listen for connection errors
// socket.on("connect_error", (error) => {
//   console.error("Socket connection error:", error.message);
// });


// socket.onAny((event, ...args) => {
//   console.log("Socket event received:", event, args);
// });


// socket.on("reconnect_attempt", (attempt) => {
//   console.log("Socket reconnect attempt:", attempt);
// });

// socket.on("reconnect", (attempt) => {
//   console.log("Socket reconnected after attempts:", attempt);
// });

// socket.onAny((event, ...args) => {
//   console.log("Socket event received:", event, args);
// });


// // Reconnect when the user's session has been refreshed
// if (typeof window !== "undefined") {
//   window.addEventListener("family-diary:session-refreshed", () => {
//     if (!socket.connected) {
//       socket.connect();
//     }
//   });
// }



// export default socket;
