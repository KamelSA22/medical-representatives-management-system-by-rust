import { Form, Link } from '@inertiajs/react';

import Button from '@/components/Button';
import Card from '@/components/Card';
import { BarChart, DonutChart, chartColors } from '@/components/Charts';
import { Field, Input } from '@/components/Form';
import PageHeader from '@/components/PageHeader';
import StatCard from '@/components/StatCard';
import AppLayout from '@/layouts/AppLayout';
import { useTranslation } from '@/lib/i18n';
import type { Specialty } from '@/types/models';

interface ReportsProps {
    filters: { date_from: string | null; date_to: string | null };
    report: {
        active_representatives: number;
        inactive_representatives: number;
        supervisors: number;
        specialties: Specialty[];
        visits: { scheduled: number; completed: number; not_done: number; cancelled: number };
    };
}

export default function ReportsIndex({ filters, report }: ReportsProps) {
    const { t, localized } = useTranslation();
    const totalVisits =
        report.visits.scheduled + report.visits.completed + report.visits.not_done + report.visits.cancelled;

    return (
        <AppLayout title={t('Reports')}>
            <PageHeader
                title={t('Reports & analytics')}
                description={t('Figures for the period you choose, or for all time.')}
            />

            <Card title={t('Period')} icon="date_range">
                <Form
                    action="/reports"
                    method="get"
                    className="grid grid-cols-1 items-end gap-gutter-md sm:grid-cols-4"
                >
                    <Field label={t('From')}>
                        <Input type="date" name="date_from" defaultValue={filters.date_from ?? ''} />
                    </Field>
                    <Field label={t('To')}>
                        <Input type="date" name="date_to" defaultValue={filters.date_to ?? ''} />
                    </Field>
                    <Button type="submit" icon="filter_alt">
                        {t('Filter')}
                    </Button>
                    <Link
                        href="/reports"
                        className="inline-flex min-h-10 items-center justify-center rounded-md bg-velvet-border px-gutter-md text-label-md hover:bg-velvet-border-hover"
                    >
                        {t('Reset')}
                    </Link>
                </Form>
            </Card>

            <section className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    icon="badge"
                    label={t('Active representatives')}
                    value={report.active_representatives}
                    accent="emerald"
                />
                <StatCard
                    icon="person_off"
                    label={t('Inactive representatives')}
                    value={report.inactive_representatives}
                    accent="rose"
                />
                <StatCard
                    icon="supervisor_account"
                    label={t('Supervisors')}
                    value={report.supervisors}
                    accent="violet"
                />
                <StatCard icon="event_available" label={t('Visits')} value={totalVisits} accent="sky" />
            </section>

            <section className="grid grid-cols-1 gap-gutter-md xl:grid-cols-2">
                <Card title={t('Visits by status')} icon="donut_large">
                    <DonutChart
                        segments={[
                            { label: t('Completed'), value: report.visits.completed, color: chartColors.emerald },
                            { label: t('Scheduled'), value: report.visits.scheduled, color: chartColors.sky },
                            { label: t('Not done'), value: report.visits.not_done, color: chartColors.indigo },
                            { label: t('Cancelled'), value: report.visits.cancelled, color: chartColors.rose },
                        ]}
                    />
                </Card>
                <Card title={t('Medical representatives')} icon="pie_chart">
                    <DonutChart
                        segments={[
                            { label: t('Active'), value: report.active_representatives, color: chartColors.emerald },
                            { label: t('Inactive'), value: report.inactive_representatives, color: chartColors.rose },
                        ]}
                    />
                </Card>
            </section>

            <Card title={t('Doctors by specialty')} icon="bar_chart">
                <BarChart
                    data={report.specialties.map((specialty) => ({
                        label: localized(specialty),
                        value: specialty.doctors_count ?? 0,
                    }))}
                    color="bg-accent-violet"
                />
            </Card>
        </AppLayout>
    );
}
