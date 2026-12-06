import { useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/lib/auth";

interface WSMessage {
  event: string;
  data: unknown;
}

let wsInstance: WebSocket | null = null;
const listeners = new Map<string, Set<(data: any) => void>>();

function getOrCreateWS(token: string): WebSocket {
  if (wsInstance && wsInstance.readyState <= WebSocket.OPEN) {
    return wsInstance;
  }

  // Derive WS URL from VITE_API_URL so it targets the backend, not the dev server.
  // e.g. http://localhost:8080/api -> ws://localhost:8080/ws
  const apiBase = import.meta.env.VITE_API_URL as string || "http://localhost:8080/api";
  const wsBase = apiBase
    .replace(/^http:/, "ws:")
    .replace(/^https:/, "wss:")
    .replace(/\/api\/?$/, "");
  wsInstance = new WebSocket(`${wsBase}/ws?token=${token}`);

  wsInstance.onmessage = (evt) => {
    try {
      const msg: WSMessage = JSON.parse(evt.data);
      const handlers = listeners.get(msg.event);
      if (handlers) {
        handlers.forEach((h) => h(msg.data));
      }
    } catch { /* ignore parse errors */ }
  };

  wsInstance.onclose = () => {
    wsInstance = null;
    setTimeout(() => {
      if (token) getOrCreateWS(token);
    }, 2000);
  };

  return wsInstance;
}

export function useSocket() {
  const { token } = useAuth();
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!token) return;
    wsRef.current = getOrCreateWS(token);
  }, [token]);

  const emit = useCallback(<T,>(event: string, data: T) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ event, data }));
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
