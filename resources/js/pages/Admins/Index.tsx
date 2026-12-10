import Avatar from '@/components/Avatar';
import Badge, { StatusBadge } from '@/components/Badge';
import { ButtonLink, IconButton } from '@/components/Button';
import DeleteButton from '@/components/DeleteButton';
import FilterCard from '@/components/FilterCard';
import { Field, Input, Select } from '@/components/Form';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import Table, { Cell, Row } from '@/components/Table';
import AppLayout from '@/layouts/AppLayout';
import { formatDate, fullName } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { roleLabels, statusLabels } from '@/lib/labels';
import type { Paginator, Role, Status, User } from '@/types/models';

interface AdminsProps {
    admins: Paginator<User>;
    filters: { name: string | null; email: string | null; role: Role | null; status: Status | null };
}

export default function AdminsIndex({ admins, filters }: AdminsProps) {
    const { t, locale } = useTranslation();

    return (
        <AppLayout title={t('Admins')}>
            <PageHeader
                title={t('Admins')}
                description={t('Accounts that manage the whole platform.')}
                actions={
                    <ButtonLink href="/admins/create" icon="person_add">
                        {t('Add admin')}
                    </ButtonLink>
                }
            />

            <FilterCard action="/admins" total={admins.total}>
                <Field label={t('Name')}>
                    <Input name="name" defaultValue={filters.name ?? ''} />
                </Field>
                <Field label={t('Email')}>
                    <Input name="email" defaultValue={filters.email ?? ''} />
                </Field>
                <Field label={t('Role')}>
                    <Select name="role" defaultValue={filters.role ?? ''}>
                        <option value="">{t('All')}</option>
                        <option value="admin">{t('Admin')}</option>
                        <option value="super_admin">{t('Super admin')}</option>
                    </Select>
                </Field>
                <Field label={t('Status')}>
                    <Select name="status" defaultValue={filters.status ?? ''}>
                        <option value="">{t('All')}</option>
                        {Object.entries(statusLabels).map(([value, label]) => (
                            <option key={value} value={value}>
                                {t(label)}
                            </option>
                        ))}
                    </Select>
                </Field>
            </FilterCard>

            <Table
                columns={[
                    t('Admin'),
                    t('Mobile phone'),
                    t('Role'),
                    t('Status'),
                    t('Created by'),
                    t('Created at'),
                    t('Actions'),
                ]}
                isEmpty={admins.data.length === 0}
                emptyText={t('No admins found.')}
            >
                {admins.data.map((admin) => (
                    <Row key={admin.id}>
                        <Cell>
                            <div className="flex items-center gap-gutter-sm">
                                <Avatar person={admin} />
                                <div className="flex flex-col">
                                    <span className="text-title-sm">{fullName(admin)}</span>
                                    <span className="text-body-sm text-velvet-text-muted">{admin.email}</span>
                                </div>
                            </div>
                        </Cell>
                        <Cell className="font-mono">{admin.mobile_phone ?? '—'}</Cell>
                        <Cell>
                            <Badge tone={admin.role === 'super_admin' ? 'info' : 'primary'}>
                                {t(roleLabels[admin.role])}
                            </Badge>
                        </Cell>
                        <Cell>
                            <StatusBadge status={admin.status} />
                        </Cell>
                        <Cell>{admin.creator ? fullName(admin.creator) : '—'}</Cell>
                        <Cell className="tabular-nums">{formatDate(admin.created_at, locale)}</Cell>
                        <Cell>
                            <div className="flex items-center gap-gutter-xs">
                                <IconButton icon="edit" label={t('Edit')} href={`/admins/${admin.id}/edit`} />
                                <DeleteButton
                                    href={`/admins/${admin.id}`}
                                    message={t('Are you sure you want to delete this admin?')}
                                />
                            </div>
                        </Cell>
                    </Row>
                ))}
            </Table>
            <Pagination paginator={admins} />
        </AppLayout>
    );
}
