import AdminForm from '@/components/forms/AdminForm';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { fullName } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import type { User } from '@/types/models';

export default function EditAdmin({ admin }: { admin: User }) {
    const { t } = useTranslation();

    return (
        <AppLayout title={t('Edit admin')}>
            <PageHeader title={`${t('Edit admin')}: ${fullName(admin)}`} />
            <AdminForm admin={admin} />
        </AppLayout>
    );
}
