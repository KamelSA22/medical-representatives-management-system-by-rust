import { usePage } from '@inertiajs/react';

import ConversationList from '@/components/ConversationList';
import EmptyState from '@/components/EmptyState';
import LiveReload from '@/components/LiveReload';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { useTranslation } from '@/lib/i18n';
import type { Conversation } from '@/types/models';

export default function ConversationsIndex({ conversations }: { conversations: Conversation[] }) {
    const { t } = useTranslation();
    const userId = usePage().props.auth.user?.id;

    return (
        <AppLayout title={t('Conversations')}>
            <LiveReload channel={`users.${userId}`} events={['MessageSent']} only={['conversations']} />
            <PageHeader title={t('Live chats')} description={t('Private conversations with your colleagues.')} />
            <div className="flex flex-col overflow-hidden rounded-lg border border-velvet-border bg-velvet-surface lg:flex-row">
                <ConversationList conversations={conversations} />
                <div className="hidden flex-1 items-center justify-center lg:flex">
                    <EmptyState icon="chat" text={t('Select a conversation to start chatting.')} />
                </div>
            </div>
        </AppLayout>
    );
}
