import { storageUrl } from '@/lib/format';

/** The platform's mark: the uploaded logo when there is one, otherwise the crescent clipboard icon. */
export default function Logo({ logo, className = 'h-9 w-9' }: { logo?: string | null; className?: string }) {
    return (
        <img
            src={storageUrl(logo ?? null) ?? '/favicon.svg?v=2'}
            alt=""
            className={`${className} shrink-0 rounded-md object-cover`}
        />
    );
}
