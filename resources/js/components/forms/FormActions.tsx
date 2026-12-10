import { Link } from '@inertiajs/react';

import Button from '@/components/Button';
import { useTranslation } from '@/lib/i18n';

/** The save and cancel buttons at the bottom of a form. */
export default function FormActions({ cancelHref, processing }: { cancelHref: string; processing: boolean }) {
    const { t } = useTranslation();

    return (
        <div className="flex justify-end gap-gutter-sm border-t border-velvet-border pt-gutter-md">
            <Link
                href={cancelHref}
                className="inline-flex min-h-10 items-center rounded-md bg-velvet-border px-gutter-lg text-label-md hover:bg-velvet-border-hover"
            >
                {t('Cancel')}
            </Link>
            <Button type="submit" icon="save" disabled={processing}>
                {t('Save')}
            </Button>
        </div>
    );
}
