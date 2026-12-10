import { router, usePage } from '@inertiajs/react';

import Avatar from '@/components/Avatar';
import { TicketStatusBadge } from '@/components/Badge';
import ChatThread from '@/components/ChatThread';
import { Select } from '@/components/Form';
import LiveReload from '@/components/LiveReload';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { formatDate, fullName } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { ticketStatusLabels } from '@/lib/labels';
import type { Ticket, TicketStatus, User } from '@/types/models';

export default function ShowTicket({ ticket }: { ticket: Ticket }) {
    const { t, locale } = useTranslation();
    const me = usePage().props.auth.user as User;

    return (
        <AppLayout title={ticket.title}>
            <LiveReload channel={`tickets.${ticket.id}`} events={['TicketReplied']} only={['ticket']} />
            <PageHeader
                title={ticket.title}
                description={`${t('Opened on')} ${formatDate(ticket.created_at, locale)}`}
                actions={
                    <label className="flex items-center gap-gutter-sm">
                        <span className="text-label-md text-velvet-text-muted">{t('Status')}</span>
                        <Select
                            value={ticket.status}
                            onChange={(event) =>
                                router.put(
                                    `/tickets/${ticket.id}`,
                                    { status: event.target.value as TicketStatus },
                                    { preserveScroll: true },
                                )
                            }
                            className="w-44"
                        >
                            {Object.entries(ticketStatusLabels).map(([value, label]) => (
                                <option key={value} value={value}>
                                    {t(label)}
                                </option>
                            ))}
                        </Select>
                    </label>
                }
            />

            <section className="flex flex-col overflow-hidden rounded-lg border border-velvet-border bg-velvet-surface">
                <header className="flex flex-col gap-gutter-sm border-b border-velvet-border p-gutter-md">
                    <div className="flex items-center justify-between gap-gutter-sm">
                        {ticket.representative && (
                            <div className="flex items-center gap-gutter-sm">
                                <Avatar person={ticket.representative} />
                                <div className="flex flex-col">
                                    <span className="text-title-sm">{fullName(ticket.representative)}</span>
                                    <span className="text-label-sm text-velvet-text-muted">
                                        {ticket.representative.mobile_phone}
                                    </span>
                                </div>
                            </div>
                        )}
                        <TicketStatusBadge status={ticket.status} />
                    </div>
                    <p className="rounded-md bg-velvet-input p-gutter-md text-body-md text-velvet-text-muted">
                        {ticket.description}
                    </p>
                </header>
                <ChatThread
                    action={ticket.status === 'closed' ? undefined : `/tickets/${ticket.id}/messages`}
                    closedText={t('This ticket is closed.')}
                    messages={(ticket.messages ?? []).map((message) => ({
                        ...message,
                        mine: message.user_id === me.id,
                    }))}
                />
            </section>
        </AppLayout>
    );
}
