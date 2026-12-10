import { Link } from '@inertiajs/react';

import { VisitStatusBadge } from '@/components/Badge';
import { ButtonLink, IconButton } from '@/components/Button';
import FilterCard from '@/components/FilterCard';
import { Field, Input, Select } from '@/components/Form';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import Table, { Cell, Row } from '@/components/Table';
import AppLayout from '@/layouts/AppLayout';
import { formatDate, formatTime, fullName } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { visitStatusLabels } from '@/lib/labels';
import type { Paginator, Visit, VisitStatus } from '@/types/models';

interface VisitsProps {
    visits: Paginator<Visit>;
    filters: {
        doctor_name: string | null;
        representative_name: string | null;
        representative_id: number | null;
        status: VisitStatus | null;
        date_from: string | null;
        date_to: string | null;
    };
}

export default function VisitsIndex({ visits, filters }: VisitsProps) {
    const { t, locale } = useTranslation();

    return (
        <AppLayout title={t('Visits')}>
            <PageHeader
                title={t('Field visits')}
                description={t('Scheduled, completed, and cancelled visits to doctors.')}
                actions={
                    <ButtonLink href="/visits/create" icon="add_circle">
                        {t('Schedule a visit')}
                    </ButtonLink>
                }
            />

            <FilterCard action="/visits" total={visits.total}>
                {filters.representative_id && (
                    <input type="hidden" name="representative_id" value={filters.representative_id} />
                )}
                <Field label={t('Doctor')}>
                    <Input name="doctor_name" defaultValue={filters.doctor_name ?? ''} />
                </Field>
                <Field label={t('Medical representative')}>
                    <Input name="representative_name" defaultValue={filters.representative_name ?? ''} />
                </Field>
                <Field label={t('Status')}>
                    <Select name="status" defaultValue={filters.status ?? ''}>
                        <option value="">{t('All')}</option>
                        {Object.entries(visitStatusLabels).map(([value, label]) => (
                            <option key={value} value={value}>
                                {t(label)}
                            </option>
                        ))}
                    </Select>
                </Field>
                <div className="grid grid-cols-2 gap-gutter-sm">
                    <Field label={t('From')}>
                        <Input type="date" name="date_from" defaultValue={filters.date_from ?? ''} />
                    </Field>
                    <Field label={t('To')}>
                        <Input type="date" name="date_to" defaultValue={filters.date_to ?? ''} />
                    </Field>
                </div>
            </FilterCard>

            <Table
                columns={[
                    t('Doctor'),
                    t('Medical representative'),
                    t('Visit date'),
                    t('Time'),
                    t('Status'),
                    t('Notes'),
                    t('Actions'),
                ]}
                isEmpty={visits.data.length === 0}
                emptyText={t('No visits found.')}
            >
                {visits.data.map((visit) => (
                    <Row key={visit.id}>
                        <Cell>
                            <Link href={`/doctors/${visit.doctor_id}`} className="text-title-sm hover:text-accent-sky">
                                {visit.doctor && fullName(visit.doctor)}
                            </Link>
                        </Cell>
                        <Cell>{visit.representative && fullName(visit.representative)}</Cell>
                        <Cell className="tabular-nums">{formatDate(visit.visit_date, locale)}</Cell>
                        <Cell className="font-mono tabular-nums">{formatTime(visit.expected_time)}</Cell>
                        <Cell>
                            <VisitStatusBadge status={visit.status} />
                        </Cell>
                        <Cell className="max-w-64 truncate text-velvet-text-muted">
                            {visit.supervisor_notes ?? visit.representative_notes ?? '—'}
                        </Cell>
                        <Cell>
                            <IconButton
                                icon="visibility"
                                label={t('Details')}
                                tone="violet"
                                href={`/visits/${visit.id}`}
                            />
                        </Cell>
                    </Row>
                ))}
            </Table>
            <Pagination paginator={visits} />
        </AppLayout>
    );
}
