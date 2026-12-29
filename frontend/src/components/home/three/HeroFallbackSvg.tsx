interface HeroFallbackSvgProps {
  dark?: boolean;
  className?: string;
}

export default function HeroFallbackSvg({ dark = false, className = '' }: HeroFallbackSvgProps) {
  return (
    <div
      className={`relative h-full w-full overflow-hidden ${className}`}
      style={{
        background: dark
          ? 'linear-gradient(180deg, #040814 0%, #0A1530 55%, #162447 100%)'
          : 'linear-gradient(180deg, #8EC5FC 0%, #FDE2E4 45%, #F4A300 95%)',
      }}
    >
      <svg viewBox="0 0 1440 720" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
        {dark ? (
          <g fill="#FFF8E7" opacity="0.75">
            <circle cx="180" cy="110" r="2" />
            <circle cx="340" cy="70" r="1.5" />
            <circle cx="520" cy="130" r="2" />
            <circle cx="760" cy="80" r="1.8" />
            <circle cx="980" cy="120" r="2.2" />
            <circle cx="1180" cy="90" r="1.5" />
            <circle cx="1310" cy="150" r="2" />
            <circle cx="1140" cy="140" r="34" fill="#FDE68A" opacity="0.9" />
          </g>
        ) : (
          <circle cx="1080" cy="170" r="68" fill="#F4A300" opacity="0.45" />
        )}
        {/* Back Himalayan Peaks */}
        <polygon points="0,480 220,210 430,480" fill={dark ? '#1E293B' : '#64748B'} />
        <polygon points="220,210 155,290 205,275 245,295 285,290" fill="#F8FAFC" />
        <polygon points="290,480 560,160 830,480" fill={dark ? '#0F172A' : '#475569'} />
        <polygon points="560,160 475,268 535,245 585,275 645,268" fill="#FFFFFF" />
        <polygon points="690,480 990,190 1280,480" fill={dark ? '#1E293B' : '#64748B'} />
        <polygon points="990,190 912,282 970,264 1020,290 1070,282" fill="#F8FAFC" />
        <polygon points="1080,480 1310,235 1440,400 1440,480" fill={dark ? '#0F172A' : '#475569'} />
        {/* Valley & Road */}
        <rect x="0" y="470" width="1440" height="250" fill={dark ? '#070C1A' : '#1E3A2F'} opacity="0.9" />
        <path d="M-40,620 Q360,540 720,590 T1480,560 L1480,650 Q1080,670 720,635 T-40,675 Z" fill={dark ? '#1E293B' : '#334155'} />
        <path d="M-40,645 Q360,565 720,612 T1480,585" stroke="#F4A300" strokeWidth="4" strokeDasharray="24 18" fill="none" />
        {/* Stylized Nepali Bus */}
        <g transform="translate(880, 520)">
          <rect x="0" y="0" width="150" height="58" rx="12" fill="#DC143C" />
          <rect x="8" y="8" width="134" height="20" rx="5" fill="#93C5FD" />
          <rect x="0" y="34" width="150" height="8" fill="#F4A300" />
          <circle cx="32" cy="58" r="13" fill="#0F172A" />
          <circle cx="32" cy="58" r="6" fill="#94A3B8" />
          <circle cx="118" cy="58" r="13" fill="#0F172A" />
          <circle cx="118" cy="58" r="6" fill="#94A3B8" />
        </g>
      </svg>
    </div>
  );
}
