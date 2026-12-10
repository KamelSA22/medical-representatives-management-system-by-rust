import { Form } from '@inertiajs/react';
import { useState } from 'react';

import Card from '@/components/Card';
import { Field, FileInput, FormGrid, Input, Select, Textarea } from '@/components/Form';
import FormActions from '@/components/forms/FormActions';
import LocationPicker from '@/components/forms/LocationPicker';
import TagInput from '@/components/forms/TagInput';
import { today } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { genderLabels, statusLabels } from '@/lib/labels';
import type { City, Doctor, Specialty } from '@/types/models';

interface DoctorFormProps {
    doctor?: Doctor;
    specialties: Specialty[];
    cities: City[];
}

export default function DoctorForm({ doctor, specialties, cities }: DoctorFormProps) {
    const { t, localized } = useTranslation();
    const initialCity = cities.find((city) =>
        city.municipalities?.some((municipality) => municipality.id === doctor?.municipality_id),
    );
    const [cityId, setCityId] = useState(initialCity?.id ?? cities[0]?.id);
    const municipalities = cities.find((city) => city.id === cityId)?.municipalities ?? [];

    return (
        <Form
            action={doctor ? `/doctors/${doctor.id}` : '/doctors'}
            method={doctor ? 'put' : 'post'}
            className="flex flex-col gap-gutter-lg"
        >
            {({ errors, processing }) => (
                <>
                    <Card title={t('Doctor details')} icon="stethoscope">
                        <FormGrid>
                            <Field label={t('First name')} error={errors.first_name} required>
                                <Input name="first_name" defaultValue={doctor?.first_name} required />
                            </Field>
                            <Field label={t('Last name')} error={errors.last_name} required>
                                <Input name="last_name" defaultValue={doctor?.last_name} required />
                            </Field>
                            <Field label={t('Email')} error={errors.email} required>
                                <Input type="email" name="email" defaultValue={doctor?.email} required />
                            </Field>
                            <Field label={t('Date of birth')} error={errors.born_on}>
                                <Input type="date" name="born_on" defaultValue={doctor?.born_on ?? ''} max={today()} />
                            </Field>
                            <Field label={t('Specialty')} error={errors.specialty_id} required>
                                <Select name="specialty_id" defaultValue={doctor?.specialty_id} required>
                                    {specialties.map((specialty) => (
                                        <option key={specialty.id} value={specialty.id}>
                                            {localized(specialty)}
                                        </option>
                                    ))}
                                </Select>
                            </Field>
                            <Field label={t('Gender')} error={errors.gender} required>
                                <Select name="gender" defaultValue={doctor?.gender ?? 'male'}>
                                    {Object.entries(genderLabels).map(([value, label]) => (
                                        <option key={value} value={value}>
                                            {t(label)}
                                        </option>
                                    ))}
                                </Select>
                            </Field>
                            <Field label={t('City')}>
                                <Select value={cityId} onChange={(event) => setCityId(Number(event.target.value))}>
                                    {cities.map((city) => (
                                        <option key={city.id} value={city.id}>
                                            {localized(city)}
                                        </option>
                                    ))}
                                </Select>
                            </Field>
                            <Field label={t('Municipality')} error={errors.municipality_id} required>
                                <Select
                                    name="municipality_id"
                                    key={cityId}
                                    defaultValue={doctor?.municipality_id}
                                    required
                                >
                                    {municipalities.map((municipality) => (
                                        <option key={municipality.id} value={municipality.id}>
                                            {localized(municipality)}
                                        </option>
                                    ))}
                                </Select>
                            </Field>
                            <Field label={t('Status')} error={errors.status} required>
                                <Select name="status" defaultValue={doctor?.status ?? 'active'}>
                                    {Object.entries(statusLabels).map(([value, label]) => (
                                        <option key={value} value={value}>
                                            {t(label)}
                                        </option>
                                    ))}
                                </Select>
                            </Field>
                            <Field
                                label={t('Profile picture')}
                                error={errors.profile_pic}
                                hint={t('JPEG or PNG, up to 2 MB.')}
                            >
                                <FileInput name="profile_pic" accept="image/jpeg,image/png" />
                            </Field>
                            <Field label={t('Address')} error={errors.address} className="md:col-span-2">
                                <Input name="address" defaultValue={doctor?.address ?? ''} />
                            </Field>
                        </FormGrid>
                    </Card>

                    <Card title={t('Clinic & profile')} icon="location_on">
                        <FormGrid>
                            <LocationPicker
                                latitude={doctor?.clinic_latitude}
                                longitude={doctor?.clinic_longitude}
                                error={errors.clinic_latitude ?? errors.clinic_longitude}
                            />
                            <Field label={t("Doctor's traits")} error={errors.traits} className="md:col-span-2">
                                <TagInput name="traits" initial={doctor?.traits} />
                            </Field>
                            <Field label={t("Doctor's bio")} error={errors.bio} className="md:col-span-2">
                                <Textarea name="bio" defaultValue={doctor?.bio ?? ''} />
                            </Field>
                        </FormGrid>
                        <FormActions cancelHref="/doctors" processing={processing} />
                    </Card>
                </>
            )}
        </Form>
    );
}
