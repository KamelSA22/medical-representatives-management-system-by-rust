import { Link } from '@inertiajs/react';

import Avatar from '@/components/Avatar';
import Badge, { Chip, StatusBadge, VisitStatusBadge } from '@/components/Badge';
import { ButtonLink } from '@/components/Button';
import Card from '@/components/Card';
import EmptyState from '@/components/EmptyState';
import Info from '@/components/Info';
import MapView from '@/components/MapView';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { formatDate, fullName } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { genderLabels } from '@/lib/labels';
import type { Doctor } from '@/types/models';

export default function ShowDoctor({ doctor }: { doctor: Doctor }) {
    const { t, locale, localized } = useTranslation();
    const area = doctor.municipality
        ? `${doctor.municipality.city ? `${localized(doctor.municipality.city)} — ` : ''}${localized(doctor.municipality)}`
        : null;

    return (
        <AppLayout title={fullName(doctor)}>
            <PageHeader
                title={fullName(doctor)}
                description={doctor.specialty && localized(doctor.specialty)}
                actions={
                    <>
                        <ButtonLink href="/visits/create" variant="secondary" icon="event_available">
                            {t('Schedule a visit')}
                        </ButtonLink>
                        <ButtonLink href={`/doctors/${doctor.id}/edit`} icon="edit">
                            {t('Edit')}
                        </ButtonLink>
                    </>
                }
            />

            <section className="grid grid-cols-1 gap-gutter-md xl:grid-cols-3">
                <Card title={t('Personal information')} icon="person">
                    <div className="flex items-center gap-gutter-md">
                        <Avatar person={doctor} size="lg" />
                        <div className="flex flex-col gap-gutter-xs">
                            {doctor.specialty && <Badge tone="info">{localized(doctor.specialty)}</Badge>}
                            <StatusBadge status={doctor.status} />
                        </div>
                    </div>
                    <dl className="grid grid-cols-2 gap-gutter-md">
                        <Info label={t('Email')} value={doctor.email} />
                        <Info label={t('Date of birth')} value={formatDate(doctor.born_on, locale)} />
                        <Info label={t('Gender')} value={t(genderLabels[doctor.gender])} />
                        <Info label={t('Municipality')} value={area} />
                        <Info label={t('Address')} value={doctor.address} />
                    </dl>
                    {doctor.bio && <p className="text-body-sm text-velvet-text-muted">{doctor.bio}</p>}
                    <div className="flex flex-col gap-gutter-xs">
                        <span className="text-label-sm text-velvet-text-muted">{t("Doctor's traits")}</span>
                        {doctor.traits.length > 0 ? (
                            <div className="flex flex-wrap gap-gutter-xs">
                                {doctor.traits.map((trait) => (
                                    <Chip key={trait}>{trait}</Chip>
                                ))}
                            </div>
                        ) : (
                            <span className="text-body-sm text-velvet-placeholder">{t('No traits defined.')}</span>
                        )}
                    </div>
                </Card>

                <Card title={t('Clinic location')} icon="location_on" className="xl:col-span-2">
                    <MapView
                        markers={[
                            {
                                lat: Number(doctor.clinic_latitude),
                                lng: Number(doctor.clinic_longitude),
                                title: fullName(doctor),
                                subtitle: area ?? undefined,
                            },
                        ]}
                        className="h-80"
                    />
                </Card>
            </section>

            <section className="grid grid-cols-1 gap-gutter-md xl:grid-cols-2">
                <Card title={t('Previous visits')} icon="history">
                    {doctor.visits && doctor.visits.length > 0 ? (
                        <ul className="divide-y divide-velvet-border">
                            {doctor.visits.map((visit) => (
                                <li key={visit.id}>
                                    <Link
                                        href={`/visits/${visit.id}`}
                                        className="flex items-center justify-between gap-gutter-sm py-gutter-sm hover:text-accent-sky"
                                    >
                                        <span className="flex flex-col">
                                            <span className="font-mono text-title-sm tabular-nums">
                                                {formatDate(visit.visit_date, locale)}
                                            </span>
                                            <span className="text-body-sm text-velvet-text-muted">
                                                {visit.representative && fullName(visit.representative)}
                                            </span>
                                        </span>
                                        <VisitStatusBadge status={visit.status} />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <EmptyState icon="event_busy" text={t('No previous visits recorded.')} />
                    )}
                </Card>

                <Card title={t("Representatives' comments")} icon="forum">
                    {doctor.comments && doctor.comments.length > 0 ? (
                        <ul className="flex flex-col gap-gutter-sm">
                            {doctor.comments.map((comment) => (
                                <li
                                    key={comment.id}
                                    className="flex flex-col gap-gutter-xs rounded-md border border-velvet-border bg-velvet-input p-gutter-md"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-title-sm">
                                            {comment.representative && fullName(comment.representative)}
                                        </span>
                                        <span className="font-mono text-body-sm text-velvet-text-muted">
                                            {formatDate(comment.created_at, locale)}
                                        </span>
                                    </div>
                                    <p className="text-body-md text-velvet-text-muted">{comment.body}</p>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <EmptyState icon="chat_bubble_outline" text={t('No comments available.')} />
                    )}
                </Card>
            </section>
        </AppLayout>
    );
}
