import { Form, Link } from '@inertiajs/react';

import Button from '@/components/Button';
import AuthLayout, { IconInput } from '@/layouts/AuthLayout';
import { useTranslation } from '@/lib/i18n';

export default function ForgotPassword() {
    const { t } = useTranslation();

    return (
        <AuthLayout
            title={t('Reset your password')}
            description={t("Enter your email and we'll send you a reset link.")}
        >
            <Form action="/forgot-password" method="post" className="flex flex-col gap-gutter-md">
                {({ errors, processing }) => (
                    <>
                        <label className="flex flex-col gap-gutter-xs">
                            <span className="text-label-md">{t('Email')}</span>
                            <IconInput
                                icon="mail"
                                type="email"
                                name="email"
                                autoComplete="username"
                                required
                                aria-invalid={Boolean(errors.email)}
                            />
                            {errors.email && <span className="text-body-sm text-accent-rose">{t(errors.email)}</span>}
                        </label>
                        <div className="flex items-center gap-gutter-sm">
                            <Button type="submit" icon="send" disabled={processing} className="min-h-11 flex-1">
                                {t('Send the reset link')}
                            </Button>
                            <Link
                                href="/login"
                                className="inline-flex min-h-11 items-center rounded-md bg-velvet-border px-gutter-md text-label-md hover:bg-velvet-border-hover"
                            >
                                {t('Back')}
                            </Link>
                        </div>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
