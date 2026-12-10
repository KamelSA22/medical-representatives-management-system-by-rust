import { Link } from '@inertiajs/react';

import { TicketStatusBadge } from '@/components/Badge';
import { ButtonLink } from '@/components/Button';
import Card from '@/components/Card';
import EmptyState from '@/components/EmptyState';
import Icon from '@/components/Icon';
import MapView from '@/components/MapView';
import PageHeader from '@/components/PageHeader';
import StatCard from '@/components/StatCard';
import AppLayout from '@/layouts/AppLayout';
import { formatDate, formatNumber, fullName } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import type { Doctor, Ticket } from '@/types/models';

interface SupervisorDashboardProps {
    representatives: number;
    visits: number;
    doctors: number;
    samples: number;
    clinics: Doctor[];
    overdue_doctors: Doctor[];
    open_tickets: Ticket[];
}

export default function SupervisorDashboard(props: SupervisorDashboardProps) {
    const { t, locale, localized } = useTranslation();
    const markers = props.clinics.map((doctor) => ({
        lat: Number(doctor.clinic_latitude),
        lng: Number(doctor.clinic_longitude),
        title: fullName(doctor),
        subtitle: doctor.specialty ? localized(doctor.specialty) : t('No specialty'),
    }));

    return (
        <AppLayout title={t('Dashboard')}>
            <PageHeader
                title={t('Team follow-up')}
                description={t('Your representatives, their visits, and the doctors who need attention.')}
                actions={
                    <ButtonLink href="/visits/create" icon="add_circle">
                        {t('Schedule a visit')}
                    </ButtonLink>
                }
            />

            <section className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    icon="badge"
                    label={t('My representatives')}
                    value={formatNumber(props.representatives, locale)}
                    href="/medical-representatives"
                />
                <StatCard
                    icon="pill"
                    label={t('Drug samples')}
                    value={formatNumber(props.samples, locale)}
                    accent="violet"
                    href="/samples"
                />
                <StatCard
                    icon="event_available"
                    label={t('Visits')}
                    value={formatNumber(props.visits, locale)}
                    accent="emerald"
                    href="/visits"
                />
                <StatCard
                    icon="stethoscope"
                    label={t('Doctors')}
                    value={formatNumber(props.doctors, locale)}
                    accent="indigo"
                    href="/doctors"
                />
            </section>

            <section className="grid grid-cols-1 gap-gutter-md xl:grid-cols-12">
                <Card title={t('Doctors clinics map')} icon="map" className="xl:col-span-7">
                    <MapView markers={markers} className="h-96" />
                </Card>
                <Card
                    title={t('Critical situations')}
                    icon="warning"
                    className="xl:col-span-5"
                    actions={
                        <Link href="/critical-situations" className="text-label-md text-accent-sky hover:underline">
                            {t('View all')}
                        </Link>
                    }
                >
                    {props.overdue_doctors.length === 0 ? (
                        <EmptyState icon="verified" text={t('No overdue doctors.')} />
                    ) : (
                        <ul className="flex flex-col gap-gutter-sm">
                            {props.overdue_doctors.map((doctor) => (
                                <li
                                    key={doctor.id}
                                    className="flex items-center justify-between gap-gutter-sm rounded-md border border-velvet-border border-s-4 border-s-accent-rose bg-velvet-input p-gutter-md"
                                >
                                    <div className="flex flex-col">
                                        <Link
                                            href={`/doctors/${doctor.id}`}
                                            className="text-title-sm hover:text-accent-sky"
                                        >
                                            {fullName(doctor)}
                                        </Link>
                                        <span className="text-body-sm text-velvet-text-muted">
                                            {doctor.specialty && localized(doctor.specialty)}
                                        </span>
                                    </div>
                                    <span className="text-body-sm text-velvet-text-muted">
                                        {t('Last visit')}: {formatDate(doctor.visits_max_visit_date, locale)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </section>

            <Card
                title={t('Support tickets')}
                icon="support_agent"
                actions={
                    <Link href="/tickets" className="text-label-md text-accent-sky hover:underline">
                        {t('View all')}
                    </Link>
                }
            >
                {props.open_tickets.length === 0 ? (
                    <EmptyState icon="task_alt" text={t('No open tickets.')} />
                ) : (
                    <ul className="divide-y divide-velvet-border">
                        {props.open_tickets.map((ticket) => (
                            <li key={ticket.id}>
                                <Link
                                    href={`/tickets/${ticket.id}`}
                                    className="flex items-center justify-between gap-gutter-md py-gutter-sm hover:text-accent-sky"
                                >
                                    <span className="flex items-center gap-gutter-sm">
                                        <Icon name="confirmation_number" className="text-[18px] text-accent-sky" />
                                        <span className="text-title-sm">{ticket.title}</span>
                                        <span className="text-body-sm text-velvet-text-muted">
                                            {ticket.representative && fullName(ticket.representative)}
                                        </span>
                                    </span>
                                    <TicketStatusBadge status={ticket.status} />
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </Card>
        </AppLayout>
    );
}
