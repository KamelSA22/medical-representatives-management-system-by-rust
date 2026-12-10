/** Small dependency-free charts drawn with CSS and SVG, in the design's style. */

interface Point {
    label: string;
    value: number;
}

export function BarChart({
    data,
    suffix = '',
    color = 'bg-accent-sky',
}: {
    data: Point[];
    suffix?: string;
    color?: string;
}) {
    const max = Math.max(1, ...data.map((point) => point.value));

    return (
        <div className="flex h-56 items-end gap-gutter-sm" dir="ltr">
            {data.map((point) => (
                <div key={point.label} className="flex h-full flex-1 flex-col items-center justify-end gap-gutter-xs">
                    <span className="text-label-sm text-velvet-text-muted tabular-nums">
                        {point.value}
                        {suffix}
                    </span>
                    <div
                        className={`w-full max-w-10 rounded-t-sm ${color} transition-all`}
                        style={{ height: `${(point.value / max) * 100}%`, minHeight: point.value > 0 ? 4 : 0 }}
                    />
                    <span className="truncate text-label-sm text-velvet-text-muted">{point.label}</span>
                </div>
            ))}
        </div>
    );
}

export function LineChart({ data }: { data: Point[] }) {
    const width = 600;
    const height = 200;
    const padding = 24;
    const max = Math.max(1, ...data.map((point) => point.value));
    const step = data.length > 1 ? (width - padding * 2) / (data.length - 1) : 0;
    const points = data.map((point, index) => ({
        x: padding + index * step,
        y: height - padding - (point.value / max) * (height - padding * 2),
        ...point,
    }));
    const line = points.map((point) => `${point.x},${point.y}`).join(' ');

    return (
        <div dir="ltr" className="flex flex-col gap-gutter-xs">
            <svg viewBox={`0 0 ${width} ${height}`} className="h-56 w-full" preserveAspectRatio="none">
                {[0.25, 0.5, 0.75].map((fraction) => (
                    <line
                        key={fraction}
                        x1={padding}
                        x2={width - padding}
                        y1={padding + fraction * (height - padding * 2)}
                        y2={padding + fraction * (height - padding * 2)}
                        className="stroke-velvet-border"
                        strokeDasharray="4 4"
                    />
                ))}
                <polyline
                    points={line}
                    fill="none"
                    className="stroke-accent-sky"
                    strokeWidth={3}
                    strokeLinejoin="round"
                />
                {points.map((point) => (
                    <circle
                        key={point.label}
                        cx={point.x}
                        cy={point.y}
                        r={4}
                        className="fill-accent-sky stroke-velvet-bg"
                        strokeWidth={2}
                    >
                        <title>{`${point.label}: ${point.value}`}</title>
                    </circle>
                ))}
            </svg>
            <div className="flex justify-between px-gutter-md">
                {data.map((point) => (
                    <span key={point.label} className="text-label-sm text-velvet-text-muted">
                        {point.label}
                    </span>
                ))}
            </div>
        </div>
    );
}

interface Segment {
    label: string;
    value: number;
    color: string;
}

/** A ring split into segments, with the first segment's share in the middle. */
export function DonutChart({ segments, centerLabel }: { segments: Segment[]; centerLabel?: string }) {
    const total = segments.reduce((sum, segment) => sum + segment.value, 0);
    const radius = 60;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    return (
        <div className="flex flex-col items-center gap-gutter-md sm:flex-row">
            <svg viewBox="0 0 160 160" className="h-40 w-40 -rotate-90">
                <circle cx={80} cy={80} r={radius} fill="none" className="stroke-velvet-input" strokeWidth={20} />
                {total > 0 &&
                    segments.map((segment) => {
                        const length = (segment.value / total) * circumference;
                        const circle = (
                            <circle
                                key={segment.label}
                                cx={80}
                                cy={80}
                                r={radius}
                                fill="none"
                                stroke={segment.color}
                                strokeWidth={20}
                                strokeDasharray={`${length} ${circumference - length}`}
                                strokeDashoffset={-offset}
                            />
                        );
                        offset += length;

                        return circle;
                    })}
                {centerLabel && (
                    <text
                        x={80}
                        y={88}
                        textAnchor="middle"
                        className="rotate-90 fill-velvet-text font-display text-[22px]"
                        transform="rotate(90 80 80)"
                    >
                        {centerLabel}
                    </text>
                )}
            </svg>
            <ul className="flex flex-col gap-gutter-sm">
                {segments.map((segment) => (
                    <li key={segment.label} className="flex items-center gap-gutter-sm text-body-md">
                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: segment.color }} />
                        <span className="text-velvet-text-muted">{segment.label}</span>
                        <span className="font-display tabular-nums">{segment.value}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

/** A horizontal progress bar for a percentage. */
export function ProgressBar({ value, color = 'bg-accent-emerald' }: { value: number; color?: string }) {
    return (
        <div className="h-2 w-full overflow-hidden rounded-full bg-velvet-input">
            <div
                className={`h-full rounded-full ${color}`}
                style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
            />
        </div>
    );
}

export const chartColors = {
    sky: '#0ea5e9',
    emerald: '#10b981',
    indigo: '#818cf8',
    rose: '#ef4444',
    violet: '#a855f7',
    cyan: '#06b6d4',
};
