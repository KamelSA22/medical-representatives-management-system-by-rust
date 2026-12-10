import { Form, Link } from '@inertiajs/react';

import Avatar from '@/components/Avatar';
import Badge, { StatusBadge } from '@/components/Badge';
import Card from '@/components/Card';
import { Field, FileInput, FormGrid, Input, Select } from '@/components/Form';
import FormActions from '@/components/forms/FormActions';
import Icon from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { fullName } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { genderLabels, roleLabels } from '@/lib/labels';
import type { User } from '@/types/models';

export default function ShowAccount({ user }: { user: User }) {
    const { t } = useTranslation();

    return (
        <AppLayout title={t('My account')}>
            <PageHeader
                title={t('My account')}
                description={t('Your profile details. Your email can only be changed by an admin.')}
            />

            <section className="grid grid-cols-1 gap-gutter-md xl:grid-cols-3">
                <Card title={t('Profile')} icon="person">
                    <div className="flex flex-col items-center gap-gutter-sm text-center">
                        <Avatar person={user} size="xl" />
                        <span className="font-display text-title-lg">{fullName(user)}</span>
                        <span className="text-body-sm text-velvet-text-muted">{user.email}</span>
                        <div className="flex items-center gap-gutter-xs">
                            <Badge tone="info">{t(roleLabels[user.role])}</Badge>
                            <StatusBadge status={user.status} />
                        </div>
                    </div>
                    <Link
                        href="/password/edit"
                        className="inline-flex items-center justify-center gap-gutter-sm rounded-md border border-velvet-border bg-velvet-input px-gutter-md py-gutter-sm text-label-md text-accent-sky hover:border-accent-sky"
                    >
                        <Icon name="lock_reset" />
                        {t('Change password')}
                    </Link>
                </Card>

                <Form action="/account" method="put" className="xl:col-span-2">
                    {({ errors, processing }) => (
                        <Card title={t('Edit profile')} icon="edit">
                            <FormGrid>
                                <Field label={t('First name')} error={errors.first_name} required>
                                    <Input name="first_name" defaultValue={user.first_name} required />
                                </Field>
                                <Field label={t('Last name')} error={errors.last_name} required>
                                    <Input name="last_name" defaultValue={user.last_name} required />
                                </Field>
                                <Field label={t('Mobile phone')} error={errors.mobile_phone}>
                                    <Input type="tel" name="mobile_phone" defaultValue={user.mobile_phone ?? ''} />
                                </Field>
                                <Field label={t('Gender')} error={errors.gender} required>
                                    <Select name="gender" defaultValue={user.gender}>
                                        {Object.entries(genderLabels).map(([value, label]) => (
                                            <option key={value} value={value}>
                                                {t(label)}
                                            </option>
                                        ))}
                                    </Select>
                                </Field>
                                <Field label={t('Address')} error={errors.address}>
                                    <Input name="address" defaultValue={user.address ?? ''} />
                                </Field>
                                <Field
                                    label={t('Profile picture')}
                                    error={errors.profile_pic}
                                    hint={t('JPEG or PNG, up to 2 MB.')}
                                >
                                    <FileInput name="profile_pic" accept="image/jpeg,image/png" />
                                </Field>
                            </FormGrid>
                            <FormActions cancelHref="/dashboard" processing={processing} />
                        </Card>
                    )}
                </Form>
            </section>
        </AppLayout>
    );
}
