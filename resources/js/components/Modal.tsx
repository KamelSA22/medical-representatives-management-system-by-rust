import type { ReactNode } from 'react';
import { useEffect } from 'react';

import Icon from '@/components/Icon';

interface ModalProps {
    open: boolean;
    title: string;
    onClose: () => void;
    children: ReactNode;
}

export default function Modal({ open, title, onClose, children }: ModalProps) {
    useEffect(() => {
        const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
        document.addEventListener('keydown', closeOnEscape);

        return () => document.removeEventListener('keydown', closeOnEscape);
    }, [onClose]);

    if (!open) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-gutter-md" onClick={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                className="flex w-full max-w-lg flex-col gap-gutter-md rounded-xl border border-velvet-border bg-velvet-surface p-gutter-lg shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
                onClick={(event) => event.stopPropagation()}
            >
                <header className="flex items-center justify-between">
                    <h2 className="font-display text-title-lg">{title}</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="cursor-pointer text-velvet-text-muted hover:text-velvet-text"
                    >
                        <Icon name="close" className="text-[22px]" />
                    </button>
                </header>
                {children}
            </div>
        </div>
    );
}
