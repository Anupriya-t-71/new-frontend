import { io, type Socket } from "socket.io-client";
let client: Socket | null = null;
export function getSocket(): Socket {
  if (!client) {
    client = io(import.meta.env.VITE_SOCKET_URL ?? window.location.origin, {
      autoConnect: false,
      withCredentials: true,
      transports: ["websocket", "polling"],
      path: "/api/realtime/socket.io",
    });
  }
  return client;
}

export function connectSocket(): void {
  getSocket().connect();
}

export function disconnectSocket(): void {
  client?.disconnect();
}
