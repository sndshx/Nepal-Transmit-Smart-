import { useEffect, useState } from 'react';
import { CircleMarker, Popup } from 'react-leaflet';
import { CheckCircle2, Phone, ShieldAlert, UserCheck } from 'lucide-react';
import Badge, { statusTone } from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import EmptyState from '@/components/common/EmptyState';
import Tabs from '@/components/common/Tabs';
import LiveMap from '@/components/map/LiveMap';
import { useT } from '@/i18n';
import { cols } from '@/services/collections';
import { assignSos, resolveSos } from '@/services/sosService';
import { toast } from '@/store/notificationStore';
import type { SosAlert } from '@/types/sos';
import { cn, timeAgo } from '@/utils/format';

interface SosFeedProps {
  alerts: SosAlert[];
  actor: string;
}

export default function SosFeed({ alerts, actor }: SosFeedProps) {
  const { tr } = useT();
  const [tab, setTab] = useState<'active' | 'assigned' | 'resolved'>('active');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const sorted = [...alerts].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  const list = sorted.filter((a) => a.status === tab);

  useEffect(() => {
    if (!list.length) {
      setSelectedId(null);
    } else if (!selectedId || !list.some((a) => a.id === selectedId)) {
      setSelectedId(list[0].id);
    }
  }, [tab, alerts.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const selected = list.find((a) => a.id === selectedId) ?? list[0];

  const handleAssign = async (id: string) => {
    setBusyId(id);
    try {
      await assignSos(id, actor);
      toast.info(tr('SOS assigned to you', 'SOS तपाईंलाई तोकियो'));
    } catch (e) {
      toast.error(tr('Failed to assign', 'तोक्न असफल भयो'), e instanceof Error ? e.message : undefined);
    } finally {
      setBusyId(null);
    }
  };

  const handleResolve = async (id: string) => {
    setBusyId(id);
    try {
      await resolveSos(id, actor);
      toast.success(tr('SOS marked resolved', 'SOS समाधान भएको चिन्ह लगाइयो'));
    } catch (e) {
      toast.error(tr('Failed to resolve', 'समाधान गर्न असफल भयो'), e instanceof Error ? e.message : undefined);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <Tabs
        active={tab}
        onChange={(id) => setTab(id as 'active' | 'assigned' | 'resolved')}
        tabs={[
          { id: 'active', label: tr('Active', 'सक्रिय'), badge: alerts.filter((a) => a.status === 'active').length },
          { id: 'assigned', label: tr('Assigned', 'तोकिएको'), badge: alerts.filter((a) => a.status === 'assigned').length },
          { id: 'resolved', label: tr('Resolved', 'समाधान'), badge: alerts.filter((a) => a.status === 'resolved').length },
        ]}
      />

      {list.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ShieldAlert className="h-7 w-7" />}
            title={tr('No alerts in this tab', 'यस ट्याबमा कुनै अलर्ट छैन')}
            message={tr('All clear right now. New incoming SOS alerts will appear here immediately.', 'अहिले सबै सामान्य छ। नयाँ SOS अलर्टहरू यहाँ तुरुन्तै देखिनेछन्।')}
          />
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {list.map((s) => {
              const user = cols.users.get(s.userId);
              const vehicle = s.vehicleId ? cols.vehicles.get(s.vehicleId) : undefined;
              const isSelected = selected?.id === s.id;
              return (
                <div
                  key={s.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedId(s.id)}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedId(s.id)}
                  className={cn(
                    'card cursor-pointer p-4 transition hover:shadow-lift',
                    isSelected && 'ring-2 ring-primary',
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-white">{s.userName}</span>
                        <Badge tone="secondary">{s.role}</Badge>
                        <Badge tone={statusTone(s.status)} dot>{s.status}</Badge>
                      </div>
                      {user?.phone && (
                        <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                          <Phone className="h-3 w-3" /> {user.phone}
                        </p>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-slate-400">{timeAgo(s.createdAt)}</span>
                  </div>

                  <p className="mt-2 rounded-xl bg-danger/5 px-3 py-2 text-sm font-medium text-slate-800 dark:bg-danger/10 dark:text-slate-200">
                    {s.message}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {vehicle ? `${tr('Vehicle', 'गाडी')}: ${vehicle.plate}` : tr('No vehicle linked', 'गाडी नजोडिएको')}
                      {s.assignedTo ? ` · ${tr('Assigned', 'तोकिएको')}: ${s.assignedTo}` : ''}
                    </span>
                    <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                      {s.status === 'active' && (
                        <Button size="sm" variant="accent" loading={busyId === s.id} onClick={() => handleAssign(s.id)}>
                          <UserCheck className="h-3.5 w-3.5" />
                          {tr('Assign to me', 'मलाई तोक्नुहोस्')}
                        </Button>
                      )}
                      {s.status !== 'resolved' && (
                        <Button size="sm" variant="success" loading={busyId === s.id} onClick={() => handleResolve(s.id)}>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {tr('Resolve', 'समाधान')}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <Card title={selected ? `${tr('Alert location', 'अलर्ट स्थान')}: ${selected.userName}` : tr('Alert map', 'अलर्ट नक्सा')}>
              {selected && (
                <LiveMap center={[selected.lat, selected.lng]} zoom={15} height={440}>
                  {list.map((a) => (
                    <CircleMarker
                      key={a.id}
                      center={[a.lat, a.lng]}
                      radius={a.id === selected.id ? 14 : 9}
                      pathOptions={{
                        color: '#DC143C',
                        fillColor: '#DC143C',
                        fillOpacity: a.id === selected.id ? 0.5 : 0.25,
                        weight: a.id === selected.id ? 3 : 2,
                      }}
                    >
                      <Popup>
                        <div className="text-xs">
                          <strong>{a.userName}</strong> ({a.role})<br />
                          {a.message}
                        </div>
                      </Popup>
                    </CircleMarker>
                  ))}
                </LiveMap>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
