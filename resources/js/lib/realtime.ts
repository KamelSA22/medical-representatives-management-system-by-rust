/** Real-time updates work only once Reverb's key is set in .env (VITE_REVERB_APP_KEY). */
export const realtimeEnabled = Boolean(import.meta.env.VITE_REVERB_APP_KEY);
