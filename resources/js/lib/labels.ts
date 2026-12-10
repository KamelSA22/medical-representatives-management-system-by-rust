import type { Gender, PerformanceRating, Role, Status, TicketStatus, VisitStatus } from '@/types/models';

/** English labels for every enum value; pass them through `t` to show them. */
export const roleLabels: Record<Role, string> = {
    super_admin: 'Super admin',
    admin: 'Admin',
    supervisor: 'Supervisor',
    medical_representative: 'Medical representative',
};

export const statusLabels: Record<Status, string> = {
    active: 'Active',
    inactive: 'Inactive',
};

export const genderLabels: Record<Gender, string> = {
    male: 'Male',
    female: 'Female',
    other: 'Other',
};

export const ratingLabels: Record<PerformanceRating, string> = {
    poor: 'Poor',
    fair: 'Fair',
    good: 'Good',
    very_good: 'Very good',
    excellent: 'Excellent',
};

export const ratingStars: Record<PerformanceRating, number> = {
    poor: 1,
    fair: 2,
    good: 3,
    very_good: 4,
    excellent: 5,
};

export const visitStatusLabels: Record<VisitStatus, string> = {
    scheduled: 'Scheduled',
    completed: 'Completed',
    not_done: 'Not done',
    cancelled: 'Cancelled',
};

export const ticketStatusLabels: Record<TicketStatus, string> = {
    open: 'Open',
    in_progress: 'In progress',
    closed: 'Closed',
};
