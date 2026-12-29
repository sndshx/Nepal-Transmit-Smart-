import { useCallback, useEffect, useState } from 'react';

export const KATHMANDU = { lat: 27.7056, lng: 85.3146 };

/** Geolocation with a Kathmandu (Ratna Park) fallback when denied/unsupported. */
export function useGeolocation(auto = true) {
  const [pos, setPos] = useState<{ lat: number; lng: number }>(KATHMANDU);
  const [status, setStatus] = useState<'idle' | 'loading' | 'granted' | 'fallback'>('idle');

  const locate = useCallback(() => {
    if (!('geolocation' in navigator)) { setStatus('fallback'); return; }
    setStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const near = Math.abs(p.coords.latitude - 27.7) < 3 && Math.abs(p.coords.longitude - 85.3) < 3;
        setPos(near ? { lat: p.coords.latitude, lng: p.coords.longitude } : KATHMANDU);
        setStatus(near ? 'granted' : 'fallback');
      },
      () => setStatus('fallback'),
      { timeout: 6000 },
    );
  }, []);

  useEffect(() => { if (auto) locate(); }, [auto, locate]);
  return { ...pos, status, locate };
}
