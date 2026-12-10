import { Head, Link, usePage } from '@inertiajs/react';

import Icon from '@/components/Icon';
import { useDocumentDirection, useTranslation } from '@/lib/i18n';

const messages: Record<number, string> = {
    403: "You don't have permission to see this page.",
    404: "The page you're looking for doesn't exist.",
    419: 'The page expired. Please try again.',
    429: 'Too many requests. Please wait a moment.',
    500: 'Something went wrong on our side.',
    503: 'The service is under maintenance. Please come back soon.',
};

/** Shared props may be missing here, because a shared prop that failed to resolve is left out. */
export default function Error({ error }: { error: { status: number; message: string } }) {
    const { t } = useTranslation();
    const signedIn = Boolean(usePage().props.auth?.user);
    const status = error.status;

    useDocumentDirection();

    return (
        <>
            <Head title={String(status)} />
            <main className="flex min-h-screen flex-col items-center justify-center gap-gutter-lg bg-velvet-bg p-gutter-lg text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-xl bg-velvet-surface text-accent-sky">
                    <Icon
                        name={status === 403 ? 'lock' : status === 404 ? 'travel_explore' : 'error'}
                        className="text-[32px]"
                    />
                </span>
                <span className="font-display text-[64px] leading-none text-velvet-text">{status}</span>
                <p className="max-w-md text-body-lg text-velvet-text-muted">{t(messages[status] ?? messages[500])}</p>
                <Link
                    href={signedIn ? '/dashboard' : '/'}
                    className="inline-flex min-h-11 items-center gap-gutter-sm rounded-md bg-accent-sky px-gutter-lg text-label-lg font-semibold text-velvet-bg hover:bg-accent-sky-hover"
                >
                    <Icon name="home" />
                    {t(signedIn ? 'Back to the dashboard' : 'Back to the website')}
                </Link>
            </main>
        </>
    );
}
