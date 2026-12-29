export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

const NE_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
export const toNeDigits = (s: string | number) => String(s).replace(/\d/g, (d) => NE_DIGITS[+d]);

/** NPR formatting: रू 1,250 */
export function npr(n: number, lang: 'en' | 'ne' = 'en'): string {
  const s = Math.round(n).toLocaleString('en-IN');
  return `रू ${lang === 'ne' ? toNeDigits(s) : s}`;
}

export const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
export const fmtDateTime = (iso: string) => `${fmtDate(iso)}, ${fmtTime(iso)}`;
export const minutesUntil = (iso: string) => Math.round((new Date(iso).getTime() - Date.now()) / 60000);

export function timeAgo(iso: string): string {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return `${Math.round(h / 24)} d ago`;
}

export const initials = (name: string) => name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
export const maskPhone = (p: string) => p.replace(/(\+977 98)\d{4}(\d{4})/, '$1XXXX$2');
export const validNepalPhone = (p: string) => /^(\+977[\s-]?)?9[78]\d{8}$/.test(p.replace(/\s/g, '').replace(/^\+977/, '+977'));
export const normalizePhone = (p: string) => {
  const d = p.replace(/\D/g, '').replace(/^977/, '');
  return `+977 ${d}`;
};
