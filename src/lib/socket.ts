// src/lib/socket.ts

import { io } from "socket.io-client";

const RAW_API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

// Remove trailing `/api` if present
const SOCKET_URL = RAW_API_BASE.replace(/\/api$/, "");

const user = JSON.parse(localStorage.getItem("auth") || "{}");

export const socket = io(SOCKET_URL, {
  transports: ["websocket"],
  auth: {
    responderId: user?.responderId,
  },
  autoConnect: true,
});
