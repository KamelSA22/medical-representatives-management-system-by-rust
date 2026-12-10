import type { ReactNode } from 'react';

export default function PageHeader({
    title,
    description,
    actions,
}: {
    title: string;
    description?: string;
    actions?: ReactNode;
}) {
    return (
        <div className="flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-center">
            <div className="flex flex-col gap-gutter-xs">
                <h1 className="font-display text-headline-md text-velvet-text md:text-headline-lg">{title}</h1>
                {description && <p className="text-body-md text-velvet-text-muted">{description}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-gutter-sm">{actions}</div>}
        </div>
    );
}
