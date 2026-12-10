import { Link } from '@inertiajs/react';

import { VisitStatusBadge } from '@/components/Badge';
import { ButtonLink } from '@/components/Button';
import Card from '@/components/Card';
import { BarChart, LineChart } from '@/components/Charts';
import PageHeader from '@/components/PageHeader';
import StatCard from '@/components/StatCard';
import Table, { Cell, Row } from '@/components/Table';
import AppLayout from '@/layouts/AppLayout';
import { formatDate, formatNumber, fullName, monthNames } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import type { Visit } from '@/types/models';

interface AdminDashboardProps {
    representatives: number;
    supervisors: number;
    visits: number;
    doctors: number;
    monthly_visits: { totals: number[]; success_rates: number[] };
    recent_visits: Visit[];
}

export default function AdminDashboard({
    representatives,
    supervisors,
    visits,
    doctors,
    monthly_visits,
    recent_visits,
}: AdminDashboardProps) {
    const { t, locale } = useTranslation();
    const months = monthNames(locale);
    const currentMonth = new Date().getMonth();
    const lastSixMonths = months
        .map((label, month) => ({ label, value: monthly_visits.success_rates[month] }))
        .slice(Math.max(0, currentMonth - 5), currentMonth + 1);

    return (
        <AppLayout title={t('Dashboard')}>
            <PageHeader
                title={t('Dashboard — overview')}
                description={t('Live operating figures for :year', { year: new Date().getFullYear() })}
                actions={
                    <ButtonLink href="/visits/create" icon="add_circle">
                        {t('Schedule a visit')}
                    </ButtonLink>
                }
            />

            <section className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    icon="badge"
                    label={t('Medical representatives')}
                    value={formatNumber(representatives, locale)}
                    href="/medical-representatives"
                />
                <StatCard
                    icon="supervisor_account"
                    label={t('Supervisors')}
                    value={formatNumber(supervisors, locale)}
                    accent="violet"
                    href="/supervisors"
                />
                <StatCard
                    icon="event_available"
                    label={t('Visits')}
                    value={formatNumber(visits, locale)}
                    accent="emerald"
                    href="/visits"
                />
                <StatCard
                    icon="stethoscope"
                    label={t('Doctors')}
                    value={formatNumber(doctors, locale)}
                    accent="indigo"
                    href="/doctors"
                />
            </section>

            <section className="grid grid-cols-1 gap-gutter-md xl:grid-cols-12">
                <Card title={t('Monthly visits')} icon="show_chart" className="xl:col-span-7">
                    <LineChart data={months.map((label, month) => ({ label, value: monthly_visits.totals[month] }))} />
                </Card>
                <Card title={t('Visit success rate (last 6 months)')} icon="bar_chart" className="xl:col-span-5">
                    <BarChart data={lastSixMonths} suffix="%" color="bg-accent-emerald" />
                </Card>
            </section>

            <Card
                title={t('Latest visits')}
                icon="history"
                actions={
                    <Link href="/visits" className="text-label-md text-accent-sky hover:underline">
                        {t('View all')}
                    </Link>
                }
            >
                <Table
                    columns={[t('Doctor'), t('Medical representative'), t('Visit date'), t('Status')]}
                    isEmpty={recent_visits.length === 0}
                    emptyText={t('No visits yet.')}
                >
                    {recent_visits.map((visit) => (
                        <Row key={visit.id}>
                            <Cell>
                                <Link href={`/visits/${visit.id}`} className="text-title-sm hover:text-accent-sky">
                                    {visit.doctor && fullName(visit.doctor)}
                                </Link>
                            </Cell>
                            <Cell>{visit.representative && fullName(visit.representative)}</Cell>
                            <Cell className="tabular-nums">{formatDate(visit.visit_date, locale)}</Cell>
                            <Cell>
                                <VisitStatusBadge status={visit.status} />
                            </Cell>
                        </Row>
                    ))}
                </Table>
            </Card>
        </AppLayout>
    );
}
