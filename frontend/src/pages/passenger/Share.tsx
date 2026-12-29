import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, MapPin, Send, Share2, Users } from 'lucide-react';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import Badge from '@/components/common/Badge';
import LiveMap from '@/components/map/LiveMap';
import { useT } from '@/i18n';
import { cols } from '@/services/collections';
import { useLiveVehicles } from '@/store/fleetStore';
import { toast } from '@/store/notificationStore';
import { minutesUntil } from '@/utils/format';

const CONTACTS = [
  { id: 'c1', name: 'Aarav Shrestha', phone: '+977 9841223344', relation: 'Family' },
  { id: 'c2', name: 'Sita Gurung', phone: '+977 9803445566', relation: 'Friend' },
  { id: 'c3', name: 'Bikram Thapa', phone: '+977 9851199887', relation: 'Colleague' },
];

export default function Share() {
  const { tripId } = useParams<{ tripId: string }>();
  const { lang, tr } = useT();
  const liveVehicles = useLiveVehicles();

  const [sharing, setSharing] = useState(true);
  const [copied, setCopied] = useState(false);
  const [sentIds, setSentIds] = useState<string[]>([]);

  const trip = tripId ? cols.trips.get(tripId) : undefined;
  const route = trip ? cols.routes.get(trip.routeId) : undefined;
  const vehicle = useMemo(
    () => (trip ? liveVehicles.find((v) => v.id === trip.vehicleId) : liveVehicles[0]),
    [trip, liveVehicles],
  );
  const stops = useMemo(
    () => (route ? route.stopIds.map((id) => cols.stops.get(id)).filter((s): s is NonNullable<typeof s> => !!s) : []),
    [route],
  );

  const shareUrl = `${window.location.origin}/app/track/${vehicle?.id ?? trip?.vehicleId ?? 'v-1'}?trip=${tripId ?? 'live'}`;
  const etaMin = vehicle?.etaMin ?? (trip ? Math.max(4, Math.abs(minutesUntil(trip.arrival))) : route?.durationMin ?? 20);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success(tr('Share link copied', 'लिङ्क प्रतिलिपि गरियो'));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = shareUrl;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      toast.success(tr('Share link copied', 'लिङ्क प्रतिलिपि गरियो'));
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareWithContact = (id: string, name: string) => {
    setSentIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    toast.success(tr('Live link sent', 'लाइभ लिङ्क पठाइयो'), name);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{tr('Share Live Trip', 'प्रत्यक्ष यात्रा सेयर')}</h1>
          <p className="subtle mt-0.5 text-xs">
            {route ? (lang === 'ne' ? route.nameNe : route.name) : tr('Live vehicle tracking link', 'प्रत्यक्ष गाडी ट्र्याकिङ लिङ्क')}
          </p>
        </div>
        <Badge tone={sharing ? 'success' : 'neutral'} dot>
          {sharing ? tr('Sharing ON', 'सेयरिङ चालु') : tr('Paused', 'रोकिएको')}
        </Badge>
      </div>

      {/* Toggle sharing */}
      <Card className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Share2 className="h-5 w-5 text-primary" aria-hidden />
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">{tr('Live location sharing', 'प्रत्यक्ष स्थान सेयरिङ')}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {tr('ETA:', 'अनुमानित समय:')} {etaMin} {tr('min', 'मि.')} · {vehicle?.plate ?? 'BA 2 KHA'}
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={sharing}
          onClick={() => setSharing((s) => !s)}
          className={`relative h-6 w-11 rounded-full transition ${sharing ? 'bg-success' : 'bg-slate-300 dark:bg-white/20'}`}
        >
          <span className={`block h-5 w-5 translate-y-0.5 rounded-full bg-white shadow transition ${sharing ? 'translate-x-5' : 'translate-x-0.5'}`} />
        </button>
      </Card>

      {/* Live Map */}
      <Card padded={false} className="overflow-hidden">
        <LiveMap
          height={210}
          vehicles={vehicle ? [vehicle] : []}
          stops={stops}
          routeIds={route ? [route.id] : []}
          followVehicleId={vehicle?.id}
        />
        <div className="flex items-center justify-between border-t border-black/5 px-4 py-2.5 text-xs dark:border-white/10">
          <span className="flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
            <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden />
            {vehicle ? `${vehicle.lat.toFixed(4)}, ${vehicle.lng.toFixed(4)}` : 'Kathmandu'}
          </span>
          <span className="font-extrabold text-primary">{tr('ETA', 'पुग्ने समय')}: {etaMin} min</span>
        </div>
      </Card>

      {/* Link + QR */}
      <Card title={tr('Share link & QR', 'सेयर लिङ्क र QR')}>
        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <div className="rounded-2xl bg-white p-2.5 shadow-soft">
            <QRCodeSVG value={shareUrl} size={96} />
          </div>
          <div className="w-full flex-1 space-y-2">
            <p className="break-all rounded-xl bg-slate-100 p-2.5 font-mono text-[11px] text-slate-700 dark:bg-navy-700 dark:text-slate-200">
              {shareUrl}
            </p>
            <Button full size="sm" onClick={copyLink} disabled={!sharing}>
              {copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
              {copied ? tr('Copied!', 'प्रतिलिपि भयो!') : tr('Copy share link', 'लिङ्क प्रतिलिपि गर्नुहोस्')}
            </Button>
          </div>
        </div>
      </Card>

      {/* Contacts */}
      <Card title={tr('Share with trusted contacts', 'विश्वसनीय सम्पर्कमा पठाउनुहोस्')}>
        <div className="space-y-2">
          {CONTACTS.map((c) => {
            const sent = sentIds.includes(c.id);
            return (
              <div key={c.id} className="flex items-center justify-between gap-2 rounded-xl border border-black/5 p-2.5 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary/10 text-secondary dark:bg-blue-400/20 dark:text-blue-300">
                    <Users className="h-4 w-4" aria-hidden />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{c.name}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{c.relation} · {c.phone}</p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={sent ? 'success' : 'outline'}
                  disabled={!sharing}
                  onClick={() => shareWithContact(c.id, c.name)}
                >
                  {sent ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Send className="h-3.5 w-3.5" aria-hidden />}
                  {sent ? tr('Sent', 'पठाइयो') : tr('Send', 'पठाउनुहोस्')}
                </Button>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
