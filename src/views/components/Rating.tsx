import { formatCount } from '../converters';

interface RatingProps {
  value: number;
  count: number;
  compact?: boolean;
}

export function Rating({ value, count, compact = false }: RatingProps) {
  const percent = `${(value / 5) * 100}%`;
  return (
    <p className="rating">
      <span className="rating__stars" aria-hidden="true">
        <span className="rating__fill" style={{ width: percent }}>★★★★★</span>
        ★★★★★
      </span>
      <span className="visually-hidden">Rated {value.toFixed(1)} out of 5 from {count} reviews</span>
      <span className="rating__text" aria-hidden="true">
        {value.toFixed(1)} {compact ? `(${formatCount(count)})` : `· ${formatCount(count)} reviews`}
      </span>
    </p>
  );
}
