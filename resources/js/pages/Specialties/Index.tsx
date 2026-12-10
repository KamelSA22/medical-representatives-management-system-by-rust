import { useState } from 'react';

import Button, { IconButton } from '@/components/Button';
import DeleteButton from '@/components/DeleteButton';
import NameModal from '@/components/forms/NameModal';
import PageHeader from '@/components/PageHeader';
import Table, { Cell, Row } from '@/components/Table';
import AppLayout from '@/layouts/AppLayout';
import { useTranslation } from '@/lib/i18n';
import type { Specialty } from '@/types/models';

export default function SpecialtiesIndex({ specialties }: { specialties: Specialty[] }) {
    const { t } = useTranslation();
    const [editing, setEditing] = useState<Specialty | 'new' | null>(null);

    return (
        <AppLayout title={t('Specialties')}>
            <PageHeader
                title={t('Specialties')}
                description={t("The medical specialties used in doctors' records.")}
                actions={
                    <Button icon="add" onClick={() => setEditing('new')}>
                        {t('Add specialty')}
                    </Button>
                }
            />

            <Table
                columns={[t('Name (English)'), t('Name (Arabic)'), t('Doctors'), t('Actions')]}
                isEmpty={specialties.length === 0}
                emptyText={t('No specialties yet.')}
            >
                {specialties.map((specialty) => (
                    <Row key={specialty.id}>
                        <Cell>{specialty.name_en}</Cell>
                        <Cell>{specialty.name_ar}</Cell>
                        <Cell className="font-mono tabular-nums">{specialty.doctors_count ?? 0}</Cell>
                        <Cell>
                            <div className="flex items-center gap-gutter-xs">
                                <IconButton icon="edit" label={t('Edit')} onClick={() => setEditing(specialty)} />
                                <DeleteButton
                                    href={`/specialties/${specialty.id}`}
                                    message={t('Are you sure you want to delete this specialty?')}
                                />
                            </div>
                        </Cell>
                    </Row>
                ))}
            </Table>

            {editing && (
                <NameModal
                    open
                    title={editing === 'new' ? t('Add specialty') : t('Edit specialty')}
                    action={editing === 'new' ? '/specialties' : `/specialties/${editing.id}`}
                    method={editing === 'new' ? 'post' : 'put'}
                    record={editing === 'new' ? undefined : editing}
                    onClose={() => setEditing(null)}
                />
            )}
        </AppLayout>
    );
}
