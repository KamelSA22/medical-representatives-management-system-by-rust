import Badge from '@/components/Badge';
import { ButtonLink, IconButton } from '@/components/Button';
import DeleteButton from '@/components/DeleteButton';
import FilterCard from '@/components/FilterCard';
import { Field, Input } from '@/components/Form';
import Icon from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import Table, { Cell, Row } from '@/components/Table';
import AppLayout from '@/layouts/AppLayout';
import { formatDate, storageUrl, today } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import type { Paginator, Sample } from '@/types/models';

interface SamplesProps {
    samples: Paginator<Sample>;
    filters: { name: string | null; manufacturer: string | null; batch_number: string | null };
}

const lowStock = 10;

export default function SamplesIndex({ samples, filters }: SamplesProps) {
    const { t, locale, localized } = useTranslation();
    const soon = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

    return (
        <AppLayout title={t('Drug samples')}>
            <PageHeader
                title={t('Drug samples inventory')}
                description={t('The samples representatives hand out on their visits.')}
                actions={
                    <ButtonLink href="/samples/create" icon="add">
                        {t('Add sample')}
                    </ButtonLink>
                }
            />

            <FilterCard action="/samples" total={samples.total}>
                <Field label={t('Name')}>
                    <Input name="name" defaultValue={filters.name ?? ''} />
                </Field>
                <Field label={t('Manufacturer')}>
                    <Input name="manufacturer" defaultValue={filters.manufacturer ?? ''} />
                </Field>
                <Field label={t('Batch number')}>
                    <Input name="batch_number" defaultValue={filters.batch_number ?? ''} className="font-mono" />
                </Field>
            </FilterCard>

            <Table
                columns={[
                    t('Sample'),
                    t('Manufacturer'),
                    t('Quantity'),
                    t('Expiry date'),
                    t('Batch number'),
                    t('Actions'),
                ]}
                isEmpty={samples.data.length === 0}
                emptyText={t('No samples found.')}
            >
                {samples.data.map((sample) => {
                    const image = storageUrl(sample.image);
                    const expired = sample.expires_on < today();

                    return (
                        <Row key={sample.id}>
                            <Cell>
                                <div className="flex items-center gap-gutter-sm">
                                    {image ? (
                                        <img src={image} alt="" className="h-10 w-10 rounded-md object-cover" />
                                    ) : (
                                        <span className="flex h-10 w-10 items-center justify-center rounded-md bg-velvet-active text-accent-violet">
                                            <Icon name="pill" />
                                        </span>
                                    )}
                                    <div className="flex flex-col">
                                        <span className="text-title-sm">{localized(sample)}</span>
                                        <span className="max-w-64 truncate text-body-sm text-velvet-text-muted">
                                            {locale === 'ar' ? sample.description_ar : sample.description_en}
                                        </span>
                                    </div>
                                </div>
                            </Cell>
                            <Cell>{sample.manufacturer}</Cell>
                            <Cell>
                                <span className="inline-flex items-center gap-gutter-sm">
                                    <span className="font-mono tabular-nums">{sample.quantity}</span>
                                    {sample.quantity <= lowStock && <Badge tone="warning">{t('Low stock')}</Badge>}
                                </span>
                            </Cell>
                            <Cell>
                                <span className="inline-flex items-center gap-gutter-sm">
                                    <span className="font-mono tabular-nums">
                                        {formatDate(sample.expires_on, locale)}
                                    </span>
                                    {expired ? (
                                        <Badge tone="error">{t('Expired')}</Badge>
                                    ) : (
                                        sample.expires_on <= soon && <Badge tone="warning">{t('Expires soon')}</Badge>
                                    )}
                                </span>
                            </Cell>
                            <Cell className="font-mono">{sample.batch_number ?? '—'}</Cell>
                            <Cell>
                                <div className="flex items-center gap-gutter-xs">
                                    <IconButton icon="edit" label={t('Edit')} href={`/samples/${sample.id}/edit`} />
                                    <DeleteButton
                                        href={`/samples/${sample.id}`}
                                        message={t('Are you sure you want to delete this sample?')}
                                    />
                                </div>
                            </Cell>
                        </Row>
                    );
                })}
            </Table>
            <Pagination paginator={samples} />
        </AppLayout>
    );
}
