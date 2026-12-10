import { Link } from '@inertiajs/react';

import { useTranslation } from '@/lib/i18n';
import type { Paginator } from '@/types/models';

export default function Pagination<T>({ paginator }: { paginator: Paginator<T> }) {
    const { t } = useTranslation();

    if (paginator.last_page <= 1) {
        return null;
    }

    return (
        <nav className="flex flex-col items-center justify-between gap-gutter-md sm:flex-row">
            <span className="text-body-sm text-velvet-text-muted tabular-nums">
                {t('Showing :from to :to of :total', {
                    from: paginator.from ?? 0,
                    to: paginator.to ?? 0,
                    total: paginator.total,
                })}
            </span>
            <div className="flex flex-wrap items-center gap-gutter-xs">
                {paginator.links.map((link, index) => {
                    const label =
                        index === 0 ? t('Previous') : index === paginator.links.length - 1 ? t('Next') : link.label;
                    const className = `min-w-9 rounded-md border px-gutter-sm py-gutter-xs text-center text-label-md tabular-nums ${
                        link.active
                            ? 'border-accent-sky bg-accent-sky text-velvet-bg'
                            : 'border-velvet-border bg-velvet-input text-velvet-text-muted hover:text-velvet-text'
                    }`;

                    return link.url ? (
                        <Link key={index} href={link.url} preserveScroll className={className}>
                            {label}
                        </Link>
                    ) : (
                        <span key={index} className={`${className} opacity-50`}>
                            {label}
                        </span>
                    );
                })}
            </div>
        </nav>
    );
}
