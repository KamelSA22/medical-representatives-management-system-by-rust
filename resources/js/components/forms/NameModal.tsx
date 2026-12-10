import { Form } from '@inertiajs/react';
import type { ReactNode } from 'react';

import Button from '@/components/Button';
import { Field, Input } from '@/components/Form';
import Modal from '@/components/Modal';
import { useTranslation } from '@/lib/i18n';

interface NameModalProps {
    open: boolean;
    title: string;
    action: string;
    method: 'post' | 'put';
    record?: { name_en: string; name_ar: string };
    onClose: () => void;
    /** Extra fields shown above the names, such as a municipality's city. */
    children?: ReactNode;
}

/** A modal form for records named in English and Arabic: cities, municipalities, specialties. */
export default function NameModal({ open, title, action, method, record, onClose, children }: NameModalProps) {
    const { t } = useTranslation();

    return (
        <Modal open={open} title={title} onClose={onClose}>
            <Form action={action} method={method} onSuccess={onClose} className="flex flex-col gap-gutter-md">
                {({ errors, processing }) => (
                    <>
                        {children}
                        <Field label={t('Name (English)')} error={errors.name_en} required>
                            <Input name="name_en" defaultValue={record?.name_en} dir="ltr" required />
                        </Field>
                        <Field label={t('Name (Arabic)')} error={errors.name_ar} required>
                            <Input name="name_ar" defaultValue={record?.name_ar} dir="rtl" required />
                        </Field>
                        <div className="flex justify-end gap-gutter-sm">
                            <Button variant="secondary" onClick={onClose}>
                                {t('Cancel')}
                            </Button>
                            <Button type="submit" icon="save" disabled={processing}>
                                {t('Save')}
                            </Button>
                        </div>
                    </>
                )}
            </Form>
        </Modal>
    );
}
