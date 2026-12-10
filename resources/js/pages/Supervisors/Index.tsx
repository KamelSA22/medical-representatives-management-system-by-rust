import Avatar from '@/components/Avatar';
import { StatusBadge } from '@/components/Badge';
import { ButtonLink, IconButton } from '@/components/Button';
import DeleteButton from '@/components/DeleteButton';
import FilterCard from '@/components/FilterCard';
import { Field, Input, Select } from '@/components/Form';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import RatingStars from '@/components/RatingStars';
import Table, { Cell, Row } from '@/components/Table';
import AppLayout from '@/layouts/AppLayout';
import { formatDate, fullName } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { ratingLabels, statusLabels } from '@/lib/labels';
import type { Paginator, PerformanceRating, Status, User } from '@/types/models';

interface SupervisorsProps {
    supervisors: Paginator<User>;
    filters: {
        name: string | null;
        email: string | null;
        performance_rating: PerformanceRating | null;
        status: Status | null;
    };
}

export default function SupervisorsIndex({ supervisors, filters }: SupervisorsProps) {
    const { t, locale } = useTranslation();

    return (
        <AppLayout title={t('Supervisors')}>
            <PageHeader
                title={t('Supervisors')}
                description={t('Supervisors lead the teams of medical representatives.')}
                actions={
                    <ButtonLink href="/supervisors/create" icon="person_add">
                        {t('Add supervisor')}
                    </ButtonLink>
                }
            />

            <FilterCard action="/supervisors" total={supervisors.total}>
                <Field label={t('Name')}>
                    <Input name="name" defaultValue={filters.name ?? ''} />
                </Field>
                <Field label={t('Email')}>
                    <Input name="email" defaultValue={filters.email ?? ''} />
                </Field>
                <Field label={t('Performance rating')}>
                    <Select name="performance_rating" defaultValue={filters.performance_rating ?? ''}>
                        <option value="">{t('All')}</option>
                        {Object.entries(ratingLabels).map(([value, label]) => (
                            <option key={value} value={value}>
                                {t(label)}
                            </option>
                        ))}
                    </Select>
                </Field>
                <Field label={t('Status')}>
                    <Select name="status" defaultValue={filters.status ?? ''}>
                        <option value="">{t('All')}</option>
                        {Object.entries(statusLabels).map(([value, label]) => (
                            <option key={value} value={value}>
                                {t(label)}
                            </option>
                        ))}
                    </Select>
                </Field>
            </FilterCard>

            <Table
                columns={[
                    t('Supervisor'),
                    t('Mobile phone'),
                    t('Performance rating'),
                    t('Status'),
                    t('Created at'),
                    t('Actions'),
                ]}
                isEmpty={supervisors.data.length === 0}
                emptyText={t('No supervisors found.')}
            >
                {supervisors.data.map((supervisor) => (
                    <Row key={supervisor.id}>
                        <Cell>
                            <div className="flex items-center gap-gutter-sm">
                                <Avatar person={supervisor} />
                                <div className="flex flex-col">
                                    <span className="text-title-sm">{fullName(supervisor)}</span>
                                    <span className="text-body-sm text-velvet-text-muted">{supervisor.email}</span>
                                </div>
                            </div>
                        </Cell>
                        <Cell className="font-mono">{supervisor.mobile_phone ?? '—'}</Cell>
                        <Cell>
                            {supervisor.supervisor_profile && (
                                <RatingStars rating={supervisor.supervisor_profile.performance_rating} />
                            )}
                        </Cell>
                        <Cell>
                            <StatusBadge status={supervisor.status} />
                        </Cell>
                        <Cell className="tabular-nums">{formatDate(supervisor.created_at, locale)}</Cell>
                        <Cell>
                            <div className="flex items-center gap-gutter-xs">
                                <IconButton
                                    icon="chat"
                                    label={t('Send a message')}
                                    tone="emerald"
                                    href={`/conversations/create?name=${encodeURIComponent(supervisor.first_name)}`}
                                />
                                <IconButton icon="edit" label={t('Edit')} href={`/supervisors/${supervisor.id}/edit`} />
                                <DeleteButton
                                    href={`/supervisors/${supervisor.id}`}
                                    message={t('Are you sure you want to delete this supervisor?')}
                                />
                            </div>
                        </Cell>
                    </Row>
                ))}
            </Table>
            <Pagination paginator={supervisors} />
        </AppLayout>
    );
}
