import { Head, Link, router, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import Badge from '@/components/Badge';
import Icon from '@/components/Icon';
import Logo from '@/components/Logo';
import { FlashMessages } from '@/layouts/AppLayout';
import { useDocumentDirection, useTranslation } from '@/lib/i18n';

interface AuthLayoutProps {
    title: string;
    description: string;
    children: ReactNode;
}

export default function AuthLayout({ title, description, children }: AuthLayoutProps) {
    const { settings, status, locale } = usePage().props;
    const { t, isRtl } = useTranslation();

    useDocumentDirection();

    return (
        <>
            <Head title={`${title} — ${settings.platform_name}`} />
            <main className="flex min-h-screen flex-col justify-between bg-velvet-bg p-gutter-lg">
                <header className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-gutter-md">
                    <Link href="/" className="flex items-center gap-gutter-sm">
                        <Logo logo={settings.logo} className="h-10 w-10" />
                        <div className="flex flex-col">
                            <span className="font-display text-title-lg leading-tight">{settings.platform_name}</span>
                            <span className="text-label-sm text-velvet-text-muted">
                                {t('Medical representatives management portal')}
                            </span>
                        </div>
                    </Link>
                    <div className="flex items-center gap-gutter-sm">
                        <button
                            type="button"
                            onClick={() => router.put('/locale', { locale: locale === 'ar' ? 'en' : 'ar' })}
                            className="inline-flex cursor-pointer items-center gap-gutter-xs rounded-md border border-velvet-border bg-velvet-surface px-gutter-md py-gutter-sm text-label-md hover:border-accent-sky hover:text-accent-sky"
                        >
                            <Icon name="translate" />
                            {locale === 'ar' ? 'English' : 'العربية'}
                        </button>
                        <Link
                            href="/"
                            className="hidden items-center gap-gutter-xs rounded-md border border-velvet-border bg-velvet-surface px-gutter-md py-gutter-sm text-label-md hover:border-accent-sky hover:text-accent-sky sm:inline-flex"
                        >
                            <Icon name={isRtl ? 'arrow_forward' : 'arrow_back'} />
                            {t('Back to the website')}
                        </Link>
                    </div>
                </header>

                <section className="mx-auto my-gutter-xl w-full max-w-[460px]">
                    <div className="flex flex-col gap-gutter-lg rounded-2xl border border-velvet-border bg-velvet-surface p-gutter-xl shadow-[0_12px_32px_rgba(0,0,0,0.35)]">
                        <div className="flex items-center justify-between gap-gutter-sm border-b border-velvet-border pb-gutter-md">
                            <div className="flex flex-col gap-gutter-xs">
                                <h1 className="font-display text-headline-md">{title}</h1>
                                <p className="text-body-sm text-velvet-text-muted">{description}</p>
                            </div>
                            <Badge tone="info">{t('Secure portal')}</Badge>
                        </div>
                        {status && (
                            <div className="rounded-md border border-accent-emerald/40 bg-success-container/40 p-gutter-md text-body-sm text-on-success-container">
                                {t(status)}
                            </div>
                        )}
                        {children}
                    </div>
                </section>

                <footer className="mx-auto flex w-full max-w-[1200px] flex-col items-center justify-between gap-gutter-sm border-t border-velvet-border pt-gutter-md text-body-sm text-velvet-text-muted sm:flex-row">
                    <span>
                        © {new Date().getFullYear()} {settings.platform_name}
                    </span>
                    <span className="font-mono">Velvet Tier</span>
                </footer>
            </main>
            <FlashMessages />
        </>
    );
}

/** A text input with an icon at its start, as on the sign-in card. */
export function IconInput({ icon, ...props }: { icon: string } & React.ComponentProps<'input'>) {
    return (
        <div className="relative flex items-center">
            <span className="pointer-events-none absolute start-3 text-velvet-placeholder">
                <Icon name={icon} className="text-[20px]" />
            </span>
            <input
                className="min-h-11 w-full rounded-md border border-velvet-border bg-velvet-input py-gutter-sm ps-10 pe-gutter-md text-body-md text-velvet-text placeholder:text-velvet-placeholder focus:border-accent-sky focus:bg-velvet-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-sky aria-invalid:border-accent-rose"
                {...props}
            />
        </div>
    );
}
