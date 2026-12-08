import axios, { type AxiosRequestConfig } from "axios";
import type { User, Post, Comment, Booking, Message, AmbulanceDispatch, PostListQuery, PaginatedResponse, AdminStats, AdminUserUpdate, Vitals, VitalsCreateRequest, VitalsUpdateRequest, VitalsListQuery, VitalsListResponse } from "@/types";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

export const apiClient = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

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

apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      clearToken();
      if (window.location.pathname !== "/auth/login") {
        window.location.assign("/auth/login");
      }
    }
    return Promise.reject(error);
  },
);

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const config: AxiosRequestConfig = {
    url: path,
    method: options.method,
    data: options.body,
    headers: options.headers as AxiosRequestConfig["headers"],
    signal: options.signal ?? undefined,
  };

  try {
    const response = await apiClient.request<T>(config);
    return response.status === 204 ? ({} as T) : response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const responseData = error.response?.data as
        | { error?: string; message?: string }
        | undefined;
      throw new Error(responseData?.error || responseData?.message || error.message || "Request failed");
    }
    throw error;
  }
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
        if (value !== undefined && value !== null && value !== "") {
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

import type { MedicalRecord, MedicalRecordCreateRequest, MedicalRecordUpdateRequest, MedicalRecordListQuery, MedicalRecordListResponse, LabOrder, LabOrderCreateRequest, LabOrderResultRequest, LabOrderListQuery, LabOrderListResponse, Prescription, PrescriptionCreateRequest, PrescriptionDispenseRequest, PrescriptionListQuery, PrescriptionListResponse} from "@/types"
function buildQuery(params: Record<string, string | number | undefined>): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.append(key, String(value));
    }
  });
  return searchParams.toString();
}

// Medical Records API (Notes / Reports)
export const medicalRecordsApi = {
  create: (data: MedicalRecordCreateRequest) =>
    apiFetch<MedicalRecord>("/medical-records", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  get: (id: string) => apiFetch<MedicalRecord>(`/medical-records/${id}`),

  update: (id: string, data: MedicalRecordUpdateRequest) =>
    apiFetch<MedicalRecord>(`/medical-records/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    apiFetch<void>(`/medical-records/${id}`, {
      method: "DELETE",
    }),

  share: (id: string, userId: string) =>
    apiFetch<MedicalRecord>(`/medical-records/${id}/share`, {
      method: "POST",
      body: JSON.stringify({ user_id: userId }),
    }),

  list: (query: MedicalRecordListQuery = {}) =>
    apiFetch<MedicalRecordListResponse>(
      `/medical-records?${buildQuery({
        patient_id: query.patient_id,
        author_id: query.author_id,
        type: query.type,
        status: query.status,
        page: query.page,
        limit: query.limit,
        sort_by: query.sort_by,
        sort_order: query.sort_order,
      })}`
    ),
};

// Lab Orders API (Doctor -> Lab Scientist -> Doctor)
export const labOrdersApi = {
  create: (data: LabOrderCreateRequest) =>
    apiFetch<LabOrder>("/lab-orders", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  get: (id: string) => apiFetch<LabOrder>(`/lab-orders/${id}`),

  claim: (id: string) =>
    apiFetch<LabOrder>(`/lab-orders/${id}/claim`, {
      method: "PATCH",
    }),

  submitResult: (id: string, data: LabOrderResultRequest) =>
    apiFetch<LabOrder>(`/lab-orders/${id}/result`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  cancel: (id: string) =>
    apiFetch<LabOrder>(`/lab-orders/${id}/cancel`, {
      method: "PATCH",
    }),

  list: (query: LabOrderListQuery = {}) =>
    apiFetch<LabOrderListResponse>(
      `/lab-orders?${buildQuery({
        patient_id: query.patient_id,
        doctor_id: query.doctor_id,
        lab_scientist_id: query.lab_scientist_id,
        status: query.status,
        page: query.page,
        limit: query.limit,
        sort_by: query.sort_by,
        sort_order: query.sort_order,
      })}`
    ),
};

// Prescriptions API (Doctor -> Pharmacist)
export const prescriptionsApi = {
  create: (data: PrescriptionCreateRequest) =>
    apiFetch<Prescription>("/prescriptions", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  get: (id: string) => apiFetch<Prescription>(`/prescriptions/${id}`),

  claim: (id: string) =>
    apiFetch<Prescription>(`/prescriptions/${id}/claim`, {
      method: "PATCH",
    }),

  dispense: (id: string, data: PrescriptionDispenseRequest = {}) =>
    apiFetch<Prescription>(`/prescriptions/${id}/dispense`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  cancel: (id: string) =>
    apiFetch<Prescription>(`/prescriptions/${id}/cancel`, {
      method: "PATCH",
    }),

  list: (query: PrescriptionListQuery = {}) =>
    apiFetch<PrescriptionListResponse>(
      `/prescriptions?${buildQuery({
        patient_id: query.patient_id,
        doctor_id: query.doctor_id,
        pharmacist_id: query.pharmacist_id,
        status: query.status,
        page: query.page,
        limit: query.limit,
        sort_by: query.sort_by,
        sort_order: query.sort_order,
      })}`
    ),
};