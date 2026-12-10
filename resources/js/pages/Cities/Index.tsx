import { useState } from 'react';

import Button, { IconButton } from '@/components/Button';
import Card from '@/components/Card';
import DeleteButton from '@/components/DeleteButton';
import EmptyState from '@/components/EmptyState';
import { Field, Select } from '@/components/Form';
import NameModal from '@/components/forms/NameModal';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { useTranslation } from '@/lib/i18n';
import type { City, Municipality } from '@/types/models';

type Editing = { kind: 'city'; city?: City } | { kind: 'municipality'; municipality?: Municipality; cityId?: number };

export default function CitiesIndex({ cities }: { cities: City[] }) {
    const { t, localized } = useTranslation();
    const [editing, setEditing] = useState<Editing | null>(null);

    return (
        <AppLayout title={t('Cities & municipalities')}>
            <PageHeader
                title={t('Cities & municipalities')}
                description={t('The regions doctors and representatives work in.')}
                actions={
                    <>
                        <Button
                            variant="secondary"
                            icon="add_location"
                            onClick={() => setEditing({ kind: 'municipality' })}
                            disabled={cities.length === 0}
                        >
                            {t('Add municipality')}
                        </Button>
                        <Button icon="add" onClick={() => setEditing({ kind: 'city' })}>
                            {t('Add city')}
                        </Button>
                    </>
                }
            />

            {cities.length === 0 && <EmptyState icon="location_city" text={t('No cities yet.')} />}

            <div className="grid gap-gutter-md md:grid-cols-2 xl:grid-cols-3">
                {cities.map((city) => (
                    <Card
                        key={city.id}
                        title={localized(city)}
                        icon="location_city"
                        actions={
                            <div className="flex items-center gap-gutter-xs">
                                <IconButton
                                    icon="add_location"
                                    label={t('Add municipality')}
                                    tone="emerald"
                                    onClick={() => setEditing({ kind: 'municipality', cityId: city.id })}
                                />
                                <IconButton
                                    icon="edit"
                                    label={t('Edit')}
                                    onClick={() => setEditing({ kind: 'city', city })}
                                />
                                <DeleteButton
                                    href={`/cities/${city.id}`}
                                    message={t('Are you sure you want to delete this city?')}
                                />
                            </div>
                        }
                    >
                        {city.municipalities && city.municipalities.length > 0 ? (
                            <ul className="divide-y divide-velvet-border">
                                {city.municipalities.map((municipality) => (
                                    <li
                                        key={municipality.id}
                                        className="flex items-center justify-between gap-gutter-sm py-gutter-sm"
                                    >
                                        <span className="text-body-md">{localized(municipality)}</span>
                                        <div className="flex items-center gap-gutter-xs">
                                            <IconButton
                                                icon="edit"
                                                label={t('Edit')}
                                                onClick={() => setEditing({ kind: 'municipality', municipality })}
                                            />
                                            <DeleteButton
                                                href={`/municipalities/${municipality.id}`}
                                                message={t('Are you sure you want to delete this municipality?')}
                                            />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <span className="text-body-sm text-velvet-placeholder">{t('No municipalities yet.')}</span>
                        )}
                    </Card>
                ))}
            </div>

            {editing?.kind === 'city' && (
                <NameModal
                    open
                    title={editing.city ? t('Edit city') : t('Add city')}
                    action={editing.city ? `/cities/${editing.city.id}` : '/cities'}
                    method={editing.city ? 'put' : 'post'}
                    record={editing.city}
                    onClose={() => setEditing(null)}
                />
            )}

            {editing?.kind === 'municipality' && (
                <NameModal
                    open
                    title={editing.municipality ? t('Edit municipality') : t('Add municipality')}
                    action={editing.municipality ? `/municipalities/${editing.municipality.id}` : '/municipalities'}
                    method={editing.municipality ? 'put' : 'post'}
                    record={editing.municipality}
                    onClose={() => setEditing(null)}
                >
                    <Field label={t('City')} required>
                        <Select
                            name="city_id"
                            defaultValue={editing.municipality?.city_id ?? editing.cityId ?? cities[0]?.id}
                        >
                            {cities.map((city) => (
                                <option key={city.id} value={city.id}>
                                    {localized(city)}
                                </option>
                            ))}
                        </Select>
                    </Field>
                </NameModal>
            )}
        </AppLayout>
    );
}
