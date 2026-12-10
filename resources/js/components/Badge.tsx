import type { ReactNode } from 'react';

import { useTranslation } from '@/lib/i18n';
import { statusLabels, ticketStatusLabels, visitStatusLabels } from '@/lib/labels';
import type { Status, TicketStatus, VisitStatus } from '@/types/models';

export type Tone = 'success' | 'error' | 'warning' | 'info' | 'primary' | 'neutral';

const tones: Record<Tone, string> = {
    success: 'bg-success-container text-on-success-container',
    error: 'bg-error-container text-on-error-container',
    warning: 'bg-warning-container text-on-warning-container',
    info: 'bg-info-container text-on-info-container',
    primary: 'bg-primary-container text-on-primary-container',
    neutral: 'bg-velvet-active text-velvet-text-muted border border-velvet-border',
};

export default function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
    return (
        <span
            className={`inline-flex items-center gap-gutter-xs whitespace-nowrap rounded-full px-gutter-sm py-gutter-xs text-label-sm ${tones[tone]}`}
        >
            {children}
        </span>
    );
}

export function StatusBadge({ status }: { status: Status }) {
    const { t } = useTranslation();

    return <Badge tone={status === 'active' ? 'success' : 'error'}>{t(statusLabels[status])}</Badge>;
}

const visitTones: Record<VisitStatus, Tone> = {
    scheduled: 'primary',
    completed: 'success',
    not_done: 'warning',
    cancelled: 'error',
};

export function VisitStatusBadge({ status }: { status: VisitStatus }) {
    const { t } = useTranslation();

    return <Badge tone={visitTones[status]}>{t(visitStatusLabels[status])}</Badge>;
}

const ticketTones: Record<TicketStatus, Tone> = {
    open: 'primary',
    in_progress: 'warning',
    closed: 'neutral',
};

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
    const { t } = useTranslation();

    return <Badge tone={ticketTones[status]}>{t(ticketStatusLabels[status])}</Badge>;
}

/** A small chip for free text such as a doctor's traits. */
export function Chip({ children }: { children: ReactNode }) {
    return (
        <span className="rounded-sm border border-velvet-border bg-velvet-input px-gutter-sm py-gutter-xs text-label-sm text-velvet-text-muted">
            {children}
        </span>
    );
}
