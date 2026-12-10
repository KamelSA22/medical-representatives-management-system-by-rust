import type { ReactNode } from 'react';

import Icon from '@/components/Icon';

interface CardProps {
    title?: string;
    icon?: string;
    actions?: ReactNode;
    children: ReactNode;
    className?: string;
}

export default function Card({ title, icon, actions, children, className = '' }: CardProps) {
    return (
        <section
            className={`flex flex-col gap-gutter-md rounded-lg border border-velvet-border bg-velvet-surface p-gutter-lg shadow-[0_4px_12px_rgba(0,0,0,0.3)] ${className}`}
        >
            {(title || actions) && (
                <header className="flex items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                        {icon && <Icon name={icon} className="text-[20px] text-accent-sky" />}
                        <h2 className="font-display text-title-lg text-velvet-text">{title}</h2>
                    </div>
                    {actions}
                </header>
            )}
            {children}
        </section>
    );
}
