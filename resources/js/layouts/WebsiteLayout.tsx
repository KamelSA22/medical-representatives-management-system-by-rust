import { Head, Link, router, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import Icon from '@/components/Icon';
import Logo from '@/components/Logo';
import { FlashMessages } from '@/layouts/AppLayout';
import { useDocumentDirection, useTranslation } from '@/lib/i18n';

export default function WebsiteLayout({ title, children }: { title: string; children: ReactNode }) {
    const { settings, auth, locale } = usePage().props;
    const { t } = useTranslation();

    useDocumentDirection();

    const links = [
        { href: '/', label: 'Home' },
        { href: '/about', label: 'About' },
        { href: '/contact', label: 'Contact us' },
    ];

    return (
        <>
            <Head title={`${title} — ${settings.platform_name}`} />
            <header className="sticky top-0 z-40 border-b border-velvet-border bg-gradient-to-b from-velvet-bg to-velvet-surface shadow-[0_4px_12px_rgba(0,0,0,0.25)]">
                <div className="mx-auto flex min-h-16 max-w-[1200px] items-center justify-between gap-gutter-md px-gutter-lg">
                    <Link href="/" className="flex items-center gap-gutter-sm">
                        <Logo logo={settings.logo} className="h-9 w-9" />
                        <span className="font-display text-title-lg leading-none">{settings.platform_name}</span>
                    </Link>
                    <nav className="hidden items-center gap-gutter-xl md:flex">
                        {links.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="text-label-lg text-velvet-text-muted transition-colors hover:text-accent-sky"
                            >
                                {t(link.label)}
                            </Link>
                        ))}
                    </nav>
                    <div className="flex items-center gap-gutter-sm">
                        <button
                            type="button"
                            onClick={() =>
                                router.put(
                                    '/locale',
                                    { locale: locale === 'ar' ? 'en' : 'ar' },
                                    { preserveScroll: true },
                                )
                            }
                            className="inline-flex min-h-11 cursor-pointer items-center gap-gutter-xs rounded-md border border-velvet-border px-gutter-md text-label-md text-velvet-text-muted hover:text-accent-sky"
                        >
                            <Icon name="translate" />
                            {locale === 'ar' ? 'EN' : 'ع'}
                        </button>
                        <Link
                            href={auth.user ? '/dashboard' : '/login'}
                            className="inline-flex min-h-11 items-center gap-gutter-sm rounded-md bg-accent-sky px-gutter-lg text-label-lg font-semibold text-velvet-bg hover:bg-accent-sky-hover"
                        >
                            <Icon name={auth.user ? 'dashboard' : 'login'} />
                            {t(auth.user ? 'Dashboard' : 'Sign in')}
                        </Link>
                    </div>
                </div>
            </header>

            <main className="flex-1">{children}</main>

            <footer className="border-t border-velvet-border bg-velvet-input py-gutter-lg">
                <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-gutter-sm px-gutter-lg sm:flex-row">
                    <span className="font-display text-title-md">{settings.platform_name}</span>
                    <span className="text-body-sm text-velvet-text-muted">
                        © {new Date().getFullYear()} · {t('Medical representatives management system')}
                    </span>
                </div>
            </footer>
            <FlashMessages />
        </>
    );
}

/** A centered section of the public website. */
export function Section({ id, children, className = '' }: { id?: string; children: ReactNode; className?: string }) {
    return (
        <section id={id} className={`border-b border-velvet-border py-section ${className}`}>
            <div className="mx-auto flex max-w-[1200px] flex-col gap-gutter-xl px-gutter-lg">{children}</div>
        </section>
    );
}
