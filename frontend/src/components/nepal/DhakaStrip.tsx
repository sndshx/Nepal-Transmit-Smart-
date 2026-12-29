import { cn } from '@/utils/format';

/** Dhaka-fabric pattern divider: crimson, blue, marigold geometric repeat. */
export default function DhakaStrip({ className, height = 14 }: { className?: string; height?: number }) {
  const id = 'dhaka-' + height;
  return (
    <svg aria-hidden className={cn('block w-full', className)} height={height} role="presentation">
      <defs>
        <pattern id={id} width="28" height="14" patternUnits="userSpaceOnUse" patternTransform={`scale(${height / 14})`}>
          <rect width="28" height="14" fill="#DC143C" />
          <path d="M0 7 7 0l7 7-7 7z" fill="#003893" />
          <path d="M14 7 21 0l7 7-7 7z" fill="#F4A300" />
          <path d="M3.5 7 7 3.5 10.5 7 7 10.5z" fill="#FFF8F0" />
          <path d="M17.5 7 21 3.5 24.5 7 21 10.5z" fill="#DC143C" />
          <rect y="0" width="28" height="1.2" fill="#FFF8F0" opacity=".7" />
          <rect y="12.8" width="28" height="1.2" fill="#FFF8F0" opacity=".7" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
