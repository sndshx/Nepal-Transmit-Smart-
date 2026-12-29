import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDownUp, MapPin, Mic, Search, Sparkles, Clock, Wallet } from 'lucide-react';
import { cols } from '@/services/collections';
import { recommend, type Recommendation } from '@/services/aiService';
import type { TripOption } from '@/services/tripService';
import { useBookingStore } from '@/store/bookingStore';
import { useVoiceSearch } from '@/hooks/useVoiceSearch';
import { useT } from '@/i18n';
import Button from '@/components/common/Button';
import { npr, cn } from '@/utils/format';
import { toast } from '@/store/notificationStore';
import { useAuth } from '@/hooks/useAuth';

/** Autocomplete stop input (bilingual). Value is a stop id. */
export function StopPicker({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (id: string) => void; placeholder?: string }) {
  const { lang } = useT();
  const stops = cols.stops.all();
  const sel = stops.find((s) => s.id === value);
  const [q, setQ] = useState(sel ? (lang === 'ne' ? sel.nameNe : sel.name) : '');
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const s = stops.find((x) => x.id === value); setQ(s ? (lang === 'ne' ? s.nameNe : s.name) : ''); }, [value, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h); }, []);
  const list = useMemo(() => stops.filter((s) => !q || sel?.name === q || s.name.toLowerCase().includes(q.toLowerCase()) || s.nameNe.includes(q) || s.city.toLowerCase().includes(q.toLowerCase())).slice(0, 7), [q, stops, sel]);
  const pick = (id: string) => { onChange(id); setOpen(false); };
  return (
    <div className="relative" ref={ref}>
      <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">{label}</label>
      <div className="relative">
        <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" />
        <input role="combobox" aria-expanded={open} aria-autocomplete="list" aria-label={label} className="input-base pl-9" placeholder={placeholder} value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(0); if (value) onChange(''); }} onFocus={() => setOpen(true)}
          onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => Math.min(h + 1, list.length - 1)); } else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); } else if (e.key === 'Enter' && open && list[hi]) { e.preventDefault(); pick(list[hi].id); } else if (e.key === 'Escape') setOpen(false); }} />
      </div>
      {open && list.length > 0 && (
        <ul role="listbox" className="card absolute z-30 mt-1 max-h-60 w-full overflow-auto p-1 shadow-lift">
          {list.map((s, i) => (
            <li key={s.id} role="option" aria-selected={i === hi}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(s.id)} className={cn('flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm', i === hi ? 'bg-primary/10' : 'hover:bg-slate-100 dark:hover:bg-white/10')}>
                <span className="font-semibold">{lang === 'ne' ? s.nameNe : s.name}</span><span className="text-xs text-slate-500">{s.city}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Best / Cheapest / Fastest preview chips. */
function Preview({ rec }: { rec: Recommendation }) {
  const { tr } = useT();
  const items: { label: string; icon: JSX.Element; o?: TripOption; sub: string }[] = [
    { label: tr('Best', 'उत्तम'), icon: <Sparkles className="h-4 w-4" />, o: rec.best, sub: rec.best ? `${tr('Score', 'स्कोर')} ${rec.best.score.score}` : '' },
    { label: tr('Cheapest', 'सस्तो'), icon: <Wallet className="h-4 w-4" />, o: rec.cheapest, sub: rec.cheapest ? npr(rec.cheapest.fare) : '' },
    { label: tr('Fastest', 'छिटो'), icon: <Clock className="h-4 w-4" />, o: rec.fastest, sub: rec.fastest ? `${rec.fastest.minutes} min` : '' },
  ];
  return (
    <div className="mt-3 grid grid-cols-3 gap-2" aria-live="polite">
      {items.map((i) => (
        <div key={i.label} className="rounded-xl border border-black/5 bg-slate-50 p-2.5 text-center dark:border-white/10 dark:bg-white/5">
          <div className="mx-auto mb-1 flex items-center justify-center gap-1 text-xs font-bold text-primary">{i.icon}{i.label}</div>
          <div className="text-sm font-extrabold">{i.o ? i.sub : '—'}</div>
          <div className="truncate text-[10px] text-slate-500">{i.o?.route.name ?? ''}</div>
        </div>
      ))}
    </div>
  );
}

/** From/To search with autocomplete, voice search and a live Best/Cheapest/Fastest preview. */
export default function SearchCard({ variant = 'hero', className }: { variant?: 'hero' | 'app'; className?: string }) {
  const { t, tr, lang } = useT();
  const nav = useNavigate();
  const { isAuthed } = useAuth();
  const draft = useBookingStore();
  const [from, setFrom] = useState(draft.fromId || 'st-kalanki');
  const [to, setTo] = useState(draft.toId || 'st-koteshwor');
  const [rec, setRec] = useState<Recommendation>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!from || !to || from === to) { setRec(undefined); return; }
    let live = true;
    recommend({ fromId: from, toId: to }).then((r) => { if (live) setRec(r); });
    return () => { live = false; };
  }, [from, to]);

  const onVoice = useCallback((text: string) => {
    const hits = cols.stops.all().filter((s) => text.toLowerCase().includes(s.name.toLowerCase()) || text.includes(s.nameNe));
    if (hits[0]) setFrom(hits[0].id);
    if (hits[1]) setTo(hits[1].id);
    toast.info(tr('Heard', 'सुनियो'), text);
  }, [tr]);
  const voice = useVoiceSearch(lang, onVoice);

  const submit = () => {
    if (!from || !to) { toast.warning(tr('Choose both stops', 'दुवै स्टप छान्नुहोस्')); return; }
    if (from === to) { toast.warning(tr('From and To must differ', 'सुरु र गन्तव्य फरक हुनुपर्छ')); return; }
    setBusy(true);
    draft.set({ fromId: from, toId: to });
    nav(isAuthed ? '/app/search' : '/login', { state: { from: '/app/search' } });
  };

  return (
    <div className={cn('card p-4 sm:p-5', variant === 'hero' && 'shadow-lift', className)}>
      <div className="grid gap-3">
        <StopPicker label={t('from')} value={from} onChange={setFrom} placeholder={tr('e.g. Kalanki', 'जस्तै: कलंकी')} />
        <div className="relative flex justify-center">
          <button type="button" aria-label={tr('Swap stops', 'स्टप साट्नुहोस्')} onClick={() => { setFrom(to); setTo(from); }} className="-my-1.5 rounded-full border border-black/10 bg-white p-2 text-secondary shadow-soft transition hover:rotate-180 dark:border-white/10 dark:bg-navy-700 dark:text-blue-300"><ArrowDownUp className="h-4 w-4" /></button>
        </div>
        <StopPicker label={t('to')} value={to} onChange={setTo} placeholder={tr('e.g. Koteshwor', 'जस्तै: कोटेश्वर')} />
      </div>
      <div className="mt-4 flex gap-2">
        <Button full size="lg" onClick={submit} loading={busy}><Search className="h-5 w-5" />{t('search')}</Button>
        <button type="button" aria-label={tr('Voice search', 'आवाजबाट खोज्नुहोस्')} aria-pressed={voice.listening} onClick={() => { if (!voice.supported) { toast.info(tr('Voice search not supported', 'भ्वाइस सर्च समर्थित छैन'), tr('Please type your stops instead.', 'कृपया स्टप टाइप गर्नुहोस्।')); return; } voice.listening ? voice.stop() : voice.start(); }}
          className={cn('rounded-xl border px-4 transition', voice.listening ? 'animate-pulse border-primary bg-primary text-white' : 'border-black/10 text-slate-600 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10')}><Mic className="h-5 w-5" /></button>
      </div>
      {rec && <Preview rec={rec} />}
      {rec && !rec.best && <p className="mt-3 text-center text-xs text-slate-500">{tr(rec.message, rec.messageNe)}</p>}
    </div>
  );
}
