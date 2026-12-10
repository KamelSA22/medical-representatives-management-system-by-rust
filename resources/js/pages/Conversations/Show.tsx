import { usePage } from '@inertiajs/react';

import Avatar from '@/components/Avatar';
import ChatThread from '@/components/ChatThread';
import ConversationList, { otherParticipant } from '@/components/ConversationList';
import LiveReload from '@/components/LiveReload';
import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';
import { fullName } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { roleLabels } from '@/lib/labels';
import type { Conversation, User } from '@/types/models';

export default function ShowConversation({
    conversation,
    conversations,
}: {
    conversation: Conversation;
    conversations: Conversation[];
}) {
    const { t } = useTranslation();
    const me = usePage().props.auth.user as User;
    const other = otherParticipant(conversation, me);

    return (
        <AppLayout title={other ? fullName(other) : t('Conversations')}>
            <LiveReload
                channel={`conversations.${conversation.id}`}
                events={['MessageSent']}
                only={['conversation', 'conversations']}
            />
            <PageHeader title={t('Live chats')} />
            <div className="flex flex-col overflow-hidden rounded-lg border border-velvet-border bg-velvet-surface lg:flex-row">
                <div className="hidden lg:flex">
                    <ConversationList conversations={conversations} activeId={conversation.id} />
                </div>
                <section className="flex flex-1 flex-col">
                    {other && (
                        <header className="flex items-center gap-gutter-sm border-b border-velvet-border p-gutter-md">
                            <Avatar person={other} />
                            <div className="flex flex-col">
                                <span className="text-title-sm">{fullName(other)}</span>
                                <span className="text-label-sm text-velvet-text-muted">
                                    {t(roleLabels[other.role])}
                                    {other.mobile_phone && ` · ${other.mobile_phone}`}
                                </span>
                            </div>
                        </header>
                    )}
                    <ChatThread
                        action={`/conversations/${conversation.id}/messages`}
                        messages={(conversation.messages ?? []).map((message) => ({
                            ...message,
                            mine: message.sender_id === me.id,
                        }))}
                    />
                </section>
            </div>
        </AppLayout>
    );
}
