import { VisitStatusBadge, StatusBadge } from '@/components/Badge';
import { ButtonLink } from '@/components/Button';
import Card from '@/components/Card';
import { DonutChart, LineChart, chartColors } from '@/components/Charts';
import EmptyState from '@/components/EmptyState';
import Avatar from '@/components/Avatar';
import Icon from '@/components/Icon';
import Info from '@/components/Info';
import PageHeader from '@/components/PageHeader';
import StatCard from '@/components/StatCard';
import AppLayout from '@/layouts/AppLayout';
import { formatDate, formatTime, fullName } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { genderLabels } from '@/lib/labels';
import type { User, Visit } from '@/types/models';

interface RepresentativeStats {
    completed_visits: number;
    incomplete_visits: number;
    success_rate: number;
    visited_doctors: number;
    monthly_visits: [number, number, number];
}

interface ShowProps {
    representative: User;
    todays_visits: Visit[];
    stats: RepresentativeStats;
}

export default function ShowMedicalRepresentative({ representative, todays_visits, stats }: ShowProps) {
    const { t, locale, localized } = useTranslation();
    const profile = representative.representative_profile;
    const completedToday = todays_visits.filter((visit) => visit.status === 'completed').length;

    return (
        <AppLayout title={fullName(representative)}>
            <PageHeader
                title={fullName(representative)}
                description={t('Profile, today’s schedule, and performance.')}
                actions={
                    <>
                        <ButtonLink
                            href={`/visits?representative_id=${representative.id}`}
                            variant="secondary"
                            icon="event_available"
                        >
                            {t('All visits')}
                        </ButtonLink>
                        <ButtonLink href={`/medical-representatives/${representative.id}/edit`} icon="edit">
                            {t('Edit')}
                        </ButtonLink>
                    </>
                }
            />

            <section className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    icon="task_alt"
                    label={t('Completed visits')}
                    value={stats.completed_visits}
                    accent="emerald"
                />
                <StatCard
                    icon="pending_actions"
                    label={t('Incomplete visits')}
                    value={stats.incomplete_visits}
                    accent="indigo"
                />
                <StatCard icon="percent" label={t('Success rate')} value={`${stats.success_rate}%`} accent="sky" />
                <StatCard
                    icon="stethoscope"
                    label={t('Doctors visited')}
                    value={stats.visited_doctors}
                    accent="violet"
                />
            </section>

            <section className="grid grid-cols-1 gap-gutter-md xl:grid-cols-3">
                <Card title={t('Personal information')} icon="person">
                    <div className="flex items-center gap-gutter-md">
                        <Avatar person={representative} size="lg" />
                        <div className="flex flex-col gap-gutter-xs">
                            <span className="text-title-md">{fullName(representative)}</span>
                            <StatusBadge status={representative.status} />
                        </div>
                    </div>
                    <dl className="grid grid-cols-2 gap-gutter-md text-body-md">
                        <Info label={t('Email')} value={representative.email} />
                        <Info label={t('Mobile phone')} value={representative.mobile_phone} />
                        <Info label={t('Gender')} value={t(genderLabels[representative.gender])} />
                        <Info label={t('Joined on')} value={formatDate(profile?.joined_on, locale)} />
                        <Info
                            label={t('Supervisor')}
                            value={profile?.supervisor ? fullName(profile.supervisor) : null}
                        />
                        <Info label={t('Qualification')} value={profile?.qualification} />
                        <Info label={t('Address')} value={representative.address} />
                    </dl>
                    {profile?.work_experience && (
                        <p className="text-body-sm text-velvet-text-muted">{profile.work_experience}</p>
                    )}
                </Card>

                <Card title={t('Success rate')} icon="donut_large">
                    <DonutChart
                        centerLabel={`${stats.success_rate}%`}
                        segments={[
                            { label: t('Completed visits'), value: stats.completed_visits, color: chartColors.emerald },
                            {
                                label: t('Incomplete visits'),
                                value: stats.incomplete_visits,
                                color: chartColors.indigo,
                            },
                        ]}
                    />
                </Card>

                <Card title={t('Visits trend')} icon="show_chart">
                    <LineChart
                        data={[
                            { label: t('Two months ago'), value: stats.monthly_visits[2] },
                            { label: t('Last month'), value: stats.monthly_visits[1] },
                            { label: t('This month'), value: stats.monthly_visits[0] },
                        ]}
                    />
                </Card>
            </section>

            <section className="grid grid-cols-1 gap-gutter-md xl:grid-cols-3">
                <Card
                    title={t('Today’s visits')}
                    icon="today"
                    className="xl:col-span-2"
                    actions={
                        <span className="text-label-md text-velvet-text-muted tabular-nums">
                            {completedToday} / {todays_visits.length}
                        </span>
                    }
                >
                    {todays_visits.length === 0 ? (
                        <EmptyState icon="event_busy" text={t('No visits scheduled for today.')} />
                    ) : (
                        <ol className="relative flex flex-col gap-gutter-md border-s border-velvet-border ps-gutter-lg">
                            {todays_visits.map((visit) => (
                                <li key={visit.id} className="relative flex flex-col gap-gutter-xs">
                                    <span className="absolute -start-[31px] top-1 h-3 w-3 rounded-full border-2 border-velvet-bg bg-accent-sky" />
                                    <div className="flex flex-wrap items-center gap-gutter-sm">
                                        <span className="font-mono text-title-sm text-accent-sky tabular-nums">
                                            {formatTime(visit.expected_time)}
                                        </span>
                                        <span className="text-title-sm">{visit.doctor && fullName(visit.doctor)}</span>
                                        <VisitStatusBadge status={visit.status} />
                                    </div>
                                    {visit.samples && visit.samples.length > 0 && (
                                        <div className="flex flex-wrap gap-gutter-xs">
                                            {visit.samples.map((sample) => (
                                                <span
                                                    key={sample.id}
                                                    className="inline-flex items-center gap-gutter-xs rounded-sm border border-velvet-border bg-velvet-input px-gutter-sm py-gutter-xs text-label-sm text-velvet-text-muted"
                                                >
                                                    <Icon
                                                        name={sample.join.delivered ? 'check_circle' : 'pill'}
                                                        className="text-[14px]"
                                                    />
                                                    {localized(sample)}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </li>
                            ))}
                        </ol>
                    )}
                </Card>

                <Card title={t('Working areas')} icon="location_on">
                    {representative.working_areas && representative.working_areas.length > 0 ? (
                        <ul className="flex flex-col gap-gutter-xs">
                            {representative.working_areas.map((area) => (
                                <li key={area.id} className="flex items-center gap-gutter-sm text-body-md">
                                    <Icon name="pin_drop" className="text-[16px] text-accent-sky" />
                                    {area.city && `${localized(area.city)} — `}
                                    {localized(area)}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <EmptyState icon="location_off" text={t('No areas assigned.')} />
                    )}
                </Card>
            </section>
        </AppLayout>
    );
}
