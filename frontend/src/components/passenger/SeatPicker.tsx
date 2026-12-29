import { Disc } from 'lucide-react';
import { useT } from '@/i18n';
import { cn } from '@/utils/format';
import { toast } from '@/store/notificationStore';

interface SeatPickerProps {
  capacity: number;
  taken: number[];
  selected: number[];
  onChange: (seats: number[]) => void;
  max?: number;
}

/** Interactive bus/tempo seat layout grid with live taken-seat disabling. */
export default function SeatPicker({ capacity, taken, selected, onChange, max = 6 }: SeatPickerProps) {
  const { tr } = useT();
  const colsPerRow = capacity <= 12 ? 3 : 4;
  const rows = Math.ceil(capacity / colsPerRow);

  const toggle = (num: number) => {
    if (taken.includes(num)) return;
    if (selected.includes(num)) {
      onChange(selected.filter((s) => s !== num));
      return;
    }
    if (selected.length >= max) {
      toast.warning(tr(`Maximum ${max} seats per booking`, `एक पटकमा अधिकतम ${max} सिट मात्र`));
      return;
    }
    onChange([...selected, num].sort((a, b) => a - b));
  };

  return (
    <div className="card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
          {tr('Select seats', 'सिट छान्नुहोस्')}
        </h3>
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          {selected.length}/{max} {tr('selected', 'छानिएको')}
        </span>
      </div>

      {/* Legend */}
      <div className="mb-4 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
        <span className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-black/15 bg-white dark:border-white/20 dark:bg-navy-700" />
          {tr('Available', 'खाली')}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded bg-primary" />
          {tr('Selected', 'छानिएको')}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded bg-slate-300 dark:bg-white/20" />
          {tr('Taken', 'बुक भएको')}
        </span>
      </div>

      {/* Vehicle cabin */}
      <div className="mx-auto max-w-[280px] rounded-2xl border border-black/10 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/5">
        <div className="mb-3 flex items-center justify-between border-b border-dashed border-black/10 pb-2 text-[11px] font-bold text-slate-400 dark:border-white/10">
          <span>{tr('DOOR', 'ढोका')}</span>
          <span className="flex items-center gap-1">
            <Disc className="h-4 w-4 text-slate-500" />
            {tr('DRIVER', 'चालक')}
          </span>
        </div>

        <div className="space-y-2">
          {Array.from({ length: rows }, (_, r) => {
            const rowSeats = Array.from({ length: colsPerRow }, (__, c) => r * colsPerRow + c + 1).filter(
              (n) => n <= capacity,
            );
            const splitAt = colsPerRow === 4 ? 2 : 1;
            const left = rowSeats.slice(0, splitAt);
            const right = rowSeats.slice(splitAt);
            return (
              <div key={r} className="flex items-center justify-between gap-3">
                <div className="flex gap-1.5">
                  {left.map((n) => (
                    <SeatButton key={n} num={n} isTaken={taken.includes(n)} isSelected={selected.includes(n)} onClick={() => toggle(n)} />
                  ))}
                </div>
                <div className="w-4" aria-hidden />
                <div className="flex gap-1.5">
                  {right.map((n) => (
                    <SeatButton key={n} num={n} isTaken={taken.includes(n)} isSelected={selected.includes(n)} onClick={() => toggle(n)} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SeatButton({ num, isTaken, isSelected, onClick }: { num: number; isTaken: boolean; isSelected: boolean; onClick: () => void }) {
  const { tr } = useT();
  return (
    <button
      type="button"
      disabled={isTaken}
      aria-pressed={isSelected}
      aria-label={`${tr('Seat', 'सिट')} ${num}${isTaken ? ` (${tr('Taken', 'बुक भएको')})` : ''}`}
      onClick={onClick}
      className={cn(
        'flex h-10 w-10 items-center justify-center rounded-xl border text-xs font-extrabold transition',
        isTaken && 'cursor-not-allowed border-transparent bg-slate-300 text-slate-500 dark:bg-white/15 dark:text-slate-500',
        !isTaken && !isSelected && 'border-black/15 bg-white text-slate-800 hover:border-primary dark:border-white/15 dark:bg-navy-700 dark:text-slate-100',
        isSelected && 'border-primary bg-primary text-white shadow-soft',
      )}
    >
      {num}
    </button>
  );
}
