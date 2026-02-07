import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_API_BASE_URL.replace("/api", "");

const user = JSON.parse(localStorage.getItem("auth") || "{}");

export const socket = io(SOCKET_URL, {
  transports: ["websocket"],
  auth: {
    responderId: user?.responderId,
  },
  autoConnect: true,
});
