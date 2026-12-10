import type { ReactNode } from 'react';

/** Icons Material Symbols doesn't have, drawn in its outlined style at 1em and in the current text color. */
const customIcons: Record<string, ReactNode> = {
    medical_bag_crescent: (
        <svg viewBox="1.5 1.5 21 21" fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round">
            <rect x="2.5" y="7" width="19" height="14" rx="2.5" />
            <path d="M8.5 7V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v2" />
            <path d="M14.2 9.9a4.4 4.4 0 1 0 0 8.2a3.6 3.6 0 1 1 0-8.2z" fill="currentColor" stroke="none" />
        </svg>
    ),
};

/** A Material Symbols icon, named as on fonts.google.com/icons, or one of the custom icons above. */
export default function Icon({ name, className = 'text-[18px]' }: { name: string; className?: string }) {
    if (customIcons[name]) {
        return (
            <span className={`inline-block h-[1.1em] w-[1.1em] shrink-0 align-middle ${className}`} aria-hidden="true">
                {customIcons[name]}
            </span>
        );
    }

    return (
        <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
            {name}
        </span>
    );
}
