import { Form } from '@inertiajs/react';
import { useState } from 'react';

import Card from '@/components/Card';
import { Field, FormGrid, Input, Select, Textarea } from '@/components/Form';
import FormActions from '@/components/forms/FormActions';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { fullName, today } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import type { Doctor, Sample, User } from '@/types/models';

export default function CreateVisit({ doctors, samples }: { doctors: Doctor[]; samples: Sample[] }) {
    const { t, localized } = useTranslation();
    const [representatives, setRepresentatives] = useState<User[] | null>(null);

    async function loadRepresentatives(doctorId: string) {
        setRepresentatives(null);
        if (!doctorId) {
            return;
        }

        const response = await fetch(`/doctors/${doctorId}/medical-representatives`, {
            headers: { Accept: 'application/json' },
        });
        setRepresentatives(response.ok ? await response.json() : []);
    }

    return (
        <AppLayout title={t('Schedule a visit')}>
            <PageHeader
                title={t('Schedule a visit')}
                description={t(
                    'Representatives are listed once you choose a doctor: only those who work in the doctor’s city.',
                )}
            />
            <Form action="/visits" method="post">
                {({ errors, processing }) => (
                    <Card title={t('Visit details')} icon="event_available">
                        <FormGrid>
                            <Field label={t('Doctor')} error={errors.doctor_id} required>
                                <Select
                                    name="doctor_id"
                                    defaultValue=""
                                    onChange={(event) => loadRepresentatives(event.target.value)}
                                    required
                                >
                                    <option value="" disabled>
                                        {t('Choose a doctor')}
                                    </option>
                                    {doctors.map((doctor) => (
                                        <option key={doctor.id} value={doctor.id}>
                                            {fullName(doctor)}
                                            {doctor.specialty && ` — ${localized(doctor.specialty)}`}
                                        </option>
                                    ))}
                                </Select>
                            </Field>
                            <Field
                                label={t('Medical representative')}
                                error={errors.representative_id}
                                hint={
                                    representatives?.length === 0
                                        ? t('No representative works in this doctor’s city.')
                                        : undefined
                                }
                                required
                            >
                                <Select
                                    name="representative_id"
                                    defaultValue=""
                                    disabled={!representatives}
                                    key={representatives?.length}
                                    required
                                >
                                    <option value="" disabled>
                                        {representatives ? t('Choose a representative') : t('Choose a doctor first')}
                                    </option>
                                    {representatives?.map((representative) => (
                                        <option key={representative.id} value={representative.id}>
                                            {fullName(representative)}
                                        </option>
                                    ))}
                                </Select>
                            </Field>
                            <Field label={t('Visit date')} error={errors.visit_date} required>
                                <Input type="date" name="visit_date" min={today()} defaultValue={today()} required />
                            </Field>
                            <Field label={t('Expected time')} error={errors.expected_time} required>
                                <Input type="time" name="expected_time" defaultValue="10:00" required />
                            </Field>
                            <fieldset className="flex flex-col gap-gutter-sm md:col-span-2">
                                <legend className="mb-gutter-xs text-label-md text-velvet-text-muted">
                                    {t('Samples to deliver')}
                                </legend>
                                {samples.length === 0 ? (
                                    <span className="text-body-sm text-velvet-placeholder">
                                        {t('No samples in stock.')}
                                    </span>
                                ) : (
                                    <div className="grid gap-gutter-sm sm:grid-cols-2 xl:grid-cols-3">
                                        {samples.map((sample) => (
                                            <label
                                                key={sample.id}
                                                className="flex cursor-pointer items-center justify-between gap-gutter-sm rounded-md border border-velvet-border bg-velvet-input p-gutter-sm"
                                            >
                                                <span className="inline-flex items-center gap-gutter-sm text-body-md">
                                                    <input
                                                        type="checkbox"
                                                        name="sample_ids[]"
                                                        value={sample.id}
                                                        className="h-4 w-4 accent-accent-sky"
                                                    />
                                                    {localized(sample)}
                                                </span>
                                                <span className="font-mono text-body-sm text-velvet-text-muted tabular-nums">
                                                    × {sample.quantity}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                )}
                                {errors.sample_ids && (
                                    <span className="text-body-sm text-accent-rose">{errors.sample_ids}</span>
                                )}
                            </fieldset>
                            <Field
                                label={t('Supervisor notes')}
                                error={errors.supervisor_notes}
                                className="md:col-span-2"
                            >
                                <Textarea name="supervisor_notes" />
                            </Field>
                        </FormGrid>
                        <FormActions cancelHref="/visits" processing={processing} />
                    </Card>
                )}
            </Form>
        </AppLayout>
    );
}
