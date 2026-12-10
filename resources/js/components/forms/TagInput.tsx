import { useState } from 'react';

import Icon from '@/components/Icon';
import { useTranslation } from '@/lib/i18n';

/** Free-text tags, added with Enter and sent as `name[]`. */
export default function TagInput({ name, initial = [] }: { name: string; initial?: string[] }) {
    const { t } = useTranslation();
    const [tags, setTags] = useState(initial);
    const [draft, setDraft] = useState('');

    function add() {
        const tag = draft.trim();
        if (tag && !tags.includes(tag)) {
            setTags([...tags, tag]);
        }
        setDraft('');
    }

    return (
        <div className="flex min-h-10 flex-wrap items-center gap-gutter-xs rounded-sm border border-velvet-border bg-velvet-input px-gutter-sm py-gutter-xs focus-within:border-accent-sky">
            {tags.map((tag) => (
                <span
                    key={tag}
                    className="inline-flex items-center gap-gutter-xs rounded-sm bg-velvet-border px-gutter-sm py-gutter-xs text-label-sm"
                >
                    {tag}
                    <button
                        type="button"
                        onClick={() => setTags(tags.filter((other) => other !== tag))}
                        className="cursor-pointer text-velvet-text-muted hover:text-accent-rose"
                        aria-label={t('Remove')}
                    >
                        <Icon name="close" className="text-[14px]" />
                    </button>
                    <input type="hidden" name={`${name}[]`} value={tag} />
                </span>
            ))}
            <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ',') {
                        event.preventDefault();
                        add();
                    }
                }}
                onBlur={add}
                placeholder={t('Type and press Enter')}
                className="min-w-32 flex-1 bg-transparent py-gutter-xs text-body-md text-velvet-text placeholder:text-velvet-placeholder focus:outline-none"
            />
        </div>
    );
}
