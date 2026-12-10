import { Form } from '@inertiajs/react';

import Card from '@/components/Card';
import { Field, FormGrid, Select } from '@/components/Form';
import AccountFields from '@/components/forms/AccountFields';
import FormActions from '@/components/forms/FormActions';
import { useTranslation } from '@/lib/i18n';
import { ratingLabels } from '@/lib/labels';
import type { User } from '@/types/models';

export default function SupervisorForm({ supervisor }: { supervisor?: User }) {
    const { t } = useTranslation();

    return (
        <Form
            action={supervisor ? `/supervisors/${supervisor.id}` : '/supervisors'}
            method={supervisor ? 'put' : 'post'}
        >
            {({ errors, processing }) => (
                <Card title={t('Supervisor details')} icon="supervisor_account">
                    <FormGrid>
                        <AccountFields user={supervisor} errors={errors} />
                        <Field label={t('Performance rating')} error={errors.performance_rating} required>
                            <Select
                                name="performance_rating"
                                defaultValue={supervisor?.supervisor_profile?.performance_rating ?? 'good'}
                            >
                                {Object.entries(ratingLabels).map(([value, label]) => (
                                    <option key={value} value={value}>
                                        {t(label)}
                                    </option>
                                ))}
                            </Select>
                        </Field>
                    </FormGrid>
                    <FormActions cancelHref="/supervisors" processing={processing} />
                </Card>
            )}
        </Form>
    );
}
