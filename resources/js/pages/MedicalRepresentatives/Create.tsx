import MedicalRepresentativeForm from '@/components/forms/MedicalRepresentativeForm';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { useTranslation } from '@/lib/i18n';
import type { City, User } from '@/types/models';

export default function CreateMedicalRepresentative({ cities, supervisors }: { cities: City[]; supervisors: User[] }) {
    const { t } = useTranslation();

    return (
        <AppLayout title={t('Add representative')}>
            <PageHeader title={t('Add representative')} />
            <MedicalRepresentativeForm cities={cities} supervisors={supervisors} />
        </AppLayout>
    );
}
