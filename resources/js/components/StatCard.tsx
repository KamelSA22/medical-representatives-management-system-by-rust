import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import Icon from '@/components/Icon';
import { useTranslation } from '@/lib/i18n';

type Accent = 'sky' | 'violet' | 'emerald' | 'indigo' | 'rose';

const accents: Record<Accent, string> = {
    sky: 'text-accent-sky',
    violet: 'text-accent-violet',
    emerald: 'text-accent-emerald',
    indigo: 'text-accent-indigo',
    rose: 'text-accent-rose',
};

interface StatCardProps {
    icon: string;
    label: string;
    value: ReactNode;
    accent?: Accent;
    note?: ReactNode;
    href?: string;
}

export default function StatCard({ icon, label, value, accent = 'sky', note, href }: StatCardProps) {
    const { t, isRtl } = useTranslation();

    return (
        <article className="flex h-full flex-col justify-between gap-gutter-md rounded-lg border border-velvet-border bg-velvet-surface p-gutter-lg shadow-[0_4px_12px_rgba(0,0,0,0.3)] transition-colors hover:bg-velvet-surface-hover">
            <header className="flex items-start justify-between gap-gutter-sm">
                <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-velvet-active ${accents[accent]}`}
                >
                    <Icon name={icon} className="text-[22px]" />
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-label-md text-velvet-text-muted">{label}</span>
                    <span className="font-display text-display-md text-velvet-text tabular-nums">{value}</span>
                </div>
            </header>
            {(note || href) && (
                <footer className="flex items-center justify-between border-t border-velvet-border pt-gutter-sm">
                    <span className="text-body-sm text-velvet-text-muted tabular-nums">{note}</span>
                    {href && (
                        <Link
                            href={href}
                            className="inline-flex items-center gap-gutter-xs text-label-sm text-accent-sky hover:underline"
                        >
                            {t('Details')}
                            <Icon name={isRtl ? 'arrow_back' : 'arrow_forward'} className="text-[16px]" />
                        </Link>
                    )}
                </footer>
            )}
        </article>
    );
}
