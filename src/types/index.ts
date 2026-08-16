export type Role = "PATIENT" | "DOCTOR" | "PHARMACIST" | "NURSE" | "LAB_SCIENTIST" | "ADMIN";
export type BookingType = "CONSULTATION" | "HOME_VISIT" | "SAMPLE_COLLECTION" | "PRESCRIPTION";
export type BookingStatus = "PENDING" | "ACCEPTED" | "DECLINED" | "COMPLETED" | "CANCELLED";
export type AmbulanceStatus = "REQUESTED" | "DISPATCHED" | "EN_ROUTE" | "ARRIVED" | "COMPLETED";

export type LevelOfConsciousness = "ALERT" | "CONFUSED" | "DROWSY" | "UNCONSCIOUS";

export type BloodGlucoseUnit = "MG_DL" | "MMOL_L";

export type PostCategory = "GENERAL" | "DRUG_REQUEST" | "MEDICAL_ADVICE" | "ANNOUNCEMENT";
export type PostStatus = "OPEN" | "ANSWERED" | "CLOSED";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  specialty?: string;
  license_number?: string;
  is_verified: boolean;
  is_available: boolean;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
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
  latitude?: number;
  longitude?: number;
  created_at: string;
  patient?: User;
  professional?: User;
  room?: { id: string; is_active: boolean };
}

export interface MatchRequest {
  id: string;
  patient_id: string;
  specialty: string;
  booking_type: BookingType;
  urgency: string;
  description?: string;
  assigned_pro_id?: string;
  status: string;
  created_at: string;
}

export interface AmbulanceDispatch {
  id: string;
  patient_id: string;
  latitude: number;
  longitude: number;
  address?: string;
  severity: string;
  status: AmbulanceStatus;
  dispatched_at: string;
  estimated_arrival?: string;
  completed_at?: string;
  notes?: string;
  patient?: User;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  isVerified: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// Forum types
export interface Post {
  id: string;
  author_id: string;
  title: string;
  content: string;
  category: PostCategory;
  status: PostStatus;
  tags: string[];
  drug_name?: string;
  is_pinned: boolean;
  is_locked: boolean;
  view_count: number;
  reply_count: number;
  created_at: string;
  updated_at: string;
  author?: User;
}

export interface Comment {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  is_accepted: boolean;
  created_at: string;
  updated_at: string;
  author?: User;
}

export interface PostListQuery {
  category?: string;
  status?: string;
  author_id?: string;
  search?: string;
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_order?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// Admin types
export interface AdminStats {
  total_users: number;
  total_patients: number;
  total_doctors: number;
  total_pharmacists: number;
  total_nurses: number;
  total_lab_scientists: number;
  total_admins: number;
  total_posts: number;
  total_bookings: number;
  total_ambulance: number;
}

export interface AdminUserUpdate {
  name?: string;
  role?: string;
  is_verified?: boolean;
  is_available?: boolean;
  specialty?: string;
  license_number?: string;
}

// Vitals types
export interface Vitals {
  id: string;
  patient_id: string;
  recorded_by: string;
  recorded_by_name: string;
  recorded_by_role: string;
  
  // Core vitals
  temperature?: number;              // °C
  blood_pressure_systolic?: number;  // mmHg
  blood_pressure_diastolic?: number; // mmHg
  heart_rate?: number;               // BPM
  respiratory_rate?: number;         // breaths/min
  oxygen_saturation?: number;        // SpO2 %
  
  // Anthropometrics
  weight?: number;                   // kg
  height?: number;                   // cm
  bmi?: number;                      // auto-calculated
  
  // Additional measurements
  blood_glucose?: number;
  blood_glucose_unit?: BloodGlucoseUnit;
  pain_level?: number;               // 0-10
  level_of_consciousness?: LevelOfConsciousness;
  
  // Notes
  notes?: string;
  
  recorded_at: string;
  created_at: string;
  updated_at: string;
  
  patient?: User;
}

export interface VitalsCreateRequest {
  patient_id: string;
  temperature?: number;
  blood_pressure_systolic?: number;
  blood_pressure_diastolic?: number;
  heart_rate?: number;
  respiratory_rate?: number;
  oxygen_saturation?: number;
  weight?: number;
  height?: number;
  blood_glucose?: number;
  blood_glucose_unit?: BloodGlucoseUnit;
  pain_level?: number;
  level_of_consciousness?: LevelOfConsciousness;
  notes?: string;
  recorded_at?: string;
}

export interface VitalsUpdateRequest {
  temperature?: number;
  blood_pressure_systolic?: number;
  blood_pressure_diastolic?: number;
  heart_rate?: number;
  respiratory_rate?: number;
  oxygen_saturation?: number;
  weight?: number;
  height?: number;
  blood_glucose?: number;
  blood_glucose_unit?: BloodGlucoseUnit;
  pain_level?: number;
  level_of_consciousness?: LevelOfConsciousness;
  notes?: string;
}

export interface VitalsListQuery {
  patient_id: string;
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_order?: string;
  date_from?: string;
  date_to?: string;
}

export interface VitalsListResponse {
  data: Vitals[];
  total: number;
  page: number;
  limit: number;
}