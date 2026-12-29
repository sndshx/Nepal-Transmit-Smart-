import { toNeDigits } from './format';

export const BS_MONTHS = ['Baisakh', 'Jestha', 'Ashadh', 'Shrawan', 'Bhadra', 'Ashwin', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'];
export const BS_MONTHS_NE = ['बैशाख', 'जेठ', 'असार', 'श्रावण', 'भदौ', 'असोज', 'कार्तिक', 'मंसिर', 'पौष', 'माघ', 'फागुन', 'चैत'];

// Month lengths per BS year; anchor: 1 Baisakh 2083 = 14 April 2026.
const YEARS: Record<number, number[]> = {
  2082: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2083: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2084: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2085: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
};
const ANCHOR = Date.UTC(2026, 3, 14);

export interface BsDate { year: number; month: number; day: number }

/** Approximate AD -> BS conversion (supported range ~2082-2085 BS). */
export function adToBs(date = new Date()): BsDate {
  let diff = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - ANCHOR) / 864e5);
  let year = 2083;
  while (diff < 0 && YEARS[year - 1]) { year--; diff += YEARS[year].reduce((a, b) => a + b, 0); }
  while (YEARS[year]) {
    const len = YEARS[year].reduce((a, b) => a + b, 0);
    if (diff < len) break;
    diff -= len; year++;
  }
  const months = YEARS[year] ?? YEARS[2083];
  let m = 0;
  while (m < 11 && diff >= months[m]) { diff -= months[m]; m++; }
  return { year, month: m, day: diff + 1 };
}

export function formatBs(date = new Date(), lang: 'en' | 'ne' = 'en'): string {
  const b = adToBs(date);
  return lang === 'ne' ? toNeDigits(`${b.day} ${BS_MONTHS_NE[b.month]} ${b.year}`).replace(BS_MONTHS_NE[b.month], BS_MONTHS_NE[b.month]) : `${b.day} ${BS_MONTHS[b.month]} ${b.year} BS`;
}
