import { useState } from 'react';

import MapView from '@/components/MapView';
import { useTranslation } from '@/lib/i18n';

interface LocationPickerProps {
    latitude?: string | number;
    longitude?: string | number;
    error?: string;
}

/** Click the map to set the clinic's coordinates, sent as clinic_latitude and clinic_longitude. */
export default function LocationPicker({ latitude, longitude, error }: LocationPickerProps) {
    const { t } = useTranslation();
    const [point, setPoint] = useState(
        latitude !== undefined && longitude !== undefined ? { lat: Number(latitude), lng: Number(longitude) } : null,
    );

    return (
        <div className="flex flex-col gap-gutter-sm md:col-span-2">
            <span className="text-label-md text-velvet-text-muted">
                {t('Clinic location')} <span className="text-accent-rose">*</span>
            </span>
            <MapView
                markers={point ? [{ ...point, title: t('Clinic location') }] : []}
                onPick={(lat, lng) => setPoint({ lat: Number(lat.toFixed(7)), lng: Number(lng.toFixed(7)) })}
                className="h-72"
            />
            <div className="flex items-center justify-between text-body-sm text-velvet-text-muted">
                <span>{t('Click the map to place the clinic.')}</span>
                <span className="font-mono tabular-nums" dir="ltr">
                    {point ? `${point.lat}, ${point.lng}` : '—'}
                </span>
            </div>
            <input type="hidden" name="clinic_latitude" value={point?.lat ?? ''} />
            <input type="hidden" name="clinic_longitude" value={point?.lng ?? ''} />
            {error && <span className="text-body-sm text-accent-rose">{error}</span>}
        </div>
    );
}
