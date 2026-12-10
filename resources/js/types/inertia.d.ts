import type { Setting, User } from './models';

export type Locale = 'ar' | 'en';

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            settings: Setting;
            locale: Locale;
            status: string | null;
            auth: { user: User | null };
            unread: { messages: number; ticket_messages: number } | null;
        };
        flashDataType: {
            success?: string;
            error?: string;
        };
    }
}
