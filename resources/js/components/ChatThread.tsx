import { Form } from '@inertiajs/react';
import { useEffect, useRef } from 'react';

import Button from '@/components/Button';
import EmptyState from '@/components/EmptyState';
import { intlLocale } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';

export interface ChatMessage {
    id: number;
    body: string;
    created_at: string;
    mine: boolean;
}

interface ChatThreadProps {
    messages: ChatMessage[];
    /** Where the composer posts a new message; without it the thread is read-only. */
    action?: string;
    closedText?: string;
}

export default function ChatThread({ messages, action, closedText }: ChatThreadProps) {
    const { t, locale } = useTranslation();
    const bottom = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottom.current?.scrollIntoView({ block: 'end' });
    }, [messages.length]);

    return (
        <div className="flex min-h-[420px] flex-1 flex-col">
            <div className="flex max-h-[60vh] flex-1 flex-col gap-gutter-sm overflow-y-auto p-gutter-md">
                {messages.length === 0 && <EmptyState icon="forum" text={t('No messages yet. Say hello!')} />}
                {messages.map((message) => (
                    <div key={message.id} className={`flex ${message.mine ? 'justify-start' : 'justify-end'}`}>
                        <div
                            className={`flex max-w-[75%] flex-col gap-gutter-xs rounded-xl px-gutter-md py-gutter-sm ${
                                message.mine
                                    ? 'rounded-ss-sm bg-blue-600 text-white'
                                    : 'rounded-se-sm bg-velvet-active text-velvet-text'
                            }`}
                        >
                            <p className="text-body-md break-words whitespace-pre-line">{message.body}</p>
                            <time
                                className={`text-label-sm ${message.mine ? 'text-blue-100' : 'text-velvet-text-muted'}`}
                            >
                                {new Date(message.created_at).toLocaleString(intlLocale(locale), {
                                    dateStyle: 'short',
                                    timeStyle: 'short',
                                })}
                            </time>
                        </div>
                    </div>
                ))}
                <div ref={bottom} />
            </div>

            {action ? (
                <Form
                    action={action}
                    method="post"
                    resetOnSuccess
                    options={{ preserveScroll: true }}
                    className="flex items-end gap-gutter-sm border-t border-velvet-border p-gutter-md"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="flex flex-1 flex-col gap-gutter-xs">
                                <textarea
                                    name="body"
                                    rows={1}
                                    required
                                    placeholder={t('Write a message…')}
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter' && !event.shiftKey) {
                                            event.preventDefault();
                                            event.currentTarget.form?.requestSubmit();
                                        }
                                    }}
                                    className="min-h-11 w-full resize-none rounded-md border border-velvet-border bg-velvet-input px-gutter-md py-gutter-sm text-body-md placeholder:text-velvet-placeholder focus:border-accent-sky focus:outline-none"
                                />
                                {errors.body && <span className="text-body-sm text-accent-rose">{errors.body}</span>}
                            </div>
                            <Button type="submit" icon="send" disabled={processing} className="min-h-11">
                                {t('Send')}
                            </Button>
                        </>
                    )}
                </Form>
            ) : (
                closedText && (
                    <p className="border-t border-velvet-border p-gutter-md text-center text-body-sm text-velvet-text-muted">
                        {closedText}
                    </p>
                )
            )}
        </div>
    );
}
