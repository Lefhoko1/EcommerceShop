import type { CategoryId, PaletteTone } from '../../models/Product';

/**
 * Illustrated product imagery drawn from the palette, so the shop has no
 * external image dependencies. Swap for <img> once real photography exists.
 */
const TONES: Record<PaletteTone, { bg: string; bg2: string; ink: string; accent: string }> = {
  espresso: { bg: '#612A00', bg2: '#94511E', ink: '#FFE2CC', accent: '#FAC196' },
  cinnamon: { bg: '#94511E', bg2: '#C78350', ink: '#FFE2CC', accent: '#612A00' },
  caramel: { bg: '#C78350', bg2: '#FAC196', ink: '#612A00', accent: '#FFE2CC' },
  apricot: { bg: '#FAC196', bg2: '#FFE2CC', ink: '#612A00', accent: '#C78350' },
  cream: { bg: '#FFE2CC', bg2: '#FAC196', ink: '#612A00', accent: '#94511E' },
};

function Glyph({ categoryId, ink, accent }: { categoryId: CategoryId; ink: string; accent: string }) {
  switch (categoryId) {
    case 'leather':
      return (
        <g>
          <path d="M72 78c0-16 12-26 28-26s28 10 28 26" fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" />
          <rect x="52" y="76" width="96" height="76" rx="12" fill={ink} />
          <rect x="62" y="96" width="76" height="6" rx="3" fill={accent} opacity="0.7" />
          <circle cx="100" cy="99" r="7" fill={accent} />
        </g>
      );
    case 'ceramics':
      return (
        <g>
          <path d="M80 56h40c0 10-6 14-6 22 0 10 26 18 26 42 0 22-18 34-40 34s-40-12-40-34c0-24 26-32 26-42 0-8-6-12-6-22z" fill={ink} />
          <path d="M66 118c20 8 48 8 68 0" stroke={accent} strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'coffee':
      return (
        <g>
          <path d="M86 40c-6 8 6 12 0 20M100 36c-6 8 6 12 0 20M114 40c-6 8 6 12 0 20" stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.8" />
          <path d="M58 76h76v40c0 22-17 36-38 36s-38-14-38-36z" fill={ink} />
          <path d="M134 86h8a14 14 0 0 1 0 28h-10" stroke={ink} strokeWidth="7" fill="none" />
          <rect x="48" y="152" width="104" height="8" rx="4" fill={ink} opacity="0.85" />
          <rect x="70" y="88" width="52" height="6" rx="3" fill={accent} opacity="0.7" />
        </g>
      );
    case 'textiles':
      return (
        <g>
          <rect x="46" y="62" width="108" height="34" rx="8" fill={ink} />
          <rect x="52" y="98" width="100" height="30" rx="8" fill={accent} />
          <rect x="46" y="130" width="108" height="30" rx="8" fill={ink} opacity="0.85" />
          <path d="M60 79h80M60 145h80" stroke={accent} strokeWidth="3" strokeDasharray="6 6" />
        </g>
      );
    case 'candles':
      return (
        <g>
          <path d="M100 38c10 14 12 22 0 34-12-12-10-20 0-34z" fill={accent} />
          <path d="M100 52c4 6 4 10 0 14-4-4-4-8 0-14z" fill={ink} opacity="0.6" />
          <rect x="98" y="70" width="4" height="12" fill={ink} />
          <rect x="66" y="82" width="68" height="78" rx="10" fill={ink} />
          <rect x="66" y="104" width="68" height="22" fill={accent} opacity="0.6" />
        </g>
      );
  }
}

interface ProductArtProps {
  categoryId: CategoryId;
  tone: PaletteTone;
  label: string;
  className?: string;
}

export function ProductArt({ categoryId, tone, label, className }: ProductArtProps) {
  const t = TONES[tone];
  const gradientId = `art-${categoryId}-${tone}`;
  return (
    <svg className={className} viewBox="0 0 200 200" role="img" aria-label={label} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={gradientId} cx="30%" cy="25%" r="90%">
          <stop offset="0%" stopColor={t.bg2} />
          <stop offset="100%" stopColor={t.bg} />
        </radialGradient>
      </defs>
      <rect width="200" height="200" fill={`url(#${gradientId})`} />
      <ellipse cx="100" cy="166" rx="62" ry="8" fill="#000" opacity="0.12" />
      <Glyph categoryId={categoryId} ink={t.ink} accent={t.accent} />
    </svg>
  );
}
