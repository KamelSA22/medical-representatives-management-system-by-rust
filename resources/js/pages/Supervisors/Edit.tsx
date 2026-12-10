import SupervisorForm from '@/components/forms/SupervisorForm';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { fullName } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import type { User } from '@/types/models';

export default function EditSupervisor({ supervisor }: { supervisor: User }) {
    const { t } = useTranslation();

    return (
        <AppLayout title={t('Edit supervisor')}>
            <PageHeader title={`${t('Edit supervisor')}: ${fullName(supervisor)}`} />
            <SupervisorForm supervisor={supervisor} />
        </AppLayout>
    );
}
