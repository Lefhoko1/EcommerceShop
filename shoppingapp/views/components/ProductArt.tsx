/**
 * Inline SVG line art per product (`art`) on a tinted shelf (`tone`) —
 * the same drawings and colours as the original shop, no image files needed.
 */
import type { ArtKind, Tone } from '../../models/types';

export const SHELF_BACKGROUND: Record<Tone, string> = {
  teal: 'linear-gradient(168deg,#DCEDE8,#B8D8CF)',
  grey: 'linear-gradient(168deg,#EDF1F3,#CFD8DC)',
  clay: 'linear-gradient(168deg,#F3EAE4,#DCC9BE)',
  ink: 'linear-gradient(168deg,#CFE0DC,#9BBDB5)',
};

const STROKE: Record<Tone, string> = { teal: '#004B49', grey: '#37474F', clay: '#6D4C41', ink: '#00312F' };

const PATHS: Record<ArtKind, string[]> = {
  mug: ['M30 34h44l-5 52H35l-5-52z', 'M74 44h9a9 9 0 0 1 0 19h-8', 'M24 92h58'],
  bowl: ['M18 46c13-11 58-11 71 0-4 28-17 41-35 41S22 74 18 46z', 'M27 57c11 7 44 7 55 0', 'M20 94h68'],
  vase: [
    'M41 22h27c-2 12-7 18-7 27 0 13 17 20 17 46 0 18-10 27-23 27s-23-9-23-27c0-26 17-33 17-46 0-9-5-15-8-27z',
    'M38 68c11 6 24 6 35 0',
  ],
  linen: ['M33 28h42v56H33z', 'M33 46h42M47 28v56', 'M26 92h58'],
  candle: ['M40 84h28l5-38H35l5 38z', 'M47 46V30a7 7 0 0 1 14 0v16', 'M26 92h58', 'M68 32c7 3 11 9 11 16'],
  jug: ['M32 30h44l-5 56H37l-5-56z', 'M32 30c0-6 44-6 44 0', 'M43 48c9 4 20 4 29 0', 'M26 94h60'],
  plate: [
    'M14 54c0-16 18-26 40-26s40 10 40 26-18 28-40 28S14 70 14 54z',
    'M28 54c0-9 11-15 26-15s26 6 26 15-11 16-26 16-26-7-26-16z',
  ],
  box: ['M20 40l34-16 34 16v34L54 90 20 74V40z', 'M20 40l34 16 34-16M54 56v34'],
};

interface ProductArtProps {
  art: ArtKind;
  tone: Tone;
  size?: number;
  className?: string;
}

export function ProductArt({ art, tone, size = 132, className }: ProductArtProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 108 108"
      fill="none"
      stroke={STROKE[tone]}
      strokeWidth={2.3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[art].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
