import { Form, Link } from '@inertiajs/react';

import Button, { ButtonLink } from '@/components/Button';
import Card from '@/components/Card';
import EmptyState from '@/components/EmptyState';
import { Field, Input } from '@/components/Form';
import Icon from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { formatDate, fullName } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import type { Doctor } from '@/types/models';

interface CriticalSituationsProps {
    filters: { days: number };
    overdue: Doctor[];
    never_visited: Doctor[];
}

export default function CriticalSituationsIndex({ filters, overdue, never_visited }: CriticalSituationsProps) {
    const { t } = useTranslation();

    return (
        <AppLayout title={t('Critical situations')}>
            <PageHeader title={t('Critical situations')} description={t('Doctors who need a visit soon.')} />

            <Card title={t('Period')} icon="timer">
                <Form action="/critical-situations" method="get" className="flex flex-wrap items-end gap-gutter-md">
                    <Field label={t('Not visited for (days)')}>
                        <Input
                            type="number"
                            name="days"
                            min={1}
                            max={365}
                            defaultValue={filters.days}
                            className="w-40"
                        />
                    </Field>
                    <Button type="submit" icon="filter_alt">
                        {t('Apply')}
                    </Button>
                </Form>
            </Card>

            <section className="grid grid-cols-1 gap-gutter-md xl:grid-cols-2">
                <Card title={t('Not visited in :days days', { days: filters.days })} icon="warning">
                    {overdue.length === 0 ? (
                        <EmptyState icon="verified" text={t('No overdue doctors.')} />
                    ) : (
                        <div className="flex flex-col gap-gutter-sm">
                            {overdue.map((doctor) => (
                                <DoctorCard key={doctor.id} doctor={doctor} tone="border-s-accent-rose" />
                            ))}
                        </div>
                    )}
                </Card>
                <Card title={t('Never visited')} icon="person_search">
                    {never_visited.length === 0 ? (
                        <EmptyState icon="verified" text={t('Every doctor has been visited.')} />
                    ) : (
                        <div className="flex flex-col gap-gutter-sm">
                            {never_visited.map((doctor) => (
                                <DoctorCard key={doctor.id} doctor={doctor} tone="border-s-accent-indigo" />
                            ))}
                        </div>
                    )}
                </Card>
            </section>
        </AppLayout>
    );
}

function DoctorCard({ doctor, tone }: { doctor: Doctor; tone: string }) {
    const { t, locale, localized } = useTranslation();
    const lastVisit = doctor.visits_max_visit_date;
    const daysAgo = lastVisit ? Math.floor((Date.now() - new Date(lastVisit).getTime()) / 86_400_000) : null;

    return (
        <article
            className={`flex flex-col gap-gutter-sm rounded-md border border-velvet-border border-s-4 bg-velvet-input p-gutter-md sm:flex-row sm:items-center sm:justify-between ${tone}`}
        >
            <div className="flex flex-col gap-gutter-xs">
                <Link href={`/doctors/${doctor.id}`} className="text-title-sm hover:text-accent-sky">
                    {fullName(doctor)}
                </Link>
                <span className="inline-flex flex-wrap items-center gap-gutter-sm text-body-sm text-velvet-text-muted">
                    {doctor.specialty && <span>{localized(doctor.specialty)}</span>}
                    {doctor.municipality && (
                        <span className="inline-flex items-center gap-gutter-xs">
                            <Icon name="location_on" className="text-[14px]" />
                            {doctor.municipality.city && `${localized(doctor.municipality.city)} — `}
                            {localized(doctor.municipality)}
                        </span>
                    )}
                </span>
                {lastVisit && (
                    <span className="text-body-sm text-accent-rose">
                        {t('Last visit')}: {formatDate(lastVisit, locale)} ·{' '}
                        {t(':days days ago', { days: daysAgo ?? 0 })}
                    </span>
                )}
            </div>
            <ButtonLink href="/visits/create" variant="secondary" icon="event_available" className="shrink-0">
                {t('Schedule a visit')}
            </ButtonLink>
        </article>
    );
}
