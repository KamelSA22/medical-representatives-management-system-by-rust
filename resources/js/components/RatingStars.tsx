import Icon from '@/components/Icon';
import { useTranslation } from '@/lib/i18n';
import { ratingLabels, ratingStars } from '@/lib/labels';
import type { PerformanceRating } from '@/types/models';

export default function RatingStars({ rating }: { rating: PerformanceRating }) {
    const { t } = useTranslation();
    const stars = ratingStars[rating];

    return (
        <span className="inline-flex items-center gap-gutter-xs" title={t(ratingLabels[rating])}>
            {[1, 2, 3, 4, 5].map((star) => (
                <Icon
                    key={star}
                    name="star"
                    className={`text-[16px] ${star <= stars ? 'text-amber-400' : 'text-velvet-border'}`}
                />
            ))}
        </span>
    );
}
