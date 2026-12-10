import { Form } from '@inertiajs/react';

import Card from '@/components/Card';
import { Field, Input } from '@/components/Form';
import FormActions from '@/components/forms/FormActions';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { useTranslation } from '@/lib/i18n';

export default function ChangePassword() {
    const { t } = useTranslation();

    return (
        <AppLayout title={t('Change password')}>
            <PageHeader
                title={t('Change password')}
                description={t('Changing your password signs you out on your other devices.')}
            />
            <Form action="/password" method="put" resetOnSuccess resetOnError className="max-w-xl">
                {({ errors, processing }) => (
                    <Card title={t('Security')} icon="lock">
                        <Field label={t('Current password')} error={errors.current_password} required>
                            <Input type="password" name="current_password" autoComplete="current-password" required />
                        </Field>
                        <Field
                            label={t('New password')}
                            error={errors.password}
                            hint={t('8 to 24 characters, with upper and lower case letters and a number.')}
                            required
                        >
                            <Input type="password" name="password" autoComplete="new-password" required />
                        </Field>
                        <Field label={t('Confirm the new password')} required>
                            <Input type="password" name="password_confirmation" autoComplete="new-password" required />
                        </Field>
                        <FormActions cancelHref="/account" processing={processing} />
                    </Card>
                )}
            </Form>
        </AppLayout>
    );
}
