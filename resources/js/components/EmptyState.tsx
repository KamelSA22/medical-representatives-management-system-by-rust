import Icon from '@/components/Icon';

export default function EmptyState({ icon = 'inbox', text }: { icon?: string; text: string }) {
    return (
        <div className="flex flex-col items-center gap-gutter-sm py-gutter-xl text-center text-velvet-text-muted">
            <Icon name={icon} className="text-[32px]" />
            <span className="text-body-md">{text}</span>
        </div>
    );
}
