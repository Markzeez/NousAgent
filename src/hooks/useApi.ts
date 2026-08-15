import { useCallback, useState } from "react";
import { apiFetch } from "@/lib/api";

export type ApiMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

export function useApi() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const request = useCallback(async <T = unknown>(path: string, options: RequestInit = {}): Promise<T> => {
    setLoading(true);
    setError(null);

    try {
      const data = await apiFetch<T>(path, options);
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Request failed";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const get = useCallback(<T = unknown>(path: string, options: RequestInit = {}) => request<T>(path, { ...options, method: "GET" }), [request]);
  const post = useCallback(<T = unknown>(path: string, body?: unknown, options: RequestInit = {}) => request<T>(path, {
    ...options,
    method: "POST",
    body: body instanceof FormData || typeof body === "string" ? body as BodyInit : JSON.stringify(body ?? null),
  }), [request]);
  const patch = useCallback(<T = unknown>(path: string, body?: unknown, options: RequestInit = {}) => request<T>(path, {
    ...options,
    method: "PATCH",
    body: body instanceof FormData || typeof body === "string" ? body as BodyInit : JSON.stringify(body ?? null),
  }), [request]);
  const del = useCallback(<T = unknown>(path: string, options: RequestInit = {}) => request<T>(path, { ...options, method: "DELETE" }), [request]);

  return {
    loading,
    error,
    request,
    get,
    post,
    patch,
    del,
    clearError: () => setError(null),
  };
}