import { Head, Link, router, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';

import Avatar from '@/components/Avatar';
import Icon from '@/components/Icon';
import LiveReload from '@/components/LiveReload';
import Logo from '@/components/Logo';
import { fullName } from '@/lib/format';
import { useDocumentDirection, useTranslation } from '@/lib/i18n';
import { roleLabels } from '@/lib/labels';
import { playMessageTone } from '@/lib/sound';
import type { NavItem } from '@/layouts/navigation';
import { navigation } from '@/layouts/navigation';
import type { User } from '@/types/models';

export default function AppLayout({ title, children }: { title: string; children: ReactNode }) {
    const { auth, settings } = usePage().props;
    const [menuOpen, setMenuOpen] = useState(false);
    const user = auth.user as User;

    useDocumentDirection();

    return (
        <>
            <Head title={`${title} — ${settings.platform_name}`} />
            <LiveReload
                channel={`users.${user.id}`}
                events={['MessageSent', 'TicketReplied', 'TicketOpened']}
                only={['unread']}
                onEvent={playMessageTone}
            />

            <div className="flex min-h-screen bg-velvet-bg">
                <Sidebar user={user} className="hidden lg:flex" />

                {menuOpen && (
                    <div className="fixed inset-0 z-40 flex lg:hidden">
                        <div className="absolute inset-0 bg-black/60" onClick={() => setMenuOpen(false)} />
                        <Sidebar user={user} className="relative flex" onNavigate={() => setMenuOpen(false)} />
                    </div>
                )}

                <div className="flex min-w-0 flex-1 flex-col">
                    <TopBar user={user} onOpenMenu={() => setMenuOpen(true)} />
                    <main className="flex w-full flex-1 flex-col gap-gutter-xl p-gutter-md md:p-gutter-lg">
                        {children}
                    </main>
                </div>
            </div>

            <FlashMessages />
        </>
    );
}

function Sidebar({ user, className, onNavigate }: { user: User; className: string; onNavigate?: () => void }) {
    const { settings, unread } = usePage().props;
    const { t } = useTranslation();

    return (
        <aside
            className={`w-[280px] shrink-0 flex-col justify-between border-e border-velvet-border bg-velvet-bg ${className}`}
        >
            <div className="flex flex-col overflow-y-auto">
                <div className="flex min-h-16 items-center justify-between gap-gutter-sm border-b border-velvet-border p-gutter-lg">
                    <Link href="/dashboard" className="flex items-center gap-gutter-sm">
                        <Logo logo={settings.logo} />
                        <div className="flex flex-col">
                            <span className="font-display text-title-md leading-tight">{settings.platform_name}</span>
                            <span className="text-label-sm text-velvet-text-muted">{t(roleLabels[user.role])}</span>
                        </div>
                    </Link>
                </div>

                <nav className="flex flex-col gap-gutter-lg p-gutter-md" aria-label={t('Main menu')}>
                    {navigation.map((section) => {
                        const items = section.items.filter((item) => item.roles.includes(user.role));

                        if (items.length === 0) {
                            return null;
                        }

                        return (
                            <div key={section.title} className="flex flex-col gap-gutter-xs">
                                <span className="px-gutter-sm text-label-sm tracking-wider text-accent-sky uppercase">
                                    {t(section.title)}
                                </span>
                                {items.map((item) => (
                                    <NavLink
                                        key={item.href}
                                        item={item}
                                        count={item.badge && unread ? unread[item.badge] : 0}
                                        onNavigate={onNavigate}
                                    />
                                ))}
                            </div>
                        );
                    })}
                </nav>
            </div>

            <div className="flex flex-col gap-gutter-xs border-t border-velvet-border p-gutter-md">
                <NavLink
                    item={{ label: 'My account', icon: 'manage_accounts', href: '/account', roles: [] }}
                    onNavigate={onNavigate}
                />
                <button
                    type="button"
                    onClick={() => router.post('/logout')}
                    className="flex cursor-pointer items-center gap-gutter-sm rounded-md px-gutter-md py-gutter-sm text-body-md text-accent-rose hover:bg-velvet-surface"
                >
                    <Icon name="logout" />
                    {t('Log out')}
                </button>
            </div>
        </aside>
    );
}

function NavLink({ item, count = 0, onNavigate }: { item: NavItem; count?: number; onNavigate?: () => void }) {
    const { url } = usePage();
    const { t } = useTranslation();
    const active = url === item.href || url.startsWith(`${item.href}/`) || url.startsWith(`${item.href}?`);

    return (
        <Link
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center justify-between gap-gutter-sm rounded-md px-gutter-md py-gutter-sm transition-colors ${
                active
                    ? 'border-s-4 border-accent-sky bg-velvet-active text-velvet-text'
                    : 'text-velvet-text-muted hover:bg-velvet-surface hover:text-velvet-text'
            }`}
        >
            <span className="flex items-center gap-gutter-sm">
                <Icon name={item.icon} className={`text-[18px] ${active ? 'text-accent-sky' : ''}`} />
                <span className="text-body-md">{t(item.label)}</span>
            </span>
            {count > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-sky px-gutter-xs text-label-sm text-velvet-bg tabular-nums">
                    {count}
                </span>
            )}
        </Link>
    );
}

function TopBar({ user, onOpenMenu }: { user: User; onOpenMenu: () => void }) {
    const { unread, locale } = usePage().props;
    const { t } = useTranslation();

    return (
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-gutter-md border-b border-velvet-border bg-gradient-to-b from-velvet-bg to-velvet-surface px-gutter-md py-gutter-sm shadow-[0_4px_12px_rgba(0,0,0,0.2)] md:px-gutter-lg">
            <button
                type="button"
                onClick={onOpenMenu}
                aria-label={t('Open menu')}
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-velvet-border bg-velvet-surface text-velvet-text-muted lg:hidden"
            >
                <Icon name="menu" className="text-[22px]" />
            </button>

            <div className="flex flex-1 items-center justify-end gap-gutter-sm">
                <button
                    type="button"
                    onClick={() =>
                        router.put('/locale', { locale: locale === 'ar' ? 'en' : 'ar' }, { preserveScroll: true })
                    }
                    className="inline-flex h-11 cursor-pointer items-center gap-gutter-xs rounded-md border border-velvet-border bg-velvet-surface px-gutter-md text-label-md text-velvet-text-muted hover:border-accent-sky hover:text-accent-sky"
                >
                    <Icon name="translate" />
                    {locale === 'ar' ? 'English' : 'العربية'}
                </button>

                <CounterLink
                    href="/conversations"
                    icon="chat_bubble"
                    label={t('Messages')}
                    count={unread?.messages ?? 0}
                />
                {user.role === 'supervisor' && (
                    <CounterLink
                        href="/tickets"
                        icon="support_agent"
                        label={t('Support tickets')}
                        count={unread?.ticket_messages ?? 0}
                    />
                )}

                <Link
                    href="/account"
                    className="flex items-center gap-gutter-sm border-s border-velvet-border ps-gutter-sm"
                >
                    <Avatar person={user} />
                    <div className="hidden flex-col md:flex">
                        <span className="text-title-sm leading-tight">{fullName(user)}</span>
                        <span className="text-label-sm text-velvet-text-muted">{t(roleLabels[user.role])}</span>
                    </div>
                </Link>
            </div>
        </header>
    );
}

function CounterLink({ href, icon, label, count }: { href: string; icon: string; label: string; count: number }) {
    return (
        <Link
            href={href}
            aria-label={label}
            title={label}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-md border border-velvet-border bg-velvet-surface text-velvet-text-muted transition-colors hover:border-accent-sky hover:text-accent-sky"
        >
            <Icon name={icon} className="text-[20px]" />
            {count > 0 && (
                <span className="absolute -end-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-sky px-1 text-label-sm text-velvet-bg tabular-nums">
                    {count}
                </span>
            )}
        </Link>
    );
}

/** Shows the one-time success or error message the server flashed after an action. */
export function FlashMessages() {
    const { flash } = usePage();
    const { t } = useTranslation();
    const [visible, setVisible] = useState(true);
    const message =
        typeof flash.success === 'string' ? flash.success : typeof flash.error === 'string' ? flash.error : null;
    const isError = typeof flash.error === 'string';

    useEffect(() => {
        setVisible(true);
        const timer = setTimeout(() => setVisible(false), 4000);

        return () => clearTimeout(timer);
    }, [flash]);

    if (!message || !visible) {
        return null;
    }

    return (
        <div
            role="status"
            className={`fixed bottom-gutter-lg start-1/2 z-50 flex -translate-x-1/2 items-center gap-gutter-sm rounded-lg px-gutter-lg py-gutter-md shadow-[0_8px_24px_rgba(0,0,0,0.4)] rtl:translate-x-1/2 ${
                isError
                    ? 'bg-error-container text-on-error-container'
                    : 'bg-success-container text-on-success-container'
            }`}
        >
            <Icon name={isError ? 'error' : 'check_circle'} className="text-[20px]" />
            <span className="text-body-md">{t(message)}</span>
        </div>
    );
}
