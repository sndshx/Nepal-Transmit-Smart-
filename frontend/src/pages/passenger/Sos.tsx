import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, MapPin, Phone, ShieldAlert, Users } from 'lucide-react';
import SOSButton from '@/components/passenger/SOSButton';
import Card from '@/components/common/Card';
import Badge, { statusTone } from '@/components/common/Badge';
import Input from '@/components/common/Input';
import { useCurrentUser } from '@/hooks/useAuth';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import * as sosService from '@/services/sosService';
import { toast } from '@/store/notificationStore';
import { cn, timeAgo } from '@/utils/format';

const CATEGORIES = [
  { id: 'Medical emergency', en: 'Medical', ne: 'स्वास्थ्य' },
  { id: 'Harassment / unsafe behaviour', en: 'Safety / Harassment', ne: 'असुरक्षा' },
  { id: 'Road accident', en: 'Accident', ne: 'दुर्घटना' },
  { id: 'Vehicle breakdown', en: 'Breakdown', ne: 'गाडी बिग्रियो' },
];

const EMERGENCY_NUMBERS = [
  { label: 'Police', labelNe: 'प्रहरी', num: '100' },
  { label: 'Ambulance', labelNe: 'एम्बुलेन्स', num: '102' },
  { label: 'Fire', labelNe: 'दमकल', num: '101' },
  { label: 'Tourist Police', labelNe: 'पर्यटक प्रहरी', num: '1144' },
];

const TRUSTED_CONTACTS = [
  { name: 'Aarav Shrestha', phone: '+9779841223344', display: '+977 9841223344' },
  { name: 'Sita Gurung', phone: '+9779803445566', display: '+977 9803445566' },
];

export default function Sos() {
  const user = useCurrentUser();
  const { lat, lng, status: geoStatus } = useGeolocation();
  const { tr } = useT();
  const [params] = useSearchParams();
  const vehicleId = params.get('vehicleId') ?? undefined;

  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [activeAlertId, setActiveAlertId] = useState<string | null>(null);

  const sosQ = useQuery(() => sosService.listSos(), [user.id]);

  // Poll alert status every 4s while an alert is active
  useEffect(() => {
    if (!activeAlertId) return;
    const id = window.setInterval(() => sosQ.reload(), 4000);
    return () => window.clearInterval(id);
  }, [activeAlertId, sosQ]);

  const myAlert = (sosQ.data ?? []).find((a) => (activeAlertId ? a.id === activeAlertId : a.userId === user.id && a.status !== 'resolved'));

  const handleTrigger = async () => {
    setBusy(true);
    try {
      const msg = [category, note.trim()].filter(Boolean).join(' — ');
      const alert = await sosService.triggerSos({
        userId: user.id,
        userName: user.name,
        role: 'passenger',
        lat,
        lng,
        message: msg,
        vehicleId,
      });
      setActiveAlertId(alert.id);
      toast.error(tr('SOS Sent!', 'SOS पठाइयो!'), tr('Admin and operator notified.', 'प्रशासक र सञ्चालकलाई सूचित गरियो।'));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : tr('Failed to send SOS', 'SOS पठाउन असफल'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-danger dark:text-red-400">
          {tr('Emergency SOS', 'आपतकालीन SOS')}
        </h1>
        <p className="subtle mt-0.5 text-xs">
          {tr('Instantly alert Nepal Transit Smart admin and vehicle operator', 'प्रशासक र गाडी सञ्चालकलाई तुरुन्तै सूचना पठाउनुहोस्')}
        </p>
      </div>

      {myAlert ? (
        <Card className="space-y-3 border border-danger/30 bg-danger/5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 text-danger dark:text-red-300">
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden />
              <div>
                <h2 className="text-sm font-extrabold">{tr('Admin and operator notified', 'प्रशासक र सञ्चालकलाई सूचित गरियो')}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">{myAlert.message}</p>
              </div>
            </div>
            <Badge tone={statusTone(myAlert.status)} dot>{myAlert.status}</Badge>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {tr('Sent', 'पठाइएको')}: {timeAgo(myAlert.createdAt)} · {myAlert.lat.toFixed(4)}, {myAlert.lng.toFixed(4)}
            {myAlert.assignedTo ? ` · ${tr('Assigned to', 'जिम्मा')}: ${myAlert.assignedTo}` : ''}
          </p>
        </Card>
      ) : null}

      {/* SOS Button & Category */}
      <Card className="space-y-5 py-6">
        <SOSButton onTrigger={handleTrigger} loading={busy} />

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {tr('Emergency category', 'आपतकालीन कारण')}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={cn(
                  'rounded-xl border px-3 py-2 text-left text-xs font-bold transition',
                  category === c.id
                    ? 'border-danger bg-danger/10 text-danger dark:text-red-300'
                    : 'border-slate-200 text-slate-700 dark:border-white/10 dark:text-slate-300',
                )}
              >
                {tr(c.en, c.ne)}
              </button>
            ))}
          </div>
        </div>

        <Input
          label={tr('Additional message (optional)', 'थप सन्देश (ऐच्छिक)')}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={tr('Vehicle plate, landmark…', 'गाडी नम्बर, नजिकको स्थान…')}
        />

        <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-navy-700/60 dark:text-slate-300">
          <span className="flex items-center gap-1.5 font-semibold">
            <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden />
            {tr('Location', 'स्थान')}: {lat.toFixed(4)}, {lng.toFixed(4)}
          </span>
          <Badge tone={geoStatus === 'granted' ? 'success' : 'neutral'}>{geoStatus}</Badge>
        </div>
      </Card>

      {/* Emergency numbers */}
      <Card title={tr('Nepal Emergency Helplines', 'नेपाल आपतकालीन नम्बरहरू')}>
        <div className="grid grid-cols-2 gap-2">
          {EMERGENCY_NUMBERS.map((e) => (
            <a
              key={e.num}
              href={`tel:${e.num}`}
              className="flex items-center justify-between rounded-xl border border-black/5 bg-slate-50 p-3 transition hover:border-danger dark:border-white/10 dark:bg-navy-700/60"
            >
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">{tr(e.label, e.labelNe)}</p>
                <p className="text-sm font-extrabold text-danger dark:text-red-300">{e.num}</p>
              </div>
              <Phone className="h-4 w-4 text-danger dark:text-red-300" aria-hidden />
            </a>
          ))}
        </div>
      </Card>

      {/* Trusted contacts */}
      <Card title={tr('Trusted Contacts', 'विश्वसनीय सम्पर्कहरू')}>
        <div className="space-y-2">
          {TRUSTED_CONTACTS.map((c) => (
            <a
              key={c.phone}
              href={`tel:${c.phone}`}
              className="flex items-center justify-between rounded-xl border border-black/5 p-3 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5"
            >
              <div className="flex items-center gap-2.5">
                <Users className="h-4 w-4 text-secondary" aria-hidden />
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{c.name}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{c.display}</p>
                </div>
              </div>
              <ShieldAlert className="h-4 w-4 text-slate-400" aria-hidden />
            </a>
          ))}
        </div>
      </Card>
    </div>
  );
}
