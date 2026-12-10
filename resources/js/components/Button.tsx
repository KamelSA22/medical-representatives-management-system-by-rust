import { Link } from '@inertiajs/react';
import type { ComponentProps, ReactNode } from 'react';

import Icon from '@/components/Icon';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

const variants: Record<Variant, string> = {
    primary: 'bg-accent-sky text-velvet-bg hover:bg-accent-sky-hover active:bg-accent-sky-active font-semibold',
    secondary: 'bg-velvet-border text-velvet-text hover:bg-velvet-border-hover',
    danger: 'bg-accent-rose text-white hover:bg-red-600 font-semibold',
    ghost: 'text-velvet-text-muted hover:bg-velvet-surface hover:text-velvet-text',
};

const base =
    'inline-flex min-h-10 cursor-pointer items-center justify-center gap-gutter-sm rounded-md px-gutter-lg text-label-md transition-colors disabled:cursor-not-allowed disabled:opacity-60';

interface ButtonProps extends ComponentProps<'button'> {
    variant?: Variant;
    icon?: string;
    children: ReactNode;
}

export default function Button({ variant = 'primary', icon, children, className = '', ...props }: ButtonProps) {
    return (
        <button type="button" className={`${base} ${variants[variant]} ${className}`} {...props}>
            {icon && <Icon name={icon} />}
            {children}
        </button>
    );
}

interface ButtonLinkProps extends ComponentProps<typeof Link> {
    variant?: Variant;
    icon?: string;
    children: ReactNode;
}

export function ButtonLink({ variant = 'primary', icon, children, className = '', ...props }: ButtonLinkProps) {
    return (
        <Link className={`${base} ${variants[variant]} ${className}`} {...props}>
            {icon && <Icon name={icon} />}
            {children}
        </Link>
    );
}

/** A small square button holding only an icon, as used in table rows. */
export function IconButton({
    icon,
    label,
    tone = 'sky',
    href,
    onClick,
}: {
    icon: string;
    label: string;
    tone?: 'sky' | 'emerald' | 'rose' | 'violet';
    href?: string;
    onClick?: () => void;
}) {
    const tones = {
        sky: 'text-accent-sky hover:border-accent-sky',
        emerald: 'text-accent-emerald hover:border-accent-emerald',
        rose: 'text-accent-rose hover:border-accent-rose',
        violet: 'text-accent-violet hover:border-accent-violet',
    };
    const className = `flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-velvet-border bg-velvet-input ${tones[tone]}`;

    if (href) {
        return (
            <Link href={href} aria-label={label} title={label} className={className}>
                <Icon name={icon} className="text-[16px]" />
            </Link>
        );
    }

    return (
        <button type="button" aria-label={label} title={label} onClick={onClick} className={className}>
            <Icon name={icon} className="text-[16px]" />
        </button>
    );
}
