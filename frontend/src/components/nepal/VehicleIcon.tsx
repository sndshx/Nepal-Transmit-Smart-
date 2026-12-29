import type { VehicleType } from '@/types/vehicle';

/** Truck-art style vehicle illustrations: micro-bus, Safa tempo (electric three-wheeler) and big bus. */
export default function VehicleIcon({ type, className = 'h-12 w-auto' }: { type: VehicleType; className?: string }) {
  if (type === 'tempo') {
    return (
      <svg viewBox="0 0 120 80" className={className} role="img" aria-label="Safa tempo">
        <path d="M14 56V34q0-14 20-14h42q14 0 22 16l8 14v6z" fill="#16A34A" stroke="#14532D" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M30 26h26v18H24zm32 0h16l10 18H62z" fill="#E0F2FE" stroke="#14532D" strokeWidth="2" />
        <path d="M14 50h92" stroke="#F4A300" strokeWidth="3" /><path d="M14 54h92" stroke="#DC143C" strokeWidth="2" strokeDasharray="4 3" />
        <circle cx="34" cy="60" r="9" fill="#1E293B" /><circle cx="34" cy="60" r="4" fill="#F4A300" />
        <circle cx="90" cy="60" r="9" fill="#1E293B" /><circle cx="90" cy="60" r="4" fill="#F4A300" />
        <path d="M44 6l4 8h-8z M52 4l-8 8" fill="none" /><circle cx="26" cy="38" r="3" fill="#F4A300" />
      </svg>
    );
  }
  const big = type === 'bus';
  return (
    <svg viewBox="0 0 160 80" className={className} role="img" aria-label={big ? 'Big bus' : 'Micro-bus'}>
      <path d={big ? 'M8 58V22q0-8 8-8h112q14 0 20 14l6 14v16z' : 'M10 58V30q0-10 10-14l20-6h56q14 0 22 16l10 16v16z'} fill={big ? '#DC143C' : '#003893'} stroke="#0B1220" strokeWidth="2.5" strokeLinejoin="round" />
      <g fill="#E0F2FE" stroke="#0B1220" strokeWidth="1.8">
        {(big ? [22, 50, 78, 106] : [32, 60, 88]).map((x) => <rect key={x} x={x} y={big ? 22 : 24} width="22" height="16" rx="2" />)}
        <path d={big ? 'M134 22h12l8 16h-20z' : 'M118 26h8l10 14h-18z'} />
      </g>
      <path d="M8 46h150" stroke="#F4A300" strokeWidth="4" />
      <path d="M8 52h150" stroke="#FFF8F0" strokeWidth="2" strokeDasharray="6 4" />
      <path d={big ? 'M60 8l4-4 4 4 4-4 4 4' : 'M56 6l4-4 4 4 4-4 4 4'} stroke="#F4A300" strokeWidth="2" fill="none" />
      <circle cx={big ? 40 : 38} cy="60" r="10" fill="#1E293B" /><circle cx={big ? 40 : 38} cy="60" r="4.5" fill="#F4A300" />
      <circle cx={big ? 120 : 112} cy="60" r="10" fill="#1E293B" /><circle cx={big ? 120 : 112} cy="60" r="4.5" fill="#F4A300" />
    </svg>
  );
}
