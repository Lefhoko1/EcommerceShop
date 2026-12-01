import { formatMoney } from '../converters';

interface PriceProps {
  cents: number;
  compareAtCents?: number;
  size?: 'md' | 'lg';
}

export function Price({ cents, compareAtCents, size = 'md' }: PriceProps) {
  const onSale = compareAtCents !== undefined && compareAtCents > cents;
  return (
    <p className={`price price--${size}`}>
      <span className={onSale ? 'price__current price__current--sale' : 'price__current'}>
        {onSale && <span className="visually-hidden">Sale price </span>}
        {formatMoney(cents)}
      </span>
      {onSale && (
        <s className="price__compare">
          <span className="visually-hidden">Original price </span>
          {formatMoney(compareAtCents)}
        </s>
      )}
    </p>
  );
}
