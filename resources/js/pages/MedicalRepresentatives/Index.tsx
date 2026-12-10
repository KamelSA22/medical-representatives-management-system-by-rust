import Avatar from '@/components/Avatar';
import { StatusBadge } from '@/components/Badge';
import { ButtonLink, IconButton } from '@/components/Button';
import DeleteButton from '@/components/DeleteButton';
import FilterCard from '@/components/FilterCard';
import { Field, Input, Select } from '@/components/Form';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import Table, { Cell, Row } from '@/components/Table';
import AppLayout from '@/layouts/AppLayout';
import { formatDate, fullName } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { statusLabels } from '@/lib/labels';
import type { Paginator, Status, User } from '@/types/models';

interface MedicalRepresentativesProps {
    representatives: Paginator<User>;
    filters: { name: string | null; email: string | null; status: Status | null };
}

export default function MedicalRepresentativesIndex({ representatives, filters }: MedicalRepresentativesProps) {
    const { t, locale } = useTranslation();

    return (
        <AppLayout title={t('Medical representatives')}>
            <PageHeader
                title={t('Medical representatives')}
                description={t('The field team who visit doctors and deliver samples.')}
                actions={
                    <ButtonLink href="/medical-representatives/create" icon="person_add">
                        {t('Add representative')}
                    </ButtonLink>
                }
            />

            <FilterCard action="/medical-representatives" total={representatives.total}>
                <Field label={t('Name')}>
                    <Input name="name" defaultValue={filters.name ?? ''} />
                </Field>
                <Field label={t('Email')}>
                    <Input name="email" defaultValue={filters.email ?? ''} />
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
                    t('Medical representative'),
                    t('Supervisor'),
                    t('Qualification'),
                    t('Joined on'),
                    t('Status'),
                    t('Actions'),
                ]}
                isEmpty={representatives.data.length === 0}
                emptyText={t('No medical representatives found.')}
            >
                {representatives.data.map((representative) => {
                    const profile = representative.representative_profile;

                    return (
                        <Row key={representative.id}>
                            <Cell>
                                <div className="flex items-center gap-gutter-sm">
                                    <Avatar person={representative} />
                                    <div className="flex flex-col">
                                        <span className="text-title-sm">{fullName(representative)}</span>
                                        <span className="text-body-sm text-velvet-text-muted">
                                            {representative.email}
                                        </span>
                                    </div>
                                </div>
                            </Cell>
                            <Cell>{profile?.supervisor ? fullName(profile.supervisor) : '—'}</Cell>
                            <Cell>{profile?.qualification ?? '—'}</Cell>
                            <Cell className="tabular-nums">{formatDate(profile?.joined_on, locale)}</Cell>
                            <Cell>
                                <StatusBadge status={representative.status} />
                            </Cell>
                            <Cell>
                                <div className="flex items-center gap-gutter-xs">
                                    <IconButton
                                        icon="visibility"
                                        label={t('Details')}
                                        tone="violet"
                                        href={`/medical-representatives/${representative.id}`}
                                    />
                                    <IconButton
                                        icon="event_available"
                                        label={t('Visits')}
                                        tone="emerald"
                                        href={`/visits?representative_id=${representative.id}`}
                                    />
                                    <IconButton
                                        icon="edit"
                                        label={t('Edit')}
                                        href={`/medical-representatives/${representative.id}/edit`}
                                    />
                                    <DeleteButton
                                        href={`/medical-representatives/${representative.id}`}
                                        message={t('Are you sure you want to delete this medical representative?')}
                                    />
                                </div>
                            </Cell>
                        </Row>
                    );
                })}
            </Table>
            <Pagination paginator={representatives} />
        </AppLayout>
    );
}
