import { Link, usePage } from '@inertiajs/react';

import Avatar from '@/components/Avatar';
import EmptyState from '@/components/EmptyState';
import { ButtonLink } from '@/components/Button';
import { fullName } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { roleLabels } from '@/lib/labels';
import type { Conversation, User } from '@/types/models';

/** The person on the other side of the conversation from the signed-in user. */
export function otherParticipant(conversation: Conversation, me: User): User | undefined {
    return conversation.first_user_id === me.id ? conversation.second_user : conversation.first_user;
}

export default function ConversationList({
    conversations,
    activeId,
}: {
    conversations: Conversation[];
    activeId?: number;
}) {
    const { t } = useTranslation();
    const me = usePage().props.auth.user as User;

    return (
        <aside className="flex flex-col border-velvet-border lg:w-80 lg:shrink-0 lg:border-e">
            <div className="flex items-center justify-between border-b border-velvet-border p-gutter-md">
                <h2 className="font-display text-title-lg">{t('Conversations')}</h2>
                <ButtonLink href="/conversations/create" icon="edit_square" className="min-h-9 px-gutter-md">
                    {t('New')}
                </ButtonLink>
            </div>
            {conversations.length === 0 ? (
                <EmptyState icon="forum" text={t('No conversations yet.')} />
            ) : (
                <ul className="max-h-[60vh] divide-y divide-velvet-border overflow-y-auto">
                    {conversations.map((conversation) => {
                        const other = otherParticipant(conversation, me);
                        const unread = conversation.messages_count ?? 0;

                        return (
                            <li key={conversation.id}>
                                <Link
                                    href={`/conversations/${conversation.id}`}
                                    className={`flex items-center gap-gutter-sm p-gutter-md transition-colors hover:bg-velvet-surface-hover ${conversation.id === activeId ? 'bg-velvet-active' : ''}`}
                                >
                                    {other && <Avatar person={other} />}
                                    <span className="flex min-w-0 flex-1 flex-col">
                                        <span className="truncate text-title-sm">{other && fullName(other)}</span>
                                        <span className="text-label-sm text-velvet-text-muted">
                                            {other && t(roleLabels[other.role])}
                                        </span>
                                    </span>
                                    {unread > 0 && (
                                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-sky px-1 text-label-sm text-velvet-bg tabular-nums">
                                            {unread}
                                        </span>
                                    )}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </aside>
    );
}
