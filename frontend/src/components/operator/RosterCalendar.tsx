import { ChevronLeft, ChevronRight, Plus, Calendar } from 'lucide-react';
import { useT } from '@/i18n';
import { cn } from '@/utils/format';
import Button from '@/components/common/Button';
import type { RosterShift } from '@/services/collections';
import type { User } from '@/types/user';
import type { Vehicle } from '@/types/vehicle';

export type ShiftSlot = 'morning' | 'day' | 'evening';

interface RosterCalendarProps {
  shifts: RosterShift[];
  weekStart: Date;
  drivers: User[];
  vehicles: Vehicle[];
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onToday: () => void;
  onAddClick: (date: string, shift: ShiftSlot) => void;
  onEditShift: (shift: RosterShift) => void;
}

const SLOTS: { key: ShiftSlot; en: string; ne: string; time: string }[] = [
  { key: 'morning', en: 'Morning', ne: 'बिहान', time: '05:30 – 11:30' },
  { key: 'day', en: 'Day', ne: 'दिउँसो', time: '11:30 – 17:30' },
  { key: 'evening', en: 'Evening', ne: 'बेलुका', time: '17:30 – 22:30' },
];

const DAY_NAMES = [
  { en: 'Mon', ne: 'सोम' },
  { en: 'Tue', ne: 'मंगल' },
  { en: 'Wed', ne: 'बुध' },
  { en: 'Thu', ne: 'बिही' },
  { en: 'Fri', ne: 'शुक्र' },
  { en: 'Sat', ne: 'शनि' },
  { en: 'Sun', ne: 'आइत' },
];

const isoDate = (d: Date) => d.toISOString().slice(0, 10);

export default function RosterCalendar({
  shifts,
  weekStart,
  drivers,
  vehicles,
  onPrevWeek,
  onNextWeek,
  onToday,
  onAddClick,
  onEditShift,
}: RosterCalendarProps) {
  const { tr } = useT();
  const todayIso = isoDate(new Date());

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return { date: d, iso: isoDate(d), label: DAY_NAMES[i] };
  });

  const driverMap = new Map(drivers.map((d) => [d.id, d]));
  const vehicleMap = new Map(vehicles.map((v) => [v.id, v]));

  const rangeLabel = `${days[0].date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })} – ${days[6].date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`;

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/5 px-4 py-3 dark:border-white/10">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-primary" aria-hidden />
          <span className="text-sm font-bold text-slate-900 dark:text-white">{rangeLabel}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="sm" onClick={onPrevWeek} aria-label={tr('Previous week', 'अघिल्लो हप्ता')}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={onToday}>
            {tr('This week', 'यो हप्ता')}
          </Button>
          <Button variant="outline" size="sm" onClick={onNextWeek} aria-label={tr('Next week', 'अर्को हप्ता')}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left text-xs">
          <thead>
            <tr className="bg-slate-50 dark:bg-white/5">
              <th className="w-28 border-b border-r border-black/5 px-3 py-2.5 font-bold uppercase tracking-wide text-slate-500 dark:border-white/10 dark:text-slate-400">
                {tr('Shift', 'शिफ्ट')}
              </th>
              {days.map((d) => {
                const isToday = d.iso === todayIso;
                return (
                  <th
                    key={d.iso}
                    className={cn(
                      'border-b border-black/5 px-3 py-2.5 font-bold dark:border-white/10',
                      isToday ? 'bg-primary/10 text-primary' : 'text-slate-700 dark:text-slate-200',
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span>{tr(d.label.en, d.label.ne)}</span>
                      <span className={cn('rounded-md px-1.5 py-0.5 text-[11px]', isToday ? 'bg-primary text-white' : 'text-slate-500 dark:text-slate-400')}>
                        {d.date.getDate()}
                      </span>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {SLOTS.map((slot) => (
              <tr key={slot.key} className="border-b border-black/5 last:border-b-0 dark:border-white/10">
                <td className="border-r border-black/5 bg-slate-50/50 px-3 py-3 align-top dark:border-white/10 dark:bg-white/[0.02]">
                  <p className="font-bold text-slate-900 dark:text-white">{tr(slot.en, slot.ne)}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{slot.time}</p>
                </td>
                {days.map((d) => {
                  const cellShifts = shifts.filter((s) => s.date === d.iso && s.shift === slot.key);
                  return (
                    <td
                      key={`${d.iso}-${slot.key}`}
                      className={cn(
                        'min-w-[115px] border-r border-black/5 p-2 align-top last:border-r-0 dark:border-white/10',
                        d.iso === todayIso && 'bg-primary/[0.02]',
                      )}
                    >
                      <div className="space-y-1.5">
                        {cellShifts.map((s) => {
                          const drv = driverMap.get(s.driverId);
                          const veh = vehicleMap.get(s.vehicleId);
                          return (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => onEditShift(s)}
                              className="w-full rounded-xl border border-black/5 bg-white p-2 text-left shadow-sm transition hover:border-primary/40 hover:shadow dark:border-white/10 dark:bg-navy-600 dark:hover:border-primary/60"
                            >
                              <p className="truncate font-bold text-slate-900 dark:text-white">
                                {drv?.name ?? tr('Unknown driver', 'अज्ञात चालक')}
                              </p>
                              <p className="mt-0.5 truncate text-[11px] font-medium text-secondary dark:text-blue-300">
                                {veh?.plate ?? s.vehicleId}
                              </p>
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => onAddClick(d.iso, slot.key)}
                          aria-label={tr(`Add ${slot.en} shift on ${d.iso}`, `${d.iso} मा ${slot.ne} शिफ्ट थप्नुहोस्`)}
                          className="flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-slate-300 py-1 text-[11px] font-semibold text-slate-500 transition hover:border-primary hover:text-primary dark:border-white/15 dark:text-slate-400 dark:hover:border-primary dark:hover:text-primary"
                        >
                          <Plus className="h-3 w-3" /> {tr('Assign', 'थप्नुहोस्')}
                        </button>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
