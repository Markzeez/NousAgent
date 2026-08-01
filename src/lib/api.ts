export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem("medcon-token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(path, { ...options, headers });
  return res;
}
