import { Form } from '@inertiajs/react';

import Button from '@/components/Button';
import AuthLayout, { IconInput } from '@/layouts/AuthLayout';
import { useTranslation } from '@/lib/i18n';

export default function ResetPassword({ token, email }: { token: string; email: string }) {
    const { t } = useTranslation();

    return (
        <AuthLayout
            title={t('Choose a new password')}
            description={t('At least 8 characters, with upper and lower case letters and a number.')}
        >
            <Form
                action="/reset-password"
                method="post"
                resetOnError={['password', 'password_confirmation']}
                className="flex flex-col gap-gutter-md"
            >
                {({ errors, processing }) => (
                    <>
                        <input type="hidden" name="token" value={token} />
                        <label className="flex flex-col gap-gutter-xs">
                            <span className="text-label-md">{t('Email')}</span>
                            <IconInput
                                icon="mail"
                                type="email"
                                name="email"
                                defaultValue={email}
                                readOnly
                                autoComplete="username"
                            />
                            {errors.email && <span className="text-body-sm text-accent-rose">{t(errors.email)}</span>}
                        </label>
                        <label className="flex flex-col gap-gutter-xs">
                            <span className="text-label-md">{t('New password')}</span>
                            <IconInput
                                icon="lock"
                                type="password"
                                name="password"
                                autoComplete="new-password"
                                required
                                aria-invalid={Boolean(errors.password)}
                            />
                            {errors.password && (
                                <span className="text-body-sm text-accent-rose">{t(errors.password)}</span>
                            )}
                        </label>
                        <label className="flex flex-col gap-gutter-xs">
                            <span className="text-label-md">{t('Confirm the password')}</span>
                            <IconInput
                                icon="lock"
                                type="password"
                                name="password_confirmation"
                                autoComplete="new-password"
                                required
                            />
                        </label>
                        <Button type="submit" icon="check" disabled={processing} className="min-h-11 w-full">
                            {t('Save the new password')}
                        </Button>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
