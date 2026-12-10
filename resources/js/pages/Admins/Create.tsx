import AdminForm from '@/components/forms/AdminForm';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { useTranslation } from '@/lib/i18n';

export default function CreateAdmin() {
    const { t } = useTranslation();

    return (
        <AppLayout title={t('Add admin')}>
            <PageHeader title={t('Add admin')} />
            <AdminForm />
        </AppLayout>
    );
}
