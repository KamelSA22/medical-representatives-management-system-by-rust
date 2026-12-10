import { Form, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import Button from '@/components/Button';
import Icon from '@/components/Icon';
import { useTranslation } from '@/lib/i18n';

interface FilterCardProps {
    action: string;
    total?: number;
    children: ReactNode;
}

/** Search and filter fields that reload the list through the query string. */
export default function FilterCard({ action, total, children }: FilterCardProps) {
    const { t } = useTranslation();

    return (
        <section className="flex flex-col gap-gutter-md rounded-lg border border-velvet-border bg-velvet-surface p-gutter-lg">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-gutter-sm">
                    <Icon name="filter_alt" className="text-[20px] text-accent-sky" />
                    <h2 className="font-display text-title-md">{t('Search & filter')}</h2>
                </div>
                {total !== undefined && (
                    <span className="font-mono text-body-sm text-velvet-text-muted tabular-nums">
                        {t('Total: :total', { total })}
                    </span>
                )}
            </div>
            <Form action={action} method="get" options={{ preserveState: true }}>
                <div className="grid grid-cols-1 items-end gap-gutter-md md:grid-cols-2 xl:grid-cols-5">
                    {children}
                    <div className="flex items-center gap-gutter-sm">
                        <Button type="submit" className="flex-1">
                            {t('Search')}
                        </Button>
                        <Link
                            href={action}
                            className="inline-flex min-h-10 items-center rounded-md bg-velvet-border px-gutter-md text-label-md text-velvet-text hover:bg-velvet-border-hover"
                        >
                            {t('Reset')}
                        </Link>
                    </div>
                </div>
            </Form>
        </section>
    );
}
