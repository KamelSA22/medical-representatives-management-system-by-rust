import type { Role } from '@/types/models';

export interface NavItem {
    label: string;
    icon: string;
    href: string;
    roles: Role[];
    /** Which unread counter to show beside the item. */
    badge?: 'messages' | 'ticket_messages';
}

export interface NavSection {
    title: string;
    items: NavItem[];
}

const admins: Role[] = ['super_admin', 'admin'];
const staff: Role[] = ['super_admin', 'admin', 'supervisor'];

export const navigation: NavSection[] = [
    {
        title: 'Overview',
        items: [{ label: 'Dashboard', icon: 'bar_chart', href: '/dashboard', roles: staff }],
    },
    {
        title: 'Users',
        items: [
            { label: 'Admins', icon: 'admin_panel_settings', href: '/admins', roles: ['super_admin'] },
            { label: 'Supervisors', icon: 'supervisor_account', href: '/supervisors', roles: admins },
            { label: 'Medical representatives', icon: 'badge', href: '/medical-representatives', roles: staff },
        ],
    },
    {
        title: 'Field work',
        items: [
            { label: 'Doctors', icon: 'stethoscope', href: '/doctors', roles: staff },
            { label: 'Visits', icon: 'event_available', href: '/visits', roles: staff },
            { label: 'Drug samples', icon: 'pill', href: '/samples', roles: ['supervisor'] },
            { label: 'Critical situations', icon: 'warning', href: '/critical-situations', roles: ['supervisor'] },
            { label: 'Reports', icon: 'assessment', href: '/reports', roles: admins },
        ],
    },
    {
        title: 'Communication',
        items: [
            { label: 'Conversations', icon: 'chat', href: '/conversations', roles: staff, badge: 'messages' },
            {
                label: 'Support tickets',
                icon: 'support_agent',
                href: '/tickets',
                roles: ['supervisor'],
                badge: 'ticket_messages',
            },
        ],
    },
    {
        title: 'Settings',
        items: [
            { label: 'Specialties', icon: 'medical_bag_crescent', href: '/specialties', roles: staff },
            { label: 'Cities & municipalities', icon: 'location_city', href: '/cities', roles: admins },
            { label: 'General settings', icon: 'tune', href: '/settings/edit', roles: admins },
        ],
    },
];
