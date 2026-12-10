import type { ReactNode } from 'react';

import Icon from '@/components/Icon';

interface TableProps {
    columns: string[];
    children: ReactNode;
    isEmpty?: boolean;
    emptyText?: string;
}

export default function Table({ columns, children, isEmpty = false, emptyText = '' }: TableProps) {
    return (
        <div className="overflow-hidden rounded-lg border border-velvet-border bg-velvet-surface">
            <div className="overflow-x-auto">
                <table className="w-full border-collapse text-start">
                    <thead className="border-b-2 border-velvet-border bg-velvet-input">
                        <tr>
                            {columns.map((column) => (
                                <th
                                    key={column}
                                    className="border-e border-velvet-border px-gutter-md py-gutter-sm text-start text-label-sm whitespace-nowrap text-accent-sky last:border-e-0"
                                >
                                    {column}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-velvet-border">
                        {isEmpty ? (
                            <tr>
                                <td colSpan={columns.length} className="px-gutter-md py-section text-center">
                                    <div className="flex flex-col items-center gap-gutter-sm text-velvet-text-muted">
                                        <Icon name="inbox" className="text-[32px]" />
                                        <span className="text-body-md">{emptyText}</span>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            children
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export function Row({ children }: { children: ReactNode }) {
    return (
        <tr className="transition-colors odd:bg-velvet-surface even:bg-velvet-input hover:bg-velvet-surface-hover">
            {children}
        </tr>
    );
}

export function Cell({ children, className = '' }: { children?: ReactNode; className?: string }) {
    return (
        <td
            className={`border-e border-velvet-border px-gutter-md py-gutter-md text-body-md last:border-e-0 ${className}`}
        >
            {children}
        </td>
    );
}
