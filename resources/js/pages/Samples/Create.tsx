import SampleForm from '@/components/forms/SampleForm';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { useTranslation } from '@/lib/i18n';

export default function CreateSample() {
    const { t } = useTranslation();

    return (
        <AppLayout title={t('Add sample')}>
            <PageHeader title={t('Add sample')} />
            <SampleForm />
        </AppLayout>
    );
}
