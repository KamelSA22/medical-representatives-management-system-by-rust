import { Link, router } from '@inertiajs/react';
import { useState } from 'react';

import Badge, { VisitStatusBadge } from '@/components/Badge';
import Button from '@/components/Button';
import Card from '@/components/Card';
import EmptyState from '@/components/EmptyState';
import Info from '@/components/Info';
import Modal from '@/components/Modal';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { formatDate, formatTime, fullName } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import type { Visit } from '@/types/models';

export default function ShowVisit({ visit }: { visit: Visit }) {
    const { t, locale, localized } = useTranslation();
    const [confirming, setConfirming] = useState(false);

    return (
        <AppLayout title={t('Visit details')}>
            <PageHeader
                title={t('Visit details')}
                description={`${formatDate(visit.visit_date, locale)} · ${formatTime(visit.expected_time)}`}
                actions={
                    visit.status === 'scheduled' && (
                        <Button variant="danger" icon="event_busy" onClick={() => setConfirming(true)}>
                            {t('Cancel the visit')}
                        </Button>
                    )
                }
            />

            <section className="grid grid-cols-1 gap-gutter-md xl:grid-cols-3">
                <Card title={t('Visit')} icon="event_available" className="xl:col-span-2">
                    <dl className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
                        <Info
                            label={t('Doctor')}
                            value={
                                visit.doctor && (
                                    <Link
                                        href={`/doctors/${visit.doctor.id}`}
                                        className="text-accent-sky hover:underline"
                                    >
                                        {fullName(visit.doctor)}
                                        {visit.doctor.specialty && ` — ${localized(visit.doctor.specialty)}`}
                                    </Link>
                                )
                            }
                        />
                        <Info
                            label={t('Medical representative')}
                            value={visit.representative && fullName(visit.representative)}
                        />
                        <Info label={t('Visit date')} value={formatDate(visit.visit_date, locale)} />
                        <Info label={t('Expected time')} value={formatTime(visit.expected_time)} />
                        <Info label={t('Status')} value={<VisitStatusBadge status={visit.status} />} />
                        <Info label={t('Last updated')} value={formatDate(visit.updated_at, locale)} />
                        <Info label={t('Supervisor notes')} value={visit.supervisor_notes} />
                        <Info label={t('Representative notes')} value={visit.representative_notes} />
                    </dl>
                </Card>

                <Card title={t('Samples')} icon="pill">
                    {visit.samples && visit.samples.length > 0 ? (
                        <ul className="flex flex-col gap-gutter-sm">
                            {visit.samples.map((sample) => (
                                <li
                                    key={sample.id}
                                    className="flex items-center justify-between gap-gutter-sm rounded-md border border-velvet-border bg-velvet-input p-gutter-sm"
                                >
                                    <span className="text-body-md">{localized(sample)}</span>
                                    <Badge tone={sample.join.delivered ? 'success' : 'neutral'}>
                                        {t(sample.join.delivered ? 'Delivered' : 'Not delivered')}
                                    </Badge>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <EmptyState icon="pill" text={t('No samples for this visit.')} />
                    )}
                </Card>
            </section>

            <Modal open={confirming} title={t('Cancel the visit')} onClose={() => setConfirming(false)}>
                <p className="text-body-md text-velvet-text-muted">
                    {t('Are you sure you want to cancel this visit?')}
                </p>
                <div className="flex justify-end gap-gutter-sm">
                    <Button variant="secondary" onClick={() => setConfirming(false)}>
                        {t('Back')}
                    </Button>
                    <Button
                        variant="danger"
                        onClick={() =>
                            router.post(
                                `/visits/${visit.id}/cancellation`,
                                {},
                                { onFinish: () => setConfirming(false) },
                            )
                        }
                    >
                        {t('Cancel the visit')}
                    </Button>
                </div>
            </Modal>
        </AppLayout>
    );
}
