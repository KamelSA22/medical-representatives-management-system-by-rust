import MedicalRepresentativeForm from '@/components/forms/MedicalRepresentativeForm';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { fullName } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import type { City, User } from '@/types/models';

interface EditMedicalRepresentativeProps {
    representative: User;
    cities: City[];
    supervisors: User[];
}

export default function EditMedicalRepresentative({
    representative,
    cities,
    supervisors,
}: EditMedicalRepresentativeProps) {
    const { t } = useTranslation();

    return (
        <AppLayout title={t('Edit representative')}>
            <PageHeader title={`${t('Edit representative')}: ${fullName(representative)}`} />
            <MedicalRepresentativeForm representative={representative} cities={cities} supervisors={supervisors} />
        </AppLayout>
    );
}
