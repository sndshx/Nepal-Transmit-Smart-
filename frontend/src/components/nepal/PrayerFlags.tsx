const COLORS = ['#2563EB', '#F8FAFC', '#DC2626', '#16A34A', '#FACC15']; // blue, white, red, green, yellow

/** Five-color Tibetan-style prayer flags swaying on a string (decorative). */
export default function PrayerFlags({ count = 28 }: { count?: number }) {
  return (
    <div aria-hidden className="pointer-events-none relative h-7 w-full overflow-hidden">
      <svg className="absolute inset-x-0 top-0 h-2 w-full" preserveAspectRatio="none" viewBox="0 0 100 4"><path d="M0 0.5 Q50 3.5 100 0.5" fill="none" stroke="#94A3B8" strokeWidth="0.35" /></svg>
      <div className="flex w-full justify-between px-1 pt-[3px]">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className="block h-4 w-3 origin-top animate-sway rounded-b-[2px] shadow-sm" style={{ background: COLORS[i % 5], animationDelay: `${(i % 7) * 0.25}s`, marginTop: Math.sin((i / count) * Math.PI) * 6 }} />
        ))}
      </div>
    </div>
  );
}
