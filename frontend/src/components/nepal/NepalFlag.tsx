/** Nepal national flag (double pennon) as inline SVG. Proportions follow the constitutional ratio approx. */
export default function NepalFlag({ className = 'h-10 w-auto', title = 'Flag of Nepal' }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 110 136" className={className} role="img" aria-label={title}>
      <title>{title}</title>
      <path d="M6 4v128h0L100 76H46L100 4z" fill="#DC143C" stroke="#003893" strokeWidth="6" strokeLinejoin="round" />
      <g fill="#fff">
        <path d="M26 30a11 11 0 0 0 13 6 11 11 0 0 1-13-6z" opacity="0" />
        <circle cx="27" cy="40" r="7.5" />
        <path d="M18 34a9 9 0 0 1 18 0z" fill="#DC143C" />
        {Array.from({ length: 8 }, (_, i) => <path key={i} transform={`rotate(${i * 45} 27 40)`} d="M27 27l1.8 4h-3.6z" />)}
        <circle cx="27" cy="104" r="12" />
        {Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30} 27 104)`} d="M27 88l2.6 6h-5.2z" />)}
      </g>
    </svg>
  );
}
