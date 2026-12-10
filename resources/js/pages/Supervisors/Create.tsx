import SupervisorForm from '@/components/forms/SupervisorForm';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { useTranslation } from '@/lib/i18n';

export default function CreateSupervisor() {
    const { t } = useTranslation();

    return (
        <AppLayout title={t('Add supervisor')}>
            <PageHeader title={t('Add supervisor')} />
            <SupervisorForm />
        </AppLayout>
    );
}
