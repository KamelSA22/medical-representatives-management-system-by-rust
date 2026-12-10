import { router } from '@inertiajs/react';

import Avatar from '@/components/Avatar';
import Badge from '@/components/Badge';
import FilterCard from '@/components/FilterCard';
import { Field, Input, Select } from '@/components/Form';
import EmptyState from '@/components/EmptyState';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import AppLayout from '@/layouts/AppLayout';
import { fullName } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { roleLabels } from '@/lib/labels';
import type { Paginator, Role, User } from '@/types/models';

interface CreateConversationProps {
    contacts: Paginator<User>;
    filters: { name: string | null; role: Role | null };
}

export default function CreateConversation({ contacts, filters }: CreateConversationProps) {
    const { t } = useTranslation();

    return (
        <AppLayout title={t('New conversation')}>
            <PageHeader title={t('New conversation')} description={t('Choose who you want to talk to.')} />

            <FilterCard action="/conversations/create" total={contacts.total}>
                <Field label={t('Name')}>
                    <Input name="name" defaultValue={filters.name ?? ''} />
                </Field>
                <Field label={t('Role')}>
                    <Select name="role" defaultValue={filters.role ?? ''}>
                        <option value="">{t('All')}</option>
                        {Object.entries(roleLabels).map(([value, label]) => (
                            <option key={value} value={value}>
                                {t(label)}
                            </option>
                        ))}
                    </Select>
                </Field>
            </FilterCard>

            {contacts.data.length === 0 && <EmptyState icon="person_search" text={t('Nobody matches your search.')} />}
            <div className="grid gap-gutter-md sm:grid-cols-2 xl:grid-cols-4">
                {contacts.data.map((contact) => (
                    <button
                        key={contact.id}
                        type="button"
                        onClick={() => router.post('/conversations', { user_id: contact.id })}
                        className="flex cursor-pointer flex-col items-center gap-gutter-sm rounded-lg border border-velvet-border bg-velvet-surface p-gutter-lg text-center transition-colors hover:border-accent-sky hover:bg-velvet-surface-hover"
                    >
                        <Avatar person={contact} size="lg" />
                        <span className="text-title-sm">{fullName(contact)}</span>
                        <Badge tone="primary">{t(roleLabels[contact.role])}</Badge>
                    </button>
                ))}
            </div>
            <Pagination paginator={contacts} />
        </AppLayout>
    );
}
