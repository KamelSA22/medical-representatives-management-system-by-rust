import type { ReactNode } from 'react';

/** One labelled value in a details list (place it inside a <dl>). */
export default function Info({ label, value }: { label: string; value: ReactNode }) {
    return (
        <div className="flex flex-col gap-gutter-xs">
            <dt className="text-label-sm text-velvet-text-muted">{label}</dt>
            <dd className="text-body-md">{value || '—'}</dd>
        </div>
    );
}
