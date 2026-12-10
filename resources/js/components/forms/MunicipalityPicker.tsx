import { useTranslation } from '@/lib/i18n';
import type { City } from '@/types/models';

interface MunicipalityPickerProps {
    cities: City[];
    selected: number[];
    error?: string;
}

/** Checkboxes for choosing several municipalities, grouped under their city. */
export default function MunicipalityPicker({ cities, selected, error }: MunicipalityPickerProps) {
    const { t, localized } = useTranslation();

    return (
        <fieldset className="flex flex-col gap-gutter-sm md:col-span-2">
            <legend className="mb-gutter-xs text-label-md text-velvet-text-muted">
                {t('Working areas')} <span className="text-accent-rose">*</span>
            </legend>
            {cities.length === 0 && (
                <p className="text-body-sm text-velvet-placeholder">{t('Add cities and municipalities first.')}</p>
            )}
            <div className="grid gap-gutter-md sm:grid-cols-2 xl:grid-cols-3">
                {cities.map((city) => (
                    <div
                        key={city.id}
                        className="flex flex-col gap-gutter-xs rounded-md border border-velvet-border bg-velvet-input p-gutter-md"
                    >
                        <span className="text-title-sm text-accent-sky">{localized(city)}</span>
                        {city.municipalities?.map((municipality) => (
                            <label
                                key={municipality.id}
                                className="inline-flex cursor-pointer items-center gap-gutter-sm text-body-md"
                            >
                                <input
                                    type="checkbox"
                                    name="municipality_ids[]"
                                    value={municipality.id}
                                    defaultChecked={selected.includes(municipality.id)}
                                    className="h-4 w-4 accent-accent-sky"
                                />
                                {localized(municipality)}
                            </label>
                        ))}
                    </div>
                ))}
            </div>
            {error && <span className="text-body-sm text-accent-rose">{error}</span>}
        </fieldset>
    );
}
