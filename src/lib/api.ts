import type { User, Post, Comment, Booking, Message, AmbulanceDispatch, PostListQuery, PaginatedResponse, AdminStats, AdminUserUpdate, Vitals, VitalsCreateRequest, VitalsUpdateRequest, VitalsListQuery, VitalsListResponse } from "@/types";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

function getToken(): string | null {
  return localStorage.getItem("auth_token");
}

function setToken(token: string): void {
  localStorage.setItem("auth_token", token);
}

function clearToken(): void {
  localStorage.removeItem("auth_token");
  localStorage.removeItem("auth_user");
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    // Token expired or invalid
    clearToken();
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || "Request failed");
  }

  if (res.status === 204) {
    return {} as T;
  }

  return res.json();
}

// Auth API
export const authApi = {
  register: (data: { name: string; email: string; password: string; role: string }) =>
    apiFetch<{ token: string; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    apiFetch<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  requestPasswordReset: (email: string) =>
    apiFetch<void>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  resetPassword: (token: string, password: string) =>
    apiFetch<void>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, password }),
    }),

  refreshToken: () =>
    apiFetch<{ token: string }>("/auth/refresh", {
      method: "POST",
    }),

  me: () => apiFetch<User>("/me"),

  updateProfile: (data: Partial<User>) =>
    apiFetch<User>("/me", {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
};

// Forum API
export const forumApi = {
  createPost: (data: {
    title: string;
    content: string;
    category: string;
    tags?: string[];
    drug_name?: string;
  }) =>
    apiFetch<Post>("/posts", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  listPosts: (params?: PostListQuery) => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value));
        }
      });
    }
    return apiFetch<PaginatedResponse<Post>>(`/posts?${searchParams.toString()}`);
  },

  getPost: (id: string) => apiFetch<Post>(`/posts/${id}`),

  updatePost: (id: string, data: Partial<Post>) =>
    apiFetch<Post>(`/posts/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  deletePost: (id: string) =>
    apiFetch<void>(`/posts/${id}`, {
      method: "DELETE",
    }),

  createComment: (postId: string, content: string) =>
    apiFetch<Comment>(`/posts/${postId}/comments`, {
      method: "POST",
      body: JSON.stringify({ content }),
    }),

  listComments: (postId: string, page = 1, limit = 20) =>
    apiFetch<PaginatedResponse<Comment>>(
      `/posts/${postId}/comments?page=${page}&limit=${limit}`
    ),

  acceptComment: (commentId: string) =>
    apiFetch<Comment>(`/comments/${commentId}/accept`, {
      method: "PATCH",
    }),

  incrementView: (postId: string) =>
    apiFetch<void>(`/posts/${postId}/view`, {
      method: "POST",
    }),
};

// Matching API
export const matchingApi = {
  createMatch: (data: {
    bookingType: string;
    specialty?: string;
    urgency?: string;
    description?: string;
    address?: string;
    latitude?: number;
    longitude?: number;
  }) =>
    apiFetch<any>("/match", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  listProfessionals: (params?: { role?: string; specialty?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.role) searchParams.append("role", params.role);
    if (params?.specialty) searchParams.append("specialty", params.specialty);
    return apiFetch<User[]>(`/professionals?${searchParams.toString()}`);
  },
};

// Bookings API
export const bookingsApi = {
  create: (data: {
    professionalId: string;
    type: string;
    scheduledAt?: string;
    notes?: string;
    address?: string;
    latitude?: number;
    longitude?: number;
  }) =>
    apiFetch<Booking>("/bookings", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  list: (page = 1, limit = 20) =>
    apiFetch<PaginatedResponse<Booking>>(`/bookings?page=${page}&limit=${limit}`),

  update: (bookingId: string, status: string) =>
    apiFetch<Booking>("/bookings", {
      method: "PATCH",
      body: JSON.stringify({ bookingId, status }),
    }),
};

// Chat API
export const chatApi = {
  getMessages: (roomId: string, page = 1, limit = 50) =>
    apiFetch<PaginatedResponse<Message>>(
      `/rooms/${roomId}/messages?page=${page}&limit=${limit}`
    ),

  postMessage: (roomId: string, content: string, type = "text") =>
    apiFetch<Message>(`/rooms/${roomId}/messages`, {
      method: "POST",
      body: JSON.stringify({ content, type }),
    }),
};

// Ambulance API
export const ambulanceApi = {
  dispatch: (data: {
    latitude: number;
    longitude: number;
    address?: string;
    severity: string;
    notes?: string;
  }) =>
    apiFetch<AmbulanceDispatch>("/ambulance", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  list: (page = 1, limit = 20) =>
    apiFetch<PaginatedResponse<AmbulanceDispatch>>(
      `/ambulance?page=${page}&limit=${limit}`
    ),

  update: (dispatchId: string, status: string) =>
    apiFetch<AmbulanceDispatch>("/ambulance", {
      method: "PATCH",
      body: JSON.stringify({ dispatchId, status }),
    }),
};

// Admin API
export const adminApi = {
  getStats: () => apiFetch<AdminStats>("/admin/stats"),

  listUsers: (page = 1, limit = 20) =>
    apiFetch<PaginatedResponse<User>>(`/admin/users?page=${page}&limit=${limit}`),

  getUser: (id: string) => apiFetch<User>(`/admin/users/${id}`),

  updateUser: (id: string, data: AdminUserUpdate) =>
    apiFetch<User>(`/admin/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  deleteUser: (id: string) =>
    apiFetch<void>(`/admin/users/${id}`, {
      method: "DELETE",
    }),

  listPosts: (page = 1, limit = 20) =>
    apiFetch<PaginatedResponse<Post>>(`/admin/posts?page=${page}&limit=${limit}`),

  updatePost: (id: string, data: Partial<Post>) =>
    apiFetch<Post>(`/admin/posts/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  deletePost: (id: string) =>
    apiFetch<void>(`/admin/posts/${id}`, {
      method: "DELETE",
    }),
};

// Vitals API
export const vitalsApi = {
  create: (data: VitalsCreateRequest) =>
    apiFetch<Vitals>("/vitals", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  get: (id: string) => apiFetch<Vitals>(`/vitals/${id}`),

  update: (id: string, data: VitalsUpdateRequest) =>
    apiFetch<Vitals>(`/vitals/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    apiFetch<void>(`/vitals/${id}`, {
      method: "DELETE",
    }),

  list: (query: VitalsListQuery) => {
    const searchParams = new URLSearchParams();
    searchParams.append("patient_id", query.patient_id);
    if (query.page) searchParams.append("page", String(query.page));
    if (query.limit) searchParams.append("limit", String(query.limit));
    if (query.sort_by) searchParams.append("sort_by", query.sort_by);
    if (query.sort_order) searchParams.append("sort_order", query.sort_order);
    if (query.date_from) searchParams.append("date_from", query.date_from);
    if (query.date_to) searchParams.append("date_to", query.date_to);
    return apiFetch<VitalsListResponse>(`/vitals?${searchParams.toString()}`);
  },

  getLatest: (patientId: string) =>
    apiFetch<Vitals | null>(`/vitals/latest?patient_id=${patientId}`),
};

export const tokenManager = {
  getToken,
  setToken,
  clearToken,
  isAuthenticated: () => !!getToken(),
};