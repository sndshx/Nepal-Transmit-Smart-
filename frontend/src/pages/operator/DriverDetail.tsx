import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, Star, Phone, MapPin, CreditCard, FileCheck,
  AlertTriangle, Banknote, Calendar, Bus,
} from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Card from '@/components/common/Card';
import Badge, { statusTone } from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Select from '@/components/common/Select';
import QueryView from '@/components/common/QueryView';
import EmptyState from '@/components/common/EmptyState';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useCurrentUser } from '@/hooks/useAuth';
import { useQuery } from '@/services/db';
import * as vehicleService from '@/services/vehicleService';
import * as tripService from '@/services/tripService';
import * as routeService from '@/services/routeService';
import { toast } from '@/store/notificationStore';
import { useT } from '@/i18n';
import { initials, fmtDate, fmtTime, npr } from '@/utils/format';

export default function OperatorDriverDetail() {
  const { id = '' } = useParams<{ id: string }>();
  const user = useCurrentUser();
  const operatorId = user.id;
  const { tr, lang } = useT();

  const driverQ = useQuery(() => vehicleService.getDriver(id), [id]);
  const vehiclesQ = useQuery(() => vehicleService.listVehicles({ operatorId }), [operatorId]);
  const routesQ = useQuery(() => routeService.listRoutes({ operatorId }), [operatorId]);
  const tripsQ = useQuery(() => tripService.listTrips({ driverId: id }), [id]);
  const docsQ = useQuery(() => vehicleService.driverDocs(id), [id]);
  const earningsQ = useQuery(() => tripService.driverEarnings(id), [id]);

  const [assigning, setAssigning] = useState(false);

  const routeMap = useMemo(() => new Map((routesQ.data ?? []).map((r) => [r.id, r])), [routesQ.data]);
  const assignedVehicle = useMemo(
    () => (vehiclesQ.data ?? []).find((v) => v.driverId === id),
    [vehiclesQ.data, id],
  );

  const handleAssignVehicle = async (vehicleId: string) => {
    setAssigning(true);
    try {
      if (vehicleId) {
        await vehicleService.assignDriver(vehicleId, id);
        toast.success(tr('Vehicle assigned to driver', 'चालकलाई गाडी तोकियो'));
      } else if (assignedVehicle) {
        await vehicleService.assignDriver(assignedVehicle.id, undefined);
        toast.success(tr('Vehicle unassigned', 'गाडी हटाइयो'));
      }
    } catch (e) {
      toast.error(tr('Failed to assign vehicle', 'गाडी तोक्न असफल'), (e as Error).message);
    } finally {
      setAssigning(false);
    }
  };

  return (
    <div className="space-y-6">
      <Link to="/operator/drivers" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" />
        {tr('Back to drivers', 'चालक सूचीमा फर्कनुहोस्')}
      </Link>

      <QueryView q={driverQ} skeleton={<SkeletonCards count={3} />}>
        {(d) => {
          if (!d) {
            return (
              <EmptyState
                title={tr('Driver not found', 'चालक भेटिएन')}
                action={<Link to="/operator/drivers"><Button>{tr('All drivers', 'सबै चालक')}</Button></Link>}
              />
            );
          }
          const isPending = d.status === 'pending';

          return (
            <div className="space-y-6">
              <PageHeader
                title={d.name}
                subtitle={tr('Driver profile, vehicle assignment & compliance', 'चालक विवरण, गाडी बाँडफाँड र कागजात')}
                actions={<Badge tone={statusTone(d.status)} dot>{d.status}</Badge>}
              />

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                {/* Profile Card */}
                <Card title={tr('Profile', 'प्रोफाइल')}>
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-secondary/15 text-lg font-extrabold text-secondary dark:text-blue-300">
                      {initials(d.name)}
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900 dark:text-white">{d.name}</h2>
                      <div className="mt-1 flex items-center gap-1 text-sm font-semibold text-amber-600 dark:text-accent">
                        <Star className="h-4 w-4 fill-accent text-accent" />
                        <span>{d.rating ? d.rating.toFixed(1) : 'New'}</span>
                      </div>
                    </div>
                  </div>
                  <dl className="mt-5 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between">
                      <dt className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <Phone className="h-4 w-4" /> {tr('Phone', 'फोन')}
                      </dt>
                      <dd className="font-semibold">{d.phone}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <MapPin className="h-4 w-4" /> {tr('City', 'सहर')}
                      </dt>
                      <dd className="font-semibold">{d.city}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <CreditCard className="h-4 w-4" /> {tr('License', 'लाइसेन्स')}
                      </dt>
                      <dd className="font-mono text-xs font-bold">{d.licenseNo ?? '—'}</dd>
                    </div>
                  </dl>
                </Card>

                {/* Assign Vehicle */}
                <Card title={tr('Assigned Vehicle', 'तोकिएको गाडी')}>
                  {assignedVehicle ? (
                    <div className="mb-4 flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                      <div className="flex items-center gap-2.5">
                        <Bus className="h-5 w-5 text-primary" />
                        <div>
                          <Link to={`/operator/vehicles/${assignedVehicle.id}`} className="font-bold text-primary hover:underline">
                            {assignedVehicle.plate}
                          </Link>
                          <p className="text-xs capitalize text-slate-500 dark:text-slate-400">
                            {assignedVehicle.type} · {assignedVehicle.capacity} {tr('seats', 'सिट')}
                          </p>
                        </div>
                      </div>
                      <Badge tone={statusTone(assignedVehicle.status)}>{assignedVehicle.status}</Badge>
                    </div>
                  ) : (
                    <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">
                      {tr('No vehicle assigned yet.', 'अहिले कुनै गाडी तोकिएको छैन।')}
                    </p>
                  )}

                  {isPending && (
                    <div className="mb-3 flex items-start gap-2 rounded-xl bg-warning/15 p-3 text-xs font-medium text-amber-800 dark:text-amber-200">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                      <span>
                        {tr(
                          'Driver is pending admin approval and cannot be assigned a vehicle yet.',
                          'चालक व्यवस्थापकको स्वीकृतिको पर्खाइमा छन् र अझै गाडी तोक्न मिल्दैन।',
                        )}
                      </span>
                    </div>
                  )}

                  <Select
                    label={tr('Assign Vehicle', 'गाडी तोक्नुहोस्')}
                    disabled={isPending || d.status !== 'active' || assigning}
                    value={assignedVehicle?.id ?? ''}
                    onChange={(e) => handleAssignVehicle(e.target.value)}
                    placeholder={tr('Unassigned', 'तोकिएको छैन')}
                    options={(vehiclesQ.data ?? []).map((v) => ({
                      value: v.id,
                      label: `${v.plate} (${v.type})`,
                    }))}
                  />
                </Card>

                {/* Earnings Summary */}
                <Card title={tr('Earnings Summary', 'आम्दानी सारांश')}>
                  <QueryView q={earningsQ}>
                    {(e) => (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                            <p className="text-xs text-slate-500 dark:text-slate-400">{tr('Today', 'आज')}</p>
                            <p className="mt-0.5 text-lg font-extrabold text-success">{npr(e.today, lang)}</p>
                          </div>
                          <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                            <p className="text-xs text-slate-500 dark:text-slate-400">{tr('This Week', 'यो हप्ता')}</p>
                            <p className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-white">{npr(e.week, lang)}</p>
                          </div>
                          <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                            <p className="text-xs text-slate-500 dark:text-slate-400">{tr('This Month', 'यो महिना')}</p>
                            <p className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-white">{npr(e.month, lang)}</p>
                          </div>
                          <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                            <p className="text-xs text-slate-500 dark:text-slate-400">{tr('Completed Trips', 'सम्पन्न यात्रा')}</p>
                            <p className="mt-0.5 flex items-center gap-1 text-lg font-extrabold text-slate-900 dark:text-white">
                              <Banknote className="h-4 w-4 text-primary" /> {e.trips}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </QueryView>
                </Card>
              </div>

              {/* Documents & Trips History */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <Card title={tr('Driver Documents', 'चालक कागजातहरू')}>
                  <QueryView q={docsQ}>
                    {(docs) => (
                      <div className="space-y-2.5">
                        {docs.map((doc) => {
                          const tone = doc.daysLeft < 0 ? 'danger' : doc.daysLeft <= 30 ? 'warning' : 'success';
                          const label =
                            doc.daysLeft < 0
                              ? tr('Expired', 'म्याद नाघेको')
                              : doc.daysLeft <= 30
                                ? tr(`${doc.daysLeft}d left`, `${doc.daysLeft} दिन बाँकी`)
                                : tr('Valid', 'मान्य');
                          return (
                            <div key={doc.id} className="flex items-center justify-between rounded-xl border border-black/5 p-3 dark:border-white/10">
                              <div className="flex items-center gap-3">
                                <FileCheck className="h-4 w-4 text-slate-400" />
                                <div>
                                  <p className="text-sm font-bold text-slate-900 dark:text-white">{doc.name}</p>
                                  <p className="text-xs text-slate-500 dark:text-slate-400">
                                    {doc.number} · {tr('Exp', 'म्याद')}: {fmtDate(doc.expiry)}
                                  </p>
                                </div>
                              </div>
                              <Badge tone={tone}>{label}</Badge>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </QueryView>
                </Card>

                <Card title={tr('Trips History', 'यात्रा इतिहास')}>
                  <QueryView q={tripsQ}>
                    {(trips) =>
                      trips.length === 0 ? (
                        <p className="py-6 text-center text-sm text-slate-500">{tr('No trips recorded.', 'कुनै यात्रा अभिलेख छैन।')}</p>
                      ) : (
                        <div className="space-y-2.5">
                          {trips.slice(0, 8).map((t) => {
                            const r = routeMap.get(t.routeId);
                            return (
                              <div key={t.id} className="flex items-center justify-between rounded-xl border border-black/5 p-3 dark:border-white/10">
                                <div className="flex items-center gap-3">
                                  <Calendar className="h-4 w-4 text-slate-400" />
                                  <div>
                                    <p className="text-sm font-bold text-slate-900 dark:text-white">{r ? tr(r.name, r.nameNe) : t.routeId}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                      {fmtDate(t.departure)} · {fmtTime(t.departure)} · {t.seatsTaken.length}/{t.seatsTotal} {tr('seats', 'सिट')}
                                    </p>
                                  </div>
                                </div>
                                <Badge tone={statusTone(t.status)} dot>{t.status}</Badge>
                              </div>
                            );
                          })}
                        </div>
                      )
                    }
                  </QueryView>
                </Card>
              </div>
            </div>
          );
        }}
      </QueryView>
    </div>
  );
}
