import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';

import ar from '@/lang/ar';

/**
 * Texts are written in English in the code; `t` returns the Arabic translation when the
 * interface is in Arabic, and falls back to the English text when no translation exists.
 */
export function useTranslation() {
    const { locale } = usePage().props;

    function t(text: string, replacements: Record<string, string | number> = {}): string {
        const translated = locale === 'ar' ? (ar[text] ?? text) : text;

        return Object.entries(replacements).reduce(
            (result, [key, value]) => result.replaceAll(`:${key}`, String(value)),
            translated,
        );
    }

    function localized(item: { name_en: string; name_ar: string }): string {
        return locale === 'ar' ? item.name_ar : item.name_en;
    }

    return { t, locale, localized, isRtl: locale === 'ar' };
}

/** Keeps the page's direction and language in step with the chosen locale. */
export function useDocumentDirection() {
    const { locale } = usePage().props;

    useEffect(() => {
        document.documentElement.lang = locale;
        document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    }, [locale]);
}
