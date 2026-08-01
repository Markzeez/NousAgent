export type Role = "PATIENT" | "DOCTOR" | "PHARMACIST" | "NURSE" | "LAB_SCIENTIST" | "ADMIN";
export type BookingType = "CONSULTATION" | "HOME_VISIT" | "SAMPLE_COLLECTION" | "PRESCRIPTION";
export type BookingStatus = "PENDING" | "ACCEPTED" | "DECLINED" | "COMPLETED" | "CANCELLED";
export type AmbulanceStatus = "REQUESTED" | "DISPATCHED" | "EN_ROUTE" | "ARRIVED" | "COMPLETED";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  specialty?: string;
  is_verified: boolean;
  is_available: boolean;
  avatar_url?: string;
  created_at: string;
}

export interface Message {
  id: string;
  room_id: string;
  sender_id: string;
  content: string;
  type: "text" | "image" | "file" | "system";
  is_read: boolean;
  created_at: string;
  sender?: User;
}

export interface Booking {
  id: string;
  patient_id: string;
  professional_id: string;
  room_id?: string;
  type: BookingType;
  status: BookingStatus;
  scheduled_at?: string;
  notes?: string;
  address?: string;
  created_at: string;
  patient?: User;
  professional?: User;
  room?: { id: string; is_active: boolean };
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  isVerified: boolean;
}
