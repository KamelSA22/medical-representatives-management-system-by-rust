import DoctorForm from '@/components/forms/DoctorForm';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { fullName } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import type { City, Doctor, Specialty } from '@/types/models';

export default function EditDoctor({
    doctor,
    specialties,
    cities,
}: {
    doctor: Doctor;
    specialties: Specialty[];
    cities: City[];
}) {
    const { t } = useTranslation();

    return (
        <AppLayout title={t('Edit doctor')}>
            <PageHeader title={`${t('Edit doctor')}: ${fullName(doctor)}`} />
            <DoctorForm doctor={doctor} specialties={specialties} cities={cities} />
        </AppLayout>
    );
}
