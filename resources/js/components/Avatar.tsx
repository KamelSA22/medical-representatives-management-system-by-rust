import { initials, storageUrl } from '@/lib/format';

interface AvatarProps {
    person: { first_name: string; last_name: string; profile_pic?: string | null };
    size?: 'sm' | 'md' | 'lg' | 'xl';
}

const sizes = {
    sm: 'h-8 w-8 text-label-sm',
    md: 'h-9 w-9 text-title-sm',
    lg: 'h-14 w-14 text-title-lg',
    xl: 'h-24 w-24 text-headline-md',
};

export default function Avatar({ person, size = 'md' }: AvatarProps) {
    const picture = storageUrl(person.profile_pic ?? null);

    if (picture) {
        return (
            <img
                src={picture}
                alt=""
                className={`${sizes[size]} shrink-0 rounded-full border-2 border-accent-sky object-cover`}
            />
        );
    }

    return (
        <div
            className={`${sizes[size]} flex shrink-0 items-center justify-center rounded-full bg-info-container font-display text-on-info-container`}
        >
            {initials(person)}
        </div>
    );
}
