import { Form } from '@inertiajs/react';

import Card from '@/components/Card';
import { Field, FormGrid, Select } from '@/components/Form';
import AccountFields from '@/components/forms/AccountFields';
import FormActions from '@/components/forms/FormActions';
import { useTranslation } from '@/lib/i18n';
import type { User } from '@/types/models';

export default function AdminForm({ admin }: { admin?: User }) {
    const { t } = useTranslation();

    return (
        <Form action={admin ? `/admins/${admin.id}` : '/admins'} method={admin ? 'put' : 'post'}>
            {({ errors, processing }) => (
                <Card title={t('Account details')} icon="admin_panel_settings">
                    <FormGrid>
                        <AccountFields user={admin} errors={errors} />
                        <Field label={t('Role')} error={errors.role} required>
                            <Select name="role" defaultValue={admin?.role ?? 'admin'}>
                                <option value="admin">{t('Admin')}</option>
                                <option value="super_admin">{t('Super admin')}</option>
                            </Select>
                        </Field>
                    </FormGrid>
                    <FormActions cancelHref="/admins" processing={processing} />
                </Card>
            )}
        </Form>
    );
}
