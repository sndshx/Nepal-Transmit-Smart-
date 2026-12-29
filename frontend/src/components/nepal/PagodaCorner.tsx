import { cn } from '@/utils/format';

type Corner = 'tl' | 'tr' | 'bl' | 'br';

const ROTATE: Record<Corner, string> = {
  tl: '',
  tr: 'scale-x-[-1]',
  bl: 'scale-y-[-1]',
  br: 'scale-[-1]',
};

/** Decorative Newari pagoda & mandala line-art corner ornament. */
export default function PagodaCorner({
  position = 'tl',
  className,
}: {
  position?: Corner;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      className={cn(
        'pointer-events-none select-none text-primary/20 dark:text-accent/20',
        ROTATE[position],
        className,
      )}
      fill="none"
    >
      {/* Corner frame */}
      <path
        d="M6 114V18C6 11.4 11.4 6 18 6h96"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M14 96V22c0-4.4 3.6-8 8-8h74"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />
      {/* Mandala quarter-lotus */}
      <path
        d="M14 14a42 42 0 0 1 42 42M14 14a28 28 0 0 1 28 28"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path
        d="M14 30c8-2 14-8 16-16M14 44c14-4 26-16 30-30"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      {/* Stylized Newari pagoda spire */}
      <path
        d="M26 26l6-8 6 8M23 32h18M21 38h22M28 26v12M36 26v12"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="15" r="2" fill="currentColor" />
    </svg>
  );
}
