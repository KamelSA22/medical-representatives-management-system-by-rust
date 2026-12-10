import type { ComponentProps, ReactNode } from 'react';

const control =
    'w-full min-h-10 rounded-sm border border-velvet-border bg-velvet-input px-gutter-md py-gutter-xs text-body-md text-velvet-text placeholder:text-velvet-placeholder focus:border-accent-sky focus:bg-velvet-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-sky aria-invalid:border-accent-rose';

interface FieldProps {
    label: string;
    error?: string;
    hint?: string;
    required?: boolean;
    children: ReactNode;
    className?: string;
}

/** A labelled form control with its validation error underneath. */
export function Field({ label, error, hint, required = false, children, className = '' }: FieldProps) {
    return (
        <label className={`flex flex-col gap-gutter-xs ${className}`}>
            <span className="text-label-md text-velvet-text-muted">
                {label}
                {required && <span className="text-accent-rose"> *</span>}
            </span>
            {children}
            {hint && !error && <span className="text-body-sm text-velvet-placeholder">{hint}</span>}
            {error && <span className="text-body-sm text-accent-rose">{error}</span>}
        </label>
    );
}

export function Input({ className = '', ...props }: ComponentProps<'input'>) {
    return <input className={`${control} ${className}`} {...props} />;
}

export function Select({ className = '', children, ...props }: ComponentProps<'select'>) {
    return (
        <select className={`${control} ${className}`} {...props}>
            {children}
        </select>
    );
}

export function Textarea({ className = '', ...props }: ComponentProps<'textarea'>) {
    return <textarea rows={4} className={`${control} py-gutter-sm ${className}`} {...props} />;
}

export function FileInput({ className = '', ...props }: ComponentProps<'input'>) {
    return (
        <input
            type="file"
            className={`${control} py-gutter-sm file:me-gutter-md file:rounded-sm file:border-0 file:bg-velvet-border file:px-gutter-md file:py-gutter-xs file:text-velvet-text ${className}`}
            {...props}
        />
    );
}

/** The grid that lays a form's fields out in columns. */
export function FormGrid({ children }: { children: ReactNode }) {
    return <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">{children}</div>;
}
