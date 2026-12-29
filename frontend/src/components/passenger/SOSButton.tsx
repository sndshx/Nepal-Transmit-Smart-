import { useEffect, useRef, useState } from 'react';
import { ShieldAlert, X } from 'lucide-react';
import Button from '@/components/common/Button';
import { useT } from '@/i18n';
import { cn } from '@/utils/format';

interface SOSButtonProps {
  onTrigger: () => void | Promise<void>;
  disabled?: boolean;
  loading?: boolean;
}

/**
 * Dual-mode SOS button:
 * - Press & hold for 2 seconds, OR
 * - Tap once to start a 5-second cancellable countdown.
 */
export default function SOSButton({ onTrigger, disabled, loading }: SOSButtonProps) {
  const { tr } = useT();
  const [holding, setHolding] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const holdTimer = useRef<number | null>(null);
  const holdStart = useRef<number>(0);
  const triggeredRef = useRef(false);

  const clearHold = () => {
    if (holdTimer.current) {
      window.clearInterval(holdTimer.current);
      holdTimer.current = null;
    }
    setHolding(false);
    setHoldProgress(0);
  };

  useEffect(() => () => clearHold(), []);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      setCountdown(null);
      onTrigger();
      return;
    }
    const id = window.setTimeout(() => setCountdown((c) => (c !== null ? c - 1 : null)), 1000);
    return () => window.clearTimeout(id);
  }, [countdown, onTrigger]);

  const startHold = () => {
    if (disabled || loading || countdown !== null) return;
    triggeredRef.current = false;
    setHolding(true);
    holdStart.current = Date.now();
    holdTimer.current = window.setInterval(() => {
      const elapsed = Date.now() - holdStart.current;
      const pct = Math.min(100, (elapsed / 2000) * 100);
      setHoldProgress(pct);
      if (pct >= 100) {
        triggeredRef.current = true;
        clearHold();
        onTrigger();
      }
    }, 40);
  };

  const endHold = () => {
    if (!holding) return;
    const elapsed = Date.now() - holdStart.current;
    clearHold();
    // Short tap (< 350ms) starts the 5s cancellable countdown
    if (!triggeredRef.current && elapsed < 350 && !disabled && !loading) {
      setCountdown(5);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative flex items-center justify-center">
        <span
          className={cn(
            'absolute h-44 w-44 rounded-full bg-danger/20 transition-transform',
            (holding || countdown !== null) ? 'animate-ping' : 'scale-95',
          )}
          aria-hidden
        />
        <button
          type="button"
          disabled={disabled || loading}
          onPointerDown={startHold}
          onPointerUp={endHold}
          onPointerLeave={clearHold}
          onPointerCancel={clearHold}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !disabled && !loading && countdown === null) {
              e.preventDefault();
              setCountdown(5);
            }
          }}
          aria-label={tr('Emergency SOS button. Hold 2 seconds or tap for 5 second countdown.', 'आपतकालीन SOS बटन। २ सेकेन्ड थिच्नुहोस् वा ५ सेकेन्ड काउन्टडाउनको लागि ट्याप गर्नुहोस्।')}
          className={cn(
            'relative flex h-36 w-36 select-none flex-col items-center justify-center rounded-full border-4 border-white/40 bg-gradient-to-br from-danger to-red-700 text-white shadow-lift transition active:scale-95 disabled:opacity-50 dark:border-white/20',
          )}
        >
          {holding && (
            <svg className="pointer-events-none absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100" aria-hidden>
              <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="5" />
              <circle
                cx="50"
                cy="50"
                r="46"
                fill="none"
                stroke="#ffffff"
                strokeWidth="5"
                strokeDasharray={289}
                strokeDashoffset={289 - (289 * holdProgress) / 100}
                strokeLinecap="round"
              />
            </svg>
          )}
          <ShieldAlert className="h-10 w-10" aria-hidden />
          <span className="mt-1 text-2xl font-extrabold tracking-wider">
            {countdown !== null ? countdown : 'SOS'}
          </span>
          <span className="text-[11px] font-semibold text-red-100">
            {loading
              ? tr('Sending…', 'पठाउँदै…')
              : countdown !== null
                ? tr('Alerting…', 'सूचना जाँदै…')
                : holding
                  ? tr('Keep holding…', 'थामिरहनुहोस्…')
                  : tr('Hold 2s / Tap', '२ सेकेन्ड थिच्नुहोस्')}
          </span>
        </button>
      </div>

      {countdown !== null && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCountdown(null)}
          className="border-danger text-danger hover:bg-danger/10 dark:border-red-400 dark:text-red-300"
        >
          <X className="h-4 w-4" aria-hidden />
          {tr('Cancel SOS', 'SOS रद्द गर्नुहोस्')} ({countdown}s)
        </Button>
      )}
    </div>
  );
}
