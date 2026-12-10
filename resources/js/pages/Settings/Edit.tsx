import { Form } from '@inertiajs/react';

import Card from '@/components/Card';
import { Field, FileInput, FormGrid, Input, Select } from '@/components/Form';
import FormActions from '@/components/forms/FormActions';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { storageUrl } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import type { Setting } from '@/types/models';

const timezones = Intl.supportedValuesOf('timeZone');

export default function EditSettings({ settings }: { settings: Setting }) {
    const { t } = useTranslation();
    const logo = storageUrl(settings.logo);

    return (
        <AppLayout title={t('General settings')}>
            <PageHeader title={t('General settings')} description={t('The platform name, logo, and time zone.')} />
            <Form action="/settings" method="put">
                {({ errors, processing }) => (
                    <Card title={t('Platform')} icon="tune">
                        <FormGrid>
                            <Field label={t('Platform name')} error={errors.platform_name} required>
                                <Input name="platform_name" defaultValue={settings.platform_name} required />
                            </Field>
                            <Field label={t('Time zone')} error={errors.timezone} required>
                                <Select name="timezone" defaultValue={settings.timezone}>
                                    {timezones.map((timezone) => (
                                        <option key={timezone} value={timezone}>
                                            {timezone}
                                        </option>
                                    ))}
                                </Select>
                            </Field>
                            <Field label={t('Logo')} error={errors.logo} hint={t('JPEG, PNG, or GIF, up to 2 MB.')}>
                                <FileInput name="logo" accept="image/jpeg,image/png,image/gif" />
                            </Field>
                            {logo && (
                                <div className="flex items-center gap-gutter-md">
                                    <img
                                        src={logo}
                                        alt=""
                                        className="h-16 w-16 rounded-md border border-velvet-border object-cover"
                                    />
                                    <span className="text-body-sm text-velvet-text-muted">{t('Current logo')}</span>
                                </div>
                            )}
                        </FormGrid>
                        <FormActions cancelHref="/dashboard" processing={processing} />
                    </Card>
                )}
            </Form>
        </AppLayout>
    );
}
