 // Mock/static application data converted from supabase/schema.sql
// This file contains TypeScript objects/arrays matching the database schema

import type { User, Booking, Message, MatchRequest, AmbulanceDispatch, Post, Comment } from "@/types";

// ============================================
// USERS (matches public.users table)
// ============================================
export const mockUsers: User[] = [
  {
    id: "usr_001",
    name: "Dr. Sarah Mitchell",
    email: "sarah.mitchell@medconnect.com",
    role: "DOCTOR",
    phone: "+1 555 0101",
    address: "123 Medical Plaza, Suite 400, San Francisco, CA 94102",
    latitude: 37.7749,
    longitude: -122.4194,
    specialty: "Cardiology",
    license_number: "MD-CA-123456",
    is_verified: true,
    is_available: true,
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=sarah",
    created_at: "2024-01-15T08:30:00Z",
    updated_at: "2024-01-15T08:30:00Z",
  },
  {
    id: "usr_002",
    name: "Dr. James Chen",
    email: "james.chen@medconnect.com",
    role: "DOCTOR",
    phone: "+1 555 0102",
    address: "456 Health Center Dr, Los Angeles, CA 90012",
    latitude: 34.0522,
    longitude: -118.2437,
    specialty: "Dermatology",
    license_number: "MD-CA-234567",
    is_verified: true,
    is_available: true,
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=james",
    created_at: "2024-01-20T10:15:00Z",
    updated_at: "2024-01-20T10:15:00Z",
  },
  {
    id: "usr_003",
    name: "Dr. Emily Rodriguez",
    email: "emily.rodriguez@medconnect.com",
    role: "DOCTOR",
    phone: "+1 555 0103",
    address: "789 Wellness Ave, Chicago, IL 60601",
    latitude: 41.8781,
    longitude: -87.6298,
    specialty: "Pediatrics",
    license_number: "MD-IL-345678",
    is_verified: true,
    is_available: false,
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=emily",
    created_at: "2024-02-01T09:00:00Z",
    updated_at: "2024-02-01T09:00:00Z",
  },
  {
    id: "usr_004",
    name: "Michael Thompson",
    email: "michael.thompson@email.com",
    role: "PATIENT",
    phone: "+1 555 0201",
    address: "101 Patient St, San Francisco, CA 94103",
    latitude: 37.7749,
    longitude: -122.4194,
    is_verified: false,
    is_available: true,
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=michael",
    created_at: "2024-02-10T14:20:00Z",
    updated_at: "2024-02-10T14:20:00Z",
  },
  {
    id: "usr_005",
    name: "Lisa Anderson",
    email: "lisa.anderson@email.com",
    role: "PATIENT",
    phone: "+1 555 0202",
    address: "202 Care Blvd, Los Angeles, CA 90013",
    latitude: 34.0522,
    longitude: -118.2437,
    is_verified: false,
    is_available: true,
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=lisa",
    created_at: "2024-02-15T11:30:00Z",
    updated_at: "2024-02-15T11:30:00Z",
  },
  {
    id: "usr_006",
    name: "Robert Martinez",
    email: "robert.martinez@email.com",
    role: "PATIENT",
    phone: "+1 555 0203",
    address: "303 Health Way, Chicago, IL 60602",
    latitude: 41.8781,
    longitude: -87.6298,
    is_verified: false,
    is_available: true,
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=robert",
    created_at: "2024-02-20T16:45:00Z",
    updated_at: "2024-02-20T16:45:00Z",
  },
  {
    id: "usr_007",
    name: "Jennifer Park",
    email: "jennifer.park@pharmacy.com",
    role: "PHARMACIST",
    phone: "+1 555 0301",
    address: "500 Pharmacy Row, San Francisco, CA 94104",
    latitude: 37.7749,
    longitude: -122.4194,
    license_number: "PHARM-CA-456789",
    is_verified: true,
    is_available: true,
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=jennifer",
    created_at: "2024-01-25T08:00:00Z",
    updated_at: "2024-01-25T08:00:00Z",
  },
  {
    id: "usr_008",
    name: "David Kim",
    email: "david.kim@nursing.com",
    role: "NURSE",
    phone: "+1 555 0401",
    address: "600 Nurse Lane, Los Angeles, CA 90014",
    latitude: 34.0522,
    longitude: -118.2437,
    license_number: "NURSE-CA-567890",
    is_verified: true,
    is_available: true,
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=david",
    created_at: "2024-02-05T12:00:00Z",
    updated_at: "2024-02-05T12:00:00Z",
  },
  {
    id: "usr_009",
    name: "Maria Santos",
    email: "maria.santos@lab.com",
    role: "LAB_SCIENTIST",
    phone: "+1 555 0501",
    address: "700 Lab Drive, Chicago, IL 60603",
    latitude: 41.8781,
    longitude: -87.6298,
    license_number: "LAB-IL-678901",
    is_verified: true,
    is_available: true,
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=maria",
    created_at: "2024-02-12T10:30:00Z",
    updated_at: "2024-02-12T10:30:00Z",
  },
  {
    id: "usr_010",
    name: "Admin User",
    email: "admin@medconnect.com",
    role: "ADMIN",
    phone: "+1 555 0001",
    address: "MedConnect HQ, San Francisco, CA 94105",
    latitude: 37.7749,
    longitude: -122.4194,
    is_verified: true,
    is_available: true,
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=admin",
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
  },
];

// ============================================
// CHAT ROOMS (matches public.chat_rooms table)
// ============================================
export const mockChatRooms = [
  {
    id: "room_001",
    patient_id: "usr_004",
    professional_id: "usr_001",
    is_active: true,
    created_at: "2024-03-01T10:00:00Z",
    closed_at: null as string | null,
  },
  {
    id: "room_002",
    patient_id: "usr_005",
    professional_id: "usr_002",
    is_active: true,
    created_at: "2024-03-02T14:30:00Z",
    closed_at: null as string | null,
  },
  {
    id: "room_003",
    patient_id: "usr_006",
    professional_id: "usr_003",
    is_active: false,
    created_at: "2024-03-03T09:15:00Z",
    closed_at: "2024-03-03T10:45:00Z",
  },
];

// ============================================
// MESSAGES (matches public.messages table)
// ============================================
export const mockMessages: Message[] = [
  {
    id: "msg_001",
    room_id: "room_001",
    sender_id: "usr_004",
    content: "Hello Dr. Mitchell, I've been experiencing chest pain for the past few days.",
    type: "text",
    is_read: true,
    created_at: "2024-03-01T10:05:00Z",
    sender: mockUsers[3],
  },
  {
    id: "msg_002",
    room_id: "room_001",
    sender_id: "usr_001",
    content: "Hello Michael. Can you describe the pain? Is it sharp, dull, or pressure-like?",
    type: "text",
    is_read: true,
    created_at: "2024-03-01T10:10:00Z",
    sender: mockUsers[0],
  },
  {
    id: "msg_003",
    room_id: "room_001",
    sender_id: "usr_004",
    content: "It's more of a pressure feeling, like something heavy on my chest.",
    type: "text",
    is_read: true,
    created_at: "2024-03-01T10:12:00Z",
    sender: mockUsers[3],
  },
  {
    id: "msg_004",
    room_id: "room_001",
    sender_id: "usr_001",
    content: "Thank you for the details. I recommend we schedule a consultation. Are you available tomorrow at 2 PM?",
    type: "text",
    is_read: false,
    created_at: "2024-03-01T10:15:00Z",
    sender: mockUsers[0],
  },
  {
    id: "msg_005",
    room_id: "room_002",
    sender_id: "usr_005",
    content: "Hi Dr. Chen, I have a rash on my arm that's been getting worse.",
    type: "text",
    is_read: true,
    created_at: "2024-03-02T14:35:00Z",
    sender: mockUsers[4],
  },
  {
    id: "msg_006",
    room_id: "room_002",
    sender_id: "usr_002",
    content: "Hello Lisa. Can you send a photo of the rash?",
    type: "text",
    is_read: true,
    created_at: "2024-03-02T14:40:00Z",
    sender: mockUsers[1],
  },
];

// ============================================
// BOOKINGS (matches public.bookings table)
// ============================================
export const mockBookings: Booking[] = [
  {
    id: "bk_001",
    patient_id: "usr_004",
    professional_id: "usr_001",
    room_id: "room_001",
    type: "CONSULTATION",
    status: "ACCEPTED",
    scheduled_at: "2024-03-05T14:00:00Z",
    notes: "Follow-up for chest pain evaluation",
    address: "123 Medical Plaza, Suite 400, San Francisco, CA 94102",
    latitude: 37.7749,
    longitude: -122.4194,
    created_at: "2024-03-01T10:20:00Z",
    patient: mockUsers[3],
    professional: mockUsers[0],
    room: { id: "room_001", is_active: true },
  },
  {
    id: "bk_002",
    patient_id: "usr_005",
    professional_id: "usr_002",
    room_id: "room_002",
    type: "CONSULTATION",
    status: "PENDING",
    scheduled_at: "2024-03-06T10:00:00Z",
    notes: "Rash evaluation on left arm",
    address: "456 Health Center Dr, Los Angeles, CA 90012",
    latitude: 34.0522,
    longitude: -118.2437,
    created_at: "2024-03-02T14:45:00Z",
    patient: mockUsers[4],
    professional: mockUsers[1],
    room: { id: "room_002", is_active: true },
  },
  {
    id: "bk_003",
    patient_id: "usr_006",
    professional_id: "usr_003",
    room_id: "room_003",
    type: "HOME_VISIT",
    status: "COMPLETED",
    scheduled_at: "2024-03-03T09:30:00Z",
    notes: "Child wellness check",
    address: "303 Health Way, Chicago, IL 60602",
    latitude: 41.8781,
    longitude: -87.6298,
    created_at: "2024-03-03T09:10:00Z",
    patient: mockUsers[5],
    professional: mockUsers[2],
    room: { id: "room_003", is_active: false },
  },
  {
    id: "bk_004",
    patient_id: "usr_004",
    professional_id: "usr_007",
    type: "PRESCRIPTION",
    status: "PENDING",
    notes: "Prescription refill for blood pressure medication",
    created_at: "2024-03-04T08:00:00Z",
    patient: mockUsers[3],
    professional: mockUsers[6],
  },
  {
    id: "bk_005",
    patient_id: "usr_005",
    professional_id: "usr_008",
    type: "SAMPLE_COLLECTION",
    status: "ACCEPTED",
    scheduled_at: "2024-03-07T09:00:00Z",
    notes: "Blood work for annual checkup",
    address: "202 Care Blvd, Los Angeles, CA 90013",
    latitude: 34.0522,
    longitude: -118.2437,
    created_at: "2024-03-04T10:00:00Z",
    patient: mockUsers[4],
    professional: mockUsers[7],
  },
];

// ============================================
// MATCH REQUESTS (matches public.match_requests table)
// ============================================
export const mockMatchRequests: MatchRequest[] = [
  {
    id: "mr_001",
    patient_id: "usr_004",
    specialty: "Cardiology",
    booking_type: "CONSULTATION",
    urgency: "high",
    description: "Chest pain, pressure-like, lasting 3 days",
    assigned_pro_id: "usr_001",
    status: "matched",
    created_at: "2024-03-01T09:55:00Z",
  },
  {
    id: "mr_002",
    patient_id: "usr_005",
    specialty: "Dermatology",
    booking_type: "CONSULTATION",
    urgency: "normal",
    description: "Spreading rash on forearm for 1 week",
    assigned_pro_id: "usr_002",
    status: "matched",
    created_at: "2024-03-02T14:25:00Z",
  },
  {
    id: "mr_003",
    patient_id: "usr_006",
    specialty: "Pediatrics",
    booking_type: "HOME_VISIT",
    urgency: "normal",
    description: "Annual wellness check for 4-year-old",
    assigned_pro_id: "usr_003",
    status: "completed",
    created_at: "2024-03-03T09:00:00Z",
  },
  {
    id: "mr_004",
    patient_id: "usr_004",
    specialty: "Cardiology",
    booking_type: "CONSULTATION",
    urgency: "urgent",
    description: "Irregular heartbeat and dizziness",
    assigned_pro_id: undefined,
    status: "pending",
    created_at: "2024-03-05T08:00:00Z",
  },
  {
    id: "mr_005",
    patient_id: "usr_005",
    specialty: "Neurology",
    booking_type: "CONSULTATION",
    urgency: "high",
    description: "Severe migraines with visual aura",
    assigned_pro_id: undefined,
    status: "pending",
    created_at: "2024-03-05T10:30:00Z",
  },
];

// ============================================
// AMBULANCE DISPATCHES (matches public.ambulance_dispatches table)
// ============================================
export const mockAmbulanceDispatches: AmbulanceDispatch[] = [
  {
    id: "amb_001",
    patient_id: "usr_004",
    latitude: 37.7749,
    longitude: -122.4194,
    address: "101 Patient St, San Francisco, CA 94103",
    severity: "high",
    status: "COMPLETED",
    dispatched_at: "2024-02-28T18:30:00Z",
    estimated_arrival: "2024-02-28T18:45:00Z",
    completed_at: "2024-02-28T19:30:00Z",
    notes: "Chest pain emergency - transported to ER",
    patient: mockUsers[3],
  },
  {
    id: "amb_002",
    patient_id: "usr_005",
    latitude: 34.0522,
    longitude: -118.2437,
    address: "202 Care Blvd, Los Angeles, CA 90013",
    severity: "medium",
    status: "EN_ROUTE",
    dispatched_at: "2024-03-05T14:00:00Z",
    estimated_arrival: "2024-03-05T14:20:00Z",
    notes: "Allergic reaction - difficulty breathing",
    patient: mockUsers[4],
  },
  {
    id: "amb_003",
    patient_id: "usr_006",
    latitude: 41.8781,
    longitude: -87.6298,
    address: "303 Health Way, Chicago, IL 60602",
    severity: "low",
    status: "REQUESTED",
    dispatched_at: "2024-03-05T16:00:00Z",
    notes: "Non-emergency transport for dialysis appointment",
    patient: mockUsers[5],
  },
];

// ============================================
// FORUM POSTS (matches posts table)
// ============================================
export const mockPosts: Post[] = [
  {
    id: "post_001",
    author_id: "usr_001",
    title: "Understanding Heart Palpitations: When to See a Doctor",
    content: "Heart palpitations can feel like your heart is racing, fluttering, or skipping beats. While often harmless, they can sometimes indicate an underlying condition. In this post, I'll explain the common causes and red flags that warrant medical attention...",
    category: "MEDICAL_ADVICE",
    status: "ANSWERED",
    tags: ["cardiology", "heart-health", "palpitations"],
    drug_name: undefined,
    is_pinned: true,
    is_locked: false,
    view_count: 1250,
    reply_count: 12,
    created_at: "2024-02-20T10:00:00Z",
    updated_at: "2024-02-20T10:00:00Z",
    author: mockUsers[0],
  },
  {
    id: "post_002",
    author_id: "usr_004",
    title: "Looking for a Cardiologist in San Francisco",
    content: "I've been experiencing some chest discomfort and need to find a good cardiologist in the SF area. Any recommendations from fellow patients?",
    category: "GENERAL",
    status: "OPEN",
    tags: ["cardiologist", "san-francisco", "recommendations"],
    is_pinned: false,
    is_locked: false,
    view_count: 340,
    reply_count: 5,
    created_at: "2024-03-01T12:00:00Z",
    updated_at: "2024-03-01T12:00:00Z",
    author: mockUsers[3],
  },
  {
    id: "post_003",
    author_id: "usr_007",
    title: "New Blood Pressure Medication - Lisinopril 20mg",
    content: "Pharmacy update: We now carry Lisinopril 20mg tablets. This ACE inhibitor is commonly prescribed for hypertension. Please consult your doctor before starting any new medication.",
    category: "ANNOUNCEMENT",
    status: "OPEN",
    tags: ["pharmacy", "lisinopril", "hypertension", "medication"],
    drug_name: "Lisinopril",
    is_pinned: false,
    is_locked: true,
    view_count: 560,
    reply_count: 3,
    created_at: "2024-03-03T09:00:00Z",
    updated_at: "2024-03-03T09:00:00Z",
    author: mockUsers[6],
  },
];

// ============================================
// FORUM COMMENTS (matches comments table)
// ============================================
export const mockComments: Comment[] = [
  {
    id: "cmt_001",
    post_id: "post_001",
    author_id: "usr_004",
    content: "Thank you Dr. Mitchell! This was very informative. I've been experiencing occasional palpitations and this helps me understand when to be concerned.",
    is_accepted: false,
    created_at: "2024-02-20T11:30:00Z",
    updated_at: "2024-02-20T11:30:00Z",
    author: mockUsers[3],
  },
  {
    id: "cmt_002",
    post_id: "post_001",
    author_id: "usr_002",
    content: "Great post! As a dermatologist, I often see patients with anxiety-related palpitations. It's important to consider the whole picture.",
    is_accepted: false,
    created_at: "2024-02-20T12:15:00Z",
    updated_at: "2024-02-20T12:15:00Z",
    author: mockUsers[1],
  },
  {
    id: "cmt_003",
    post_id: "post_002",
    author_id: "usr_001",
    content: "I'd be happy to see you! I have availability next Tuesday and Thursday. Feel free to book through the platform.",
    is_accepted: true,
    created_at: "2024-03-01T13:00:00Z",
    updated_at: "2024-03-01T13:00:00Z",
    author: mockUsers[0],
  },
];

// ============================================
// HELPER FUNCTIONS
// ============================================

/** Get user by ID */
export function getUserById(id: string): User | undefined {
  return mockUsers.find((u) => u.id === id);
}

/** Get users by role */
export function getUsersByRole(role: User["role"]): User[] {
  return mockUsers.filter((u) => u.role === role);
}

/** Get available doctors by specialty */
export function getAvailableDoctors(specialty?: string): User[] {
  return mockUsers.filter((u) => {
    if (u.role !== "DOCTOR") return false;
    if (!u.is_available || !u.is_verified) return false;
    if (specialty && u.specialty !== specialty) return false;
    return true;
  });
}

/** Get bookings for a patient */
export function getBookingsByPatient(patientId: string): Booking[] {
  return mockBookings.filter((b) => b.patient_id === patientId);
}

/** Get bookings for a professional */
export function getBookingsByProfessional(professionalId: string): Booking[] {
  return mockBookings.filter((b) => b.professional_id === professionalId);
}

/** Get messages for a room */
export function getMessagesByRoom(roomId: string): Message[] {
  return mockMessages
    .filter((m) => m.room_id === roomId)
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
}

/** Get pending match requests (no doctor assigned) */
export function getPendingMatchRequests(): MatchRequest[] {
  return mockMatchRequests.filter((m) => m.status === "pending" && !m.assigned_pro_id);
}

/** Check if any doctor is available for a specialty */
export function isDoctorAvailable(specialty: string): boolean {
  return getAvailableDoctors(specialty).length > 0;
}

/** Get match requests waiting for a doctor */
export function getWaitingMatchRequests(): MatchRequest[] {
  return mockMatchRequests.filter(
    (m) => m.status === "pending" && !m.assigned_pro_id
  );
}
