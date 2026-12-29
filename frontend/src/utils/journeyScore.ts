export interface ScoreInput { minutes: number; fare: number; crowd: 'low' | 'medium' | 'high'; delayMin: number }
export interface ScoreResult { score: number; time: number; fare: number; crowd: number; delay: number; label: 'Excellent' | 'Good' | 'Fair' | 'Poor' }

export const SCORE_WEIGHTS = { time: 0.35, fare: 0.25, crowd: 0.2, delay: 0.2 } as const;

/** Smart Journey Score (0-100): weighted time, fare, crowd, delay. Each sub-score is 0-100 (higher is better). */
export function journeyScore(i: ScoreInput): ScoreResult {
  const time = clamp(100 - (i.minutes - 15) * 1.4);
  const fare = clamp(100 - (i.fare - 15) * 1.6);
  const crowd = i.crowd === 'low' ? 95 : i.crowd === 'medium' ? 65 : 30;
  const delay = clamp(100 - i.delayMin * 6);
  const score = Math.round(time * SCORE_WEIGHTS.time + fare * SCORE_WEIGHTS.fare + crowd * SCORE_WEIGHTS.crowd + delay * SCORE_WEIGHTS.delay);
  const label = score >= 80 ? 'Excellent' : score >= 65 ? 'Good' : score >= 45 ? 'Fair' : 'Poor';
  return { score, time: Math.round(time), fare: Math.round(fare), crowd, delay: Math.round(delay), label };
}
const clamp = (n: number) => Math.max(0, Math.min(100, n));
