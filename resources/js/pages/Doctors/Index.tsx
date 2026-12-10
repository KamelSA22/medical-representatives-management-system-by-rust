import { Link } from '@inertiajs/react';
import { useState } from 'react';

import Avatar from '@/components/Avatar';
import Badge, { Chip, StatusBadge } from '@/components/Badge';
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
import type { City, Doctor, Paginator, Specialty, Status } from '@/types/models';

interface DoctorsProps {
    doctors: Paginator<Doctor>;
    specialties: Specialty[];
    cities: City[];
    filters: {
        name: string | null;
        email: string | null;
        specialty_id: number | null;
        city_id: number | null;
        municipality_id: number | null;
        status: Status | null;
    };
}

export default function DoctorsIndex({ doctors, specialties, cities, filters }: DoctorsProps) {
    const { t, locale, localized } = useTranslation();
    const [cityId, setCityId] = useState(filters.city_id ?? '');
    const municipalities = cities.find((city) => city.id === Number(cityId))?.municipalities ?? [];

    return (
        <AppLayout title={t('Doctors')}>
            <PageHeader
                title={t('Doctors & clinics directory')}
                description={t("Doctors' details, specialties, clinic locations, and traits.")}
                actions={
                    <>
                        <ButtonLink href="/visits/create" variant="secondary" icon="event_available">
                            {t('Schedule a visit')}
                        </ButtonLink>
                        <ButtonLink href="/doctors/create" icon="person_add">
                            {t('Add doctor')}
                        </ButtonLink>
                    </>
                }
            />

            <FilterCard action="/doctors" total={doctors.total}>
                <Field label={t('Name')}>
                    <Input name="name" defaultValue={filters.name ?? ''} />
                </Field>
                <Field label={t('Specialty')}>
                    <Select name="specialty_id" defaultValue={filters.specialty_id ?? ''}>
                        <option value="">{t('All specialties')}</option>
                        {specialties.map((specialty) => (
                            <option key={specialty.id} value={specialty.id}>
                                {localized(specialty)}
                            </option>
                        ))}
                    </Select>
                </Field>
                <Field label={t('City')}>
                    <Select name="city_id" value={cityId} onChange={(event) => setCityId(event.target.value)}>
                        <option value="">{t('All cities')}</option>
                        {cities.map((city) => (
                            <option key={city.id} value={city.id}>
                                {localized(city)}
                            </option>
                        ))}
                    </Select>
                </Field>
                <Field label={t('Municipality')}>
                    <Select name="municipality_id" key={cityId} defaultValue={filters.municipality_id ?? ''}>
                        <option value="">{t('All municipalities')}</option>
                        {municipalities.map((municipality) => (
                            <option key={municipality.id} value={municipality.id}>
                                {localized(municipality)}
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
                    t('Doctor'),
                    t('Specialty'),
                    t('City — municipality'),
                    t("Doctor's traits"),
                    t('Last visit'),
                    t('Status'),
                    t('Actions'),
                ]}
                isEmpty={doctors.data.length === 0}
                emptyText={t('No doctors found.')}
            >
                {doctors.data.map((doctor) => (
                    <Row key={doctor.id}>
                        <Cell>
                            <Link
                                href={`/doctors/${doctor.id}`}
                                className="flex items-center gap-gutter-sm hover:text-accent-sky"
                            >
                                <Avatar person={doctor} />
                                <div className="flex flex-col">
                                    <span className="text-title-sm">{fullName(doctor)}</span>
                                    <span className="text-body-sm text-velvet-text-muted">{doctor.email}</span>
                                </div>
                            </Link>
                        </Cell>
                        <Cell>{doctor.specialty && <Badge tone="info">{localized(doctor.specialty)}</Badge>}</Cell>
                        <Cell>
                            {doctor.municipality?.city && `${localized(doctor.municipality.city)} — `}
                            {doctor.municipality && localized(doctor.municipality)}
                        </Cell>
                        <Cell>
                            <div className="flex flex-wrap gap-gutter-xs">
                                {doctor.traits.slice(0, 3).map((trait) => (
                                    <Chip key={trait}>{trait}</Chip>
                                ))}
                            </div>
                        </Cell>
                        <Cell className="font-mono tabular-nums">
                            {formatDate(doctor.visits_max_visit_date, locale)}
                        </Cell>
                        <Cell>
                            <StatusBadge status={doctor.status} />
                        </Cell>
                        <Cell>
                            <div className="flex items-center gap-gutter-xs">
                                <IconButton
                                    icon="visibility"
                                    label={t('Details')}
                                    tone="violet"
                                    href={`/doctors/${doctor.id}`}
                                />
                                <IconButton icon="edit" label={t('Edit')} href={`/doctors/${doctor.id}/edit`} />
                                <DeleteButton
                                    href={`/doctors/${doctor.id}`}
                                    message={t('Deleting a doctor also deletes their visits and comments. Continue?')}
                                />
                            </div>
                        </Cell>
                    </Row>
                ))}
            </Table>
            <Pagination paginator={doctors} />
        </AppLayout>
    );
}
