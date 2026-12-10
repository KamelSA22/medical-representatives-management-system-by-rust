import { Form, Link } from '@inertiajs/react';
import { useState } from 'react';

import Button from '@/components/Button';
import Icon from '@/components/Icon';
import AuthLayout, { IconInput } from '@/layouts/AuthLayout';
import { useTranslation } from '@/lib/i18n';

export default function Login() {
    const { t } = useTranslation();
    const [showPassword, setShowPassword] = useState(false);

    return (
        <AuthLayout title={t('Sign in')} description={t('For admin and supervisor accounts only')}>
            <Form action="/login" method="post" resetOnError={['password']} className="flex flex-col gap-gutter-md">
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

                        <div className="flex flex-col gap-gutter-xs">
                            <div className="flex items-center justify-between">
                                <span className="text-label-md">{t('Password')}</span>
                                <Link
                                    href="/forgot-password"
                                    className="text-label-sm text-accent-sky hover:text-accent-sky-hover"
                                >
                                    {t('Forgot your password?')}
                                </Link>
                            </div>
                            <div className="relative">
                                <IconInput
                                    icon="lock"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    autoComplete="current-password"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={t('Show or hide the password')}
                                    className="absolute end-2 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center text-velvet-text-muted hover:text-accent-sky"
                                >
                                    <Icon
                                        name={showPassword ? 'visibility_off' : 'visibility'}
                                        className="text-[20px]"
                                    />
                                </button>
                            </div>
                        </div>

                        <label className="inline-flex cursor-pointer items-center gap-gutter-sm">
                            <input type="checkbox" name="remember" value="1" className="h-4 w-4 accent-accent-sky" />
                            <span className="text-body-sm text-velvet-text-muted">
                                {t('Remember me on this device')}
                            </span>
                        </label>

                        <Button
                            type="submit"
                            icon="login"
                            disabled={processing}
                            className="min-h-11 w-full text-label-lg"
                        >
                            {t('Sign in')}
                        </Button>

                        <div className="flex items-start gap-gutter-sm rounded-md border border-velvet-border bg-velvet-input p-gutter-md">
                            <Icon name="info" className="mt-0.5 shrink-0 text-[18px] text-accent-sky" />
                            <p className="text-body-sm text-velvet-text-muted">
                                {t(
                                    'The system recognizes your role and takes you to the right dashboard. Medical representatives use the mobile app.',
                                )}
                            </p>
                        </div>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
