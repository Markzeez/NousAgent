import { useEffect, useCallback } from "react";
import { useAuth } from "@/lib/auth";

interface WSMessage {
  event: string;
  data: unknown;
}

let wsInstance: WebSocket | null = null;
let wsToken: string | null = null;
let reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
const listeners = new Map<string, Set<(data: any) => void>>();

function disconnectWS(): void {
  if (reconnectTimeout !== null) {
    clearTimeout(reconnectTimeout);
    reconnectTimeout = null;
  }

  const socket = wsInstance;
  wsInstance = null;
  wsToken = null;
  if (socket && socket.readyState < WebSocket.CLOSING) {
    socket.close();
  }
}

function getOrCreateWS(token: string): WebSocket {
  if (wsInstance && wsToken === token && wsInstance.readyState <= WebSocket.OPEN) {
    return wsInstance;
  }

  if (wsToken !== token) {
    disconnectWS();
  }
  if (reconnectTimeout !== null) {
    clearTimeout(reconnectTimeout);
    reconnectTimeout = null;
  }

  // Derive WS URL from VITE_API_URL so it targets the backend, not the dev server.
  // e.g. http://localhost:8080/api -> ws://localhost:8080/ws
  const apiBase = import.meta.env.VITE_API_URL as string || "http://localhost:8080/api";
  const wsBase = apiBase
    .replace(/^http:/, "ws:")
    .replace(/^https:/, "wss:")
    .replace(/\/api\/?$/, "");
  const socket = new WebSocket(`${wsBase}/ws?${new URLSearchParams({ token })}`);
  wsInstance = socket;
  wsToken = token;

  socket.onmessage = (evt) => {
    try {
      const msg: WSMessage = JSON.parse(evt.data);
      const handlers = listeners.get(msg.event);
      if (handlers) {
        handlers.forEach((h) => h(msg.data));
      }
    } catch { /* ignore parse errors */ }
  };

  socket.onclose = () => {
    if (wsInstance !== socket) return;
    wsInstance = null;
    reconnectTimeout = setTimeout(() => {
      reconnectTimeout = null;
      if (wsToken === token) getOrCreateWS(token);
    }, 2000);
  };

  return socket;
}

export function useSocket() {
  const { token } = useAuth();

  useEffect(() => {
    if (token) {
      getOrCreateWS(token);
    } else {
      disconnectWS();
    }
  }, [token]);

  const emit = useCallback(<T,>(event: string, data: T) => {
    if (wsInstance?.readyState === WebSocket.OPEN) {
      wsInstance.send(JSON.stringify({ event, data }));
    }
  }, []);

  const on = useCallback(<T,>(event: string, handler: (data: T) => void) => {
    if (!listeners.has(event)) {
      listeners.set(event, new Set());
    }
    listeners.get(event)!.add(handler);
    return () => {
      listeners.get(event)?.delete(handler);
    };
  }, []);

  return { emit, on };
}
