import Icon from '@/components/Icon';
import WebsiteLayout, { Section } from '@/layouts/WebsiteLayout';
import { useTranslation } from '@/lib/i18n';

const roles = [
    {
        icon: 'admin_panel_settings',
        title: 'Admins',
        text: 'Manage supervisors, representatives, regions, and reports across the whole company.',
    },
    {
        icon: 'supervisor_account',
        title: 'Supervisors',
        text: "Plan their team's visits, manage drug samples, and answer support tickets.",
    },
    {
        icon: 'badge',
        title: 'Medical representatives',
        text: 'Visit doctors, deliver samples, and report every visit from the mobile app.',
    },
];

export default function About() {
    const { t } = useTranslation();

    return (
        <WebsiteLayout title={t('About')}>
            <Section>
                <div className="flex max-w-3xl flex-col gap-gutter-md">
                    <span className="text-label-md text-accent-sky">{t('About the platform')}</span>
                    <h1 className="font-display text-headline-md md:text-headline-lg">
                        {t('Built for the daily work of medical representatives')}
                    </h1>
                    <p className="text-body-lg text-velvet-text-muted">
                        {t(
                            'The platform gives every role what it needs: a full picture for management, a working view for supervisors, and a simple mobile app for representatives in the field.',
                        )}
                    </p>
                </div>
                <div className="grid gap-gutter-md md:grid-cols-3">
                    {roles.map((role) => (
                        <article
                            key={role.title}
                            className="flex flex-col gap-gutter-sm rounded-lg border border-velvet-border bg-velvet-surface p-gutter-lg"
                        >
                            <span className="flex h-11 w-11 items-center justify-center rounded-md bg-velvet-active text-accent-sky">
                                <Icon name={role.icon} className="text-[22px]" />
                            </span>
                            <h2 className="font-display text-title-lg">{t(role.title)}</h2>
                            <p className="text-body-md text-velvet-text-muted">{t(role.text)}</p>
                        </article>
                    ))}
                </div>
            </Section>
        </WebsiteLayout>
    );
}
