import { Link } from '@inertiajs/react';

import { TicketStatusBadge } from '@/components/Badge';
import FilterCard from '@/components/FilterCard';
import { Field, Select } from '@/components/Form';
import Icon from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import Table, { Cell, Row } from '@/components/Table';
import AppLayout from '@/layouts/AppLayout';
import { formatDate, fullName } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { ticketStatusLabels } from '@/lib/labels';
import type { Paginator, Ticket, TicketStatus } from '@/types/models';

export default function TicketsIndex({
    tickets,
    filters,
}: {
    tickets: Paginator<Ticket>;
    filters: { status: TicketStatus | null };
}) {
    const { t, locale } = useTranslation();

    return (
        <AppLayout title={t('Support tickets')}>
            <PageHeader
                title={t('Support tickets')}
                description={t('Requests your representatives sent from the mobile app.')}
            />

            <FilterCard action="/tickets" total={tickets.total}>
                <Field label={t('Status')}>
                    <Select name="status" defaultValue={filters.status ?? ''}>
                        <option value="">{t('Open and in progress')}</option>
                        {Object.entries(ticketStatusLabels).map(([value, label]) => (
                            <option key={value} value={value}>
                                {t(label)}
                            </option>
                        ))}
                    </Select>
                </Field>
            </FilterCard>

            <Table
                columns={[t('Ticket'), t('Medical representative'), t('Status'), t('Opened on')]}
                isEmpty={tickets.data.length === 0}
                emptyText={t('No tickets.')}
            >
                {tickets.data.map((ticket) => (
                    <Row key={ticket.id}>
                        <Cell>
                            <Link
                                href={`/tickets/${ticket.id}`}
                                className="inline-flex items-center gap-gutter-sm text-title-sm hover:text-accent-sky"
                            >
                                <Icon name="confirmation_number" className="text-[18px] text-accent-sky" />
                                {ticket.title}
                            </Link>
                        </Cell>
                        <Cell>{ticket.representative && fullName(ticket.representative)}</Cell>
                        <Cell>
                            <TicketStatusBadge status={ticket.status} />
                        </Cell>
                        <Cell className="tabular-nums">{formatDate(ticket.created_at, locale)}</Cell>
                    </Row>
                ))}
            </Table>
            <Pagination paginator={tickets} />
        </AppLayout>
    );
}
