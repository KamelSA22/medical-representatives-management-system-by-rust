import DoctorForm from '@/components/forms/DoctorForm';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { useTranslation } from '@/lib/i18n';
import type { City, Specialty } from '@/types/models';

export default function CreateDoctor({ specialties, cities }: { specialties: Specialty[]; cities: City[] }) {
    const { t } = useTranslation();

    return (
        <AppLayout title={t('Add doctor')}>
            <PageHeader title={t('Add doctor')} description={t('Record the doctor and pin their clinic on the map.')} />
            <DoctorForm specialties={specialties} cities={cities} />
        </AppLayout>
    );
}
