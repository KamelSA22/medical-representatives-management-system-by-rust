import { Form } from '@inertiajs/react';

import Card from '@/components/Card';
import { Field, FormGrid, Input, Select, Textarea } from '@/components/Form';
import AccountFields from '@/components/forms/AccountFields';
import FormActions from '@/components/forms/FormActions';
import MunicipalityPicker from '@/components/forms/MunicipalityPicker';
import { fullName, today } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import type { City, User } from '@/types/models';

interface MedicalRepresentativeFormProps {
    representative?: User;
    cities: City[];
    /** Empty for supervisors, whose new representatives join their own team. */
    supervisors: User[];
}

export default function MedicalRepresentativeForm({
    representative,
    cities,
    supervisors,
}: MedicalRepresentativeFormProps) {
    const { t } = useTranslation();
    const profile = representative?.representative_profile;

    return (
        <Form
            action={representative ? `/medical-representatives/${representative.id}` : '/medical-representatives'}
            method={representative ? 'put' : 'post'}
            className="flex flex-col gap-gutter-lg"
        >
            {({ errors, processing }) => (
                <>
                    <Card title={t('Account details')} icon="badge">
                        <FormGrid>
                            <AccountFields user={representative} errors={errors} />
                            {supervisors.length > 0 && (
                                <Field label={t('Supervisor')} error={errors.supervisor_id}>
                                    <Select name="supervisor_id" defaultValue={profile?.supervisor_id ?? ''}>
                                        <option value="">{t('No supervisor')}</option>
                                        {supervisors.map((supervisor) => (
                                            <option key={supervisor.id} value={supervisor.id}>
                                                {fullName(supervisor)}
                                            </option>
                                        ))}
                                    </Select>
                                </Field>
                            )}
                        </FormGrid>
                    </Card>

                    <Card title={t('Experience & qualification')} icon="school">
                        <FormGrid>
                            <Field label={t('Qualification')} error={errors.qualification} required>
                                <Input name="qualification" defaultValue={profile?.qualification} required />
                            </Field>
                            <Field label={t('Joined on')} error={errors.joined_on} required>
                                <Input
                                    type="date"
                                    name="joined_on"
                                    defaultValue={profile?.joined_on}
                                    max={today()}
                                    required
                                />
                            </Field>
                            <Field
                                label={t('Work experience')}
                                error={errors.work_experience}
                                required
                                className="md:col-span-2"
                            >
                                <Textarea name="work_experience" defaultValue={profile?.work_experience} required />
                            </Field>
                            <MunicipalityPicker
                                cities={cities}
                                selected={representative?.working_areas?.map((area) => area.id) ?? []}
                                error={errors.municipality_ids ?? errors['municipality_ids.0']}
                            />
                        </FormGrid>
                        <FormActions cancelHref="/medical-representatives" processing={processing} />
                    </Card>
                </>
            )}
        </Form>
    );
}
