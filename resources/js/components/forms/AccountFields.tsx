import type { FormDataErrors } from '@inertiajs/core';

import { Field, FileInput, Input, Select } from '@/components/Form';
import { useTranslation } from '@/lib/i18n';
import { genderLabels, statusLabels } from '@/lib/labels';
import type { User } from '@/types/models';

interface AccountFieldsProps {
    user?: User;
    errors: FormDataErrors<Record<string, unknown>>;
}

/** The personal and login fields every staff account has, shared by the user forms. */
export default function AccountFields({ user, errors }: AccountFieldsProps) {
    const { t } = useTranslation();
    const editing = Boolean(user);

    return (
        <>
            <Field label={t('First name')} error={errors.first_name} required>
                <Input name="first_name" defaultValue={user?.first_name} required />
            </Field>
            <Field label={t('Last name')} error={errors.last_name} required>
                <Input name="last_name" defaultValue={user?.last_name} required />
            </Field>
            <Field label={t('Email')} error={errors.email} required>
                <Input type="email" name="email" defaultValue={user?.email} autoComplete="off" required />
            </Field>
            <Field
                label={editing ? t('New password (optional)') : t('Password')}
                error={errors.password}
                hint={
                    editing
                        ? t('Leave it blank to keep the current password.')
                        : t('8 to 24 characters, with upper and lower case letters and a number.')
                }
                required={!editing}
            >
                <Input type="password" name="password" autoComplete="new-password" required={!editing} />
            </Field>
            <Field label={t('Mobile phone')} error={errors.mobile_phone}>
                <Input type="tel" name="mobile_phone" defaultValue={user?.mobile_phone ?? ''} />
            </Field>
            <Field label={t('Address')} error={errors.address}>
                <Input name="address" defaultValue={user?.address ?? ''} />
            </Field>
            <Field label={t('Gender')} error={errors.gender} required>
                <Select name="gender" defaultValue={user?.gender ?? 'male'}>
                    {Object.entries(genderLabels).map(([value, label]) => (
                        <option key={value} value={value}>
                            {t(label)}
                        </option>
                    ))}
                </Select>
            </Field>
            <Field label={t('Status')} error={errors.status} required>
                <Select name="status" defaultValue={user?.status ?? 'active'}>
                    {Object.entries(statusLabels).map(([value, label]) => (
                        <option key={value} value={value}>
                            {t(label)}
                        </option>
                    ))}
                </Select>
            </Field>
            <Field label={t('Profile picture')} error={errors.profile_pic} hint={t('JPEG or PNG, up to 2 MB.')}>
                <FileInput name="profile_pic" accept="image/jpeg,image/png" />
            </Field>
        </>
    );
}
