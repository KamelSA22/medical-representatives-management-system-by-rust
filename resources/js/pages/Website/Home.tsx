import { Link } from '@inertiajs/react';

import Badge from '@/components/Badge';
import Icon from '@/components/Icon';
import WebsiteLayout, { Section } from '@/layouts/WebsiteLayout';
import { useTranslation } from '@/lib/i18n';

const workflow = [
    {
        icon: 'hub',
        title: 'Organize the team',
        text: 'Assign each medical representative to one supervisor and to their working areas.',
    },
    {
        icon: 'location_on',
        title: 'Document doctors',
        text: "Record each doctor's specialty, traits, and clinic location on the map.",
    },
    {
        icon: 'calendar_month',
        title: 'Schedule visits',
        text: 'Choose the doctor, the representative, the expected time, and the samples to deliver.',
    },
    {
        icon: 'smartphone',
        title: 'Work in the field',
        text: 'Representatives report each visit and the samples they delivered from the mobile app.',
    },
    {
        icon: 'monitoring',
        title: 'Follow up',
        text: 'Spot doctors who have not been visited and answer support tickets in real time.',
    },
];

const highlights = [
    {
        icon: 'event_available',
        title: 'Visit tracking',
        text: 'Every visit with its status, notes, and delivered samples.',
        color: 'text-accent-sky',
    },
    {
        icon: 'map',
        title: 'Clinic map',
        text: "Doctors' clinics pinned on the map for planning.",
        color: 'text-accent-emerald',
    },
    {
        icon: 'bolt',
        title: 'Real-time updates',
        text: 'Messages and tickets arrive the moment they are sent.',
        color: 'text-accent-violet',
    },
];

export default function Home() {
    const { t } = useTranslation();

    return (
        <WebsiteLayout title={t('Home')}>
            <Section>
                <div className="grid items-center gap-gutter-xl lg:grid-cols-12">
                    <div className="flex flex-col gap-gutter-lg lg:col-span-7">
                        <span className="inline-flex items-center gap-gutter-sm self-start rounded-full border border-velvet-border bg-velvet-surface px-gutter-md py-gutter-xs text-label-md text-accent-sky">
                            <span className="h-2 w-2 rounded-full bg-accent-emerald" />
                            {t('A complete platform for pharmaceutical companies')}
                        </span>
                        <h1 className="font-display text-[32px] leading-[40px] font-bold text-balance md:text-[48px] md:leading-[56px]">
                            {t('Manage medical representatives with clinical precision')}
                        </h1>
                        <p className="max-w-prose text-body-lg text-velvet-text-muted">
                            {t(
                                'One platform connecting management, supervisors, and field representatives: daily visits, drug samples, doctors on the map, and support tickets.',
                            )}
                        </p>
                        <div className="flex flex-wrap gap-gutter-sm">
                            <Link
                                href="/login"
                                className="inline-flex min-h-11 items-center gap-gutter-sm rounded-md bg-accent-sky px-gutter-xl text-label-lg font-semibold text-velvet-bg hover:bg-accent-sky-hover"
                            >
                                <Icon name="dashboard" className="text-[20px]" />
                                {t('Go to the dashboard')}
                            </Link>
                            <Link
                                href="/contact"
                                className="inline-flex min-h-11 items-center gap-gutter-sm rounded-md border border-velvet-border bg-velvet-border px-gutter-lg text-label-lg text-accent-sky hover:bg-velvet-border-hover"
                            >
                                <Icon name="mail" className="text-[20px]" />
                                {t('Contact us')}
                            </Link>
                        </div>
                    </div>
                    <div className="grid gap-gutter-md lg:col-span-5">
                        {highlights.map((highlight) => (
                            <div
                                key={highlight.title}
                                className="flex items-start gap-gutter-md rounded-lg border border-velvet-border bg-velvet-surface p-gutter-lg shadow-[0_4px_12px_rgba(0,0,0,0.3)]"
                            >
                                <span
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-velvet-active ${highlight.color}`}
                                >
                                    <Icon name={highlight.icon} className="text-[22px]" />
                                </span>
                                <div className="flex flex-col gap-gutter-xs">
                                    <span className="text-title-md">{t(highlight.title)}</span>
                                    <span className="text-body-sm text-velvet-text-muted">{t(highlight.text)}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </Section>

            <Section id="workflow" className="bg-velvet-input/40">
                <div className="flex flex-col gap-gutter-xs">
                    <span className="text-label-md text-accent-sky">{t('From planning to the field')}</span>
                    <h2 className="font-display text-headline-md md:text-headline-lg">
                        {t('The full workflow in five steps')}
                    </h2>
                </div>
                <div className="grid gap-gutter-md sm:grid-cols-2 lg:grid-cols-5">
                    {workflow.map((step, index) => (
                        <article
                            key={step.title}
                            className="flex flex-col gap-gutter-sm rounded-lg border border-velvet-border bg-velvet-surface p-gutter-lg transition-colors hover:bg-velvet-surface-hover"
                        >
                            <div className="flex items-center justify-between">
                                <span className="flex h-10 w-10 items-center justify-center rounded-md bg-velvet-active text-accent-sky">
                                    <Icon name={step.icon} className="text-[20px]" />
                                </span>
                                <span className="font-mono text-body-sm text-velvet-text-muted">0{index + 1}</span>
                            </div>
                            <h3 className="font-display text-title-lg">{t(step.title)}</h3>
                            <p className="text-body-sm text-velvet-text-muted">{t(step.text)}</p>
                        </article>
                    ))}
                </div>
            </Section>

            <Section>
                <div className="grid gap-gutter-md md:grid-cols-2">
                    <DashboardCard
                        badge={<Badge tone="info">{t('Admins')}</Badge>}
                        title={t('Admin dashboard')}
                        text={t(
                            'Totals of representatives and supervisors, monthly visits, success rates, and reports.',
                        )}
                    />
                    <DashboardCard
                        badge={<Badge tone="success">{t('Supervisors')}</Badge>}
                        title={t('Supervisor dashboard')}
                        text={t(
                            'Your representatives, the clinic map, critical situations, drug samples, and support tickets.',
                        )}
                    />
                </div>
            </Section>
        </WebsiteLayout>
    );
}

function DashboardCard({ badge, title, text }: { badge: React.ReactNode; title: string; text: string }) {
    const { t, isRtl } = useTranslation();

    return (
        <article className="flex flex-col justify-between gap-gutter-lg rounded-lg border border-velvet-border bg-velvet-surface p-gutter-xl shadow-[0_4px_12px_rgba(0,0,0,0.3)]">
            <div className="flex flex-col gap-gutter-sm">
                <span className="self-start">{badge}</span>
                <h2 className="font-display text-headline-md">{title}</h2>
                <p className="text-body-md text-velvet-text-muted">{text}</p>
            </div>
            <Link
                href="/login"
                className="inline-flex min-h-11 items-center justify-center gap-gutter-sm self-start rounded-md bg-accent-sky px-gutter-lg text-label-lg font-semibold text-velvet-bg hover:bg-accent-sky-hover"
            >
                {t('Sign in')}
                <Icon name={isRtl ? 'arrow_back' : 'arrow_forward'} />
            </Link>
        </article>
    );
}
