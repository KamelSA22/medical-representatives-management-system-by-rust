import SampleForm from '@/components/forms/SampleForm';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { useTranslation } from '@/lib/i18n';
import type { Sample } from '@/types/models';

export default function EditSample({ sample }: { sample: Sample }) {
    const { t, localized } = useTranslation();

    return (
        <AppLayout title={t('Edit sample')}>
            <PageHeader title={`${t('Edit sample')}: ${localized(sample)}`} />
            <SampleForm sample={sample} />
        </AppLayout>
    );
}
