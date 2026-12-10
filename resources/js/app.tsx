import '../css/app.css';

import { createInertiaApp, router } from '@inertiajs/react';
import { configureEcho } from '@laravel/echo-react';

import { realtimeEnabled } from '@/lib/realtime';

// Passed explicitly: Echo's own reading of these variables happens in Vite's prebundled copy, which can keep stale values...
if (realtimeEnabled) {
    configureEcho({
        broadcaster: 'reverb',
        namespace: false,
        key: import.meta.env.VITE_REVERB_APP_KEY,
        wsHost: import.meta.env.VITE_REVERB_HOST,
        wsPort: Number(import.meta.env.VITE_REVERB_PORT),
        wssPort: Number(import.meta.env.VITE_REVERB_PORT),
        forceTLS: import.meta.env.VITE_REVERB_SCHEME === 'https',
        enabledTransports: ['ws', 'wss'],
    });
}

void createInertiaApp({
    serverHead: true,
    progress: {
        color: '#0EA5E9',
    },
});

if (import.meta.env.DEV && typeof document !== 'undefined') {
    document.addEventListener('laravel:restarted', (event) => {
        event.preventDefault();
        router.reload();
    });
}
