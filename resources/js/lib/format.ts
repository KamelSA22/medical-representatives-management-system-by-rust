import type { Locale } from '@/types/inertia';

export function fullName(person: { first_name: string; last_name: string }): string {
    return `${person.first_name} ${person.last_name}`;
}

export function initials(person: { first_name: string; last_name: string }): string {
    return `${person.first_name.charAt(0)}${person.last_name.charAt(0)}`.toUpperCase();
}

/** Uploaded files live on the public disk, served under /storage. */
export function storageUrl(path: string | null): string | null {
    return path ? `/storage/${path}` : null;
}

/** Arabic text with Western digits, as in the design. */
export function intlLocale(locale: Locale): string {
    return locale === 'ar' ? 'ar-SY-u-nu-latn' : 'en-GB';
}

export function formatDate(value: string | null | undefined, locale: Locale): string {
    if (!value) {
        return '—';
    }

    return new Date(value).toLocaleDateString(intlLocale(locale), {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

/** Times arrive as "10:30:00"; the interface shows "10:30". */
export function formatTime(value: string): string {
    return value.slice(0, 5);
}

export function formatNumber(value: number, locale: Locale): string {
    return value.toLocaleString(intlLocale(locale));
}

export function today(): string {
    return new Date().toISOString().slice(0, 10);
}

/** The short names of the twelve months, in the interface's language. */
export function monthNames(locale: Locale): string[] {
    return Array.from({ length: 12 }, (_, month) =>
        new Date(2000, month, 1).toLocaleString(intlLocale(locale), { month: 'short' }),
    );
}
