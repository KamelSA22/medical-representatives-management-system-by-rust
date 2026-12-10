import { useEcho } from '@laravel/echo-react';
import { router } from '@inertiajs/react';

import { realtimeEnabled } from '@/lib/realtime';

interface LiveReloadProps {
    channel: string;
    events: string[];
    /** The page props to reload when one of the events arrives. */
    only: string[];
    /** Runs as well whenever one of the events arrives, such as playing a sound. */
    onEvent?: () => void;
}

function Listener({ channel, events, only, onEvent }: LiveReloadProps) {
    useEcho(channel, events, () => {
        onEvent?.();
        router.reload({ only });
    });

    return null;
}

/** Reloads some of the page's props whenever the server broadcasts one of the events. */
export default function LiveReload(props: LiveReloadProps) {
    return realtimeEnabled ? <Listener {...props} /> : null;
}
