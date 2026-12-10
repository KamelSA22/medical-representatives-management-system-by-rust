import { Form } from '@inertiajs/react';

import Card from '@/components/Card';
import { Field, FileInput, FormGrid, Input, Textarea } from '@/components/Form';
import FormActions from '@/components/forms/FormActions';
import { useTranslation } from '@/lib/i18n';
import type { Sample } from '@/types/models';

export default function SampleForm({ sample }: { sample?: Sample }) {
    const { t } = useTranslation();

    return (
        <Form action={sample ? `/samples/${sample.id}` : '/samples'} method={sample ? 'put' : 'post'}>
            {({ errors, processing }) => (
                <Card title={t('Sample details')} icon="pill">
                    <FormGrid>
                        <Field label={t('Name (English)')} error={errors.name_en} required>
                            <Input name="name_en" defaultValue={sample?.name_en} dir="ltr" required />
                        </Field>
                        <Field label={t('Name (Arabic)')} error={errors.name_ar} required>
                            <Input name="name_ar" defaultValue={sample?.name_ar} dir="rtl" required />
                        </Field>
                        <Field label={t('Manufacturer')} error={errors.manufacturer} required>
                            <Input name="manufacturer" defaultValue={sample?.manufacturer} required />
                        </Field>
                        <Field label={t('Quantity')} error={errors.quantity} required>
                            <Input
                                type="number"
                                name="quantity"
                                min={0}
                                defaultValue={sample?.quantity ?? 1}
                                required
                            />
                        </Field>
                        <Field label={t('Expiry date')} error={errors.expires_on} required>
                            <Input type="date" name="expires_on" defaultValue={sample?.expires_on} required />
                        </Field>
                        <Field label={t('Batch number')} error={errors.batch_number}>
                            <Input
                                name="batch_number"
                                defaultValue={sample?.batch_number ?? ''}
                                className="font-mono"
                            />
                        </Field>
                        <Field label={t('Description (English)')} error={errors.description_en}>
                            <Textarea name="description_en" defaultValue={sample?.description_en ?? ''} dir="ltr" />
                        </Field>
                        <Field label={t('Description (Arabic)')} error={errors.description_ar}>
                            <Textarea name="description_ar" defaultValue={sample?.description_ar ?? ''} dir="rtl" />
                        </Field>
                        <Field label={t('Image')} error={errors.image} hint={t('JPEG or PNG, up to 2 MB.')}>
                            <FileInput name="image" accept="image/jpeg,image/png" />
                        </Field>
                    </FormGrid>
                    <FormActions cancelHref="/samples" processing={processing} />
                </Card>
            )}
        </Form>
    );
}
