import { router } from '@inertiajs/react';
import { useState } from 'react';

import Button, { IconButton } from '@/components/Button';
import Modal from '@/components/Modal';
import { useTranslation } from '@/lib/i18n';

/** A delete icon that asks for confirmation before sending the DELETE request. */
export default function DeleteButton({ href, message }: { href: string; message: string }) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    function destroy() {
        router.delete(href, {
            preserveScroll: true,
            onStart: () => setDeleting(true),
            onFinish: () => {
                setDeleting(false);
                setOpen(false);
            },
        });
    }

    return (
        <>
            <IconButton icon="delete" label={t('Delete')} tone="rose" onClick={() => setOpen(true)} />
            <Modal open={open} title={t('Confirm deletion')} onClose={() => setOpen(false)}>
                <p className="text-body-md text-velvet-text-muted">{message}</p>
                <div className="flex justify-end gap-gutter-sm">
                    <Button variant="secondary" onClick={() => setOpen(false)}>
                        {t('Cancel')}
                    </Button>
                    <Button variant="danger" icon="delete" disabled={deleting} onClick={destroy}>
                        {t('Delete')}
                    </Button>
                </div>
            </Modal>
        </>
    );
}
