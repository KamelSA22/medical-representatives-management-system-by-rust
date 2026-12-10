export type Role = 'super_admin' | 'admin' | 'supervisor' | 'medical_representative';
export type Status = 'active' | 'inactive';
export type Gender = 'male' | 'female' | 'other';
export type PerformanceRating = 'poor' | 'fair' | 'good' | 'very_good' | 'excellent';
export type VisitStatus = 'scheduled' | 'completed' | 'not_done' | 'cancelled';
export type TicketStatus = 'open' | 'in_progress' | 'closed';

export interface User {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    role: Role;
    status: Status;
    gender: Gender;
    mobile_phone: string | null;
    address: string | null;
    profile_pic: string | null;
    created_by: number | null;
    created_at: string;
    updated_at: string;
    creator?: User | null;
    supervisor_profile?: SupervisorProfile | null;
    representative_profile?: RepresentativeProfile | null;
    working_areas?: Municipality[];
}

export interface SupervisorProfile {
    id: number;
    user_id: number;
    performance_rating: PerformanceRating;
}

export interface RepresentativeProfile {
    id: number;
    user_id: number;
    supervisor_id: number | null;
    qualification: string;
    work_experience: string;
    joined_on: string;
    supervisor?: User | null;
}

export interface City {
    id: number;
    name_en: string;
    name_ar: string;
    municipalities?: Municipality[];
}

export interface Municipality {
    id: number;
    city_id: number;
    name_en: string;
    name_ar: string;
    city?: City;
}

export interface Specialty {
    id: number;
    name_en: string;
    name_ar: string;
    doctors_count?: number;
}

export interface Doctor {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    gender: Gender;
    status: Status;
    specialty_id: number;
    municipality_id: number;
    clinic_latitude: string | number;
    clinic_longitude: string | number;
    address: string | null;
    bio: string | null;
    traits: string[];
    born_on: string | null;
    profile_pic: string | null;
    created_at: string;
    specialty?: Specialty;
    municipality?: Municipality;
    visits?: Visit[];
    comments?: Comment[];
    /** The date of the doctor's latest visit, when the query asked for it. */
    visits_max_visit_date?: string | null;
}

export interface Sample {
    id: number;
    name_en: string;
    name_ar: string;
    description_en: string | null;
    description_ar: string | null;
    manufacturer: string;
    quantity: number;
    expires_on: string;
    batch_number: string | null;
    image: string | null;
    created_at: string;
}

export interface VisitSample extends Sample {
    join: { delivered: boolean };
}

export interface Visit {
    id: number;
    doctor_id: number;
    representative_id: number;
    visit_date: string;
    expected_time: string;
    status: VisitStatus;
    supervisor_notes: string | null;
    representative_notes: string | null;
    created_at: string;
    updated_at: string;
    doctor?: Doctor;
    representative?: User;
    samples?: VisitSample[];
}

export interface Comment {
    id: number;
    doctor_id: number;
    representative_id: number;
    body: string;
    created_at: string;
    representative?: User;
}

export interface Ticket {
    id: number;
    representative_id: number;
    supervisor_id: number | null;
    title: string;
    description: string;
    status: TicketStatus;
    created_at: string;
    representative?: User;
    messages?: TicketMessage[];
}

export interface TicketMessage {
    id: number;
    ticket_id: number;
    user_id: number;
    body: string;
    read_at: string | null;
    created_at: string;
    user?: User;
}

export interface Conversation {
    id: number;
    first_user_id: number;
    second_user_id: number;
    updated_at: string;
    first_user?: User;
    second_user?: User;
    messages?: Message[];
    /** How many of the conversation's messages the viewer hasn't read. */
    messages_count?: number;
}

export interface Message {
    id: number;
    conversation_id: number;
    sender_id: number;
    body: string;
    read_at: string | null;
    created_at: string;
}

export interface Setting {
    id: number;
    platform_name: string;
    logo: string | null;
    timezone: string;
}

export interface Paginator<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: { url: string | null; label: string; page: number | null; active: boolean }[];
}
