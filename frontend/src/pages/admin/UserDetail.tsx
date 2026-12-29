import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Ban, Bell, CheckCircle, Mail, MapPin, Phone, Shield, Wallet } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Card from '@/components/common/Card';
import Badge, { statusTone } from '@/components/common/Badge';
import Button from '@/components/common/Button';
import QueryView from '@/components/common/QueryView';
import EmptyState from '@/components/common/EmptyState';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useQuery } from '@/services/db';
import { getUser, listAudit, setUserStatus } from '@/services/adminService';
import { listBookings } from '@/services/bookingService';
import { listVehicles } from '@/services/vehicleService';
import { getWallet } from '@/services/walletService';
import { listNotifications } from '@/services/notificationService';
import { useCurrentUser } from '@/hooks/useAuth';
import { toast } from '@/store/notificationStore';
import { useT } from '@/i18n';
import { fmtDate, fmtDateTime, initials, npr, timeAgo } from '@/utils/format';

export default function UserDetail() {
  const { id = '' } = useParams();
  const { tr, lang } = useT();
  const actor = useCurrentUser();
  const [busy, setBusy] = useState(false);

  const userQ = useQuery(() => getUser(id), [id]);
  const bookingsQ = useQuery(() => listBookings({ userId: id }), [id]);
  const vehiclesQ = useQuery(() => listVehicles(), [id]);
  const walletQ = useQuery(() => getWallet(id), [id]);
  const auditQ = useQuery(() => listAudit(), [id]);
  const notifQ = useQuery(async () => {
    const u = await getUser(id);
    return u ? listNotifications({ id: u.id, role: u.role }) : [];
  }, [id]);

  const handleStatus = async (next: 'active' | 'blocked') => {
    setBusy(true);
    try {
      await setUserStatus(id, next, actor.name);
      toast.success(next === 'active' ? tr('User activated', 'प्रयोगकर्ता सक्रिय गरियो') : tr('User blocked', 'प्रयोगकर्ता रोकियो'));
      userQ.reload();
      auditQ.reload();
    } catch (err) {
      toast.error(tr('Failed to update status', 'स्थिति अद्यावधिक गर्न असफल'), (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Link to="/admin/users" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" />{tr('Back to Users', 'प्रयोगकर्ता सूचीमा फर्कनुहोस्')}
        </Link>
      </div>

      <QueryView q={userQ} skeleton={<SkeletonCards count={3} />}>
        {(u) => {
          if (!u) return <EmptyState title={tr('User not found', 'प्रयोगकर्ता भेटिएन')} />;
          const userVehicles = (vehiclesQ.data ?? []).filter((v) => v.driverId === u.id || v.operatorId === u.id);
          const userAudits = (auditQ.data ?? []).filter((a) => a.action.toLowerCase().includes(u.name.toLowerCase()) || a.action.includes(u.id));

          return (
            <>
              <PageHeader
                title={u.name}
                subtitle={tr(`प्रयोगकर्ता विवरण · ${u.role} · Joined ${fmtDate(u.createdAt)}`, `प्रयोगकर्ता विवरण · ${u.role}`)}
                actions={
                  <div className="flex items-center gap-2">
                    {u.status !== 'active' && (
                      <Button variant="success" size="sm" loading={busy} onClick={() => handleStatus('active')}>
                        <CheckCircle className="h-4 w-4" />{tr('Activate', 'सक्रिय गर्नुहोस्')}
                      </Button>
                    )}
                    {u.status !== 'blocked' && (
                      <Button variant="danger" size="sm" loading={busy} onClick={() => handleStatus('blocked')}>
                        <Ban className="h-4 w-4" />{tr('Block', 'रोक्नुहोस्')}
                      </Button>
                    )}
                  </div>
                }
              />

              <div className="grid gap-5 lg:grid-cols-3">
                <Card title={tr('Profile', 'प्रोफाइल')}>
                  <div className="flex items-center gap-3 pb-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-lg font-extrabold text-primary">
                      {initials(u.name)}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="secondary">{u.role}</Badge>
                        <Badge tone={statusTone(u.status)} dot>{u.status}</Badge>
                      </div>
                      {u.company && <p className="mt-1 text-xs font-semibold text-slate-600 dark:text-slate-300">{u.company}</p>}
                    </div>
                  </div>
                  <dl className="space-y-2.5 border-t border-black/5 pt-3 text-sm dark:border-white/10">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><Phone className="h-4 w-4 text-slate-400" />{u.phone}</div>
                    {u.email && <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><Mail className="h-4 w-4 text-slate-400" />{u.email}</div>}
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><MapPin className="h-4 w-4 text-slate-400" />{u.city}</div>
                    {u.licenseNo && <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><Shield className="h-4 w-4 text-slate-400" />{tr('License', 'लाइसेन्स')}: {u.licenseNo}</div>}
                  </dl>
                </Card>

                {u.role === 'passenger' && (
                  <Card title={tr('Wallet & Rewards', 'वालेट र पुरस्कार')}>
                    <QueryView q={walletQ} skeleton={<SkeletonCards count={1} />}>
                      {(w) => (
                        <div className="space-y-3">
                          <div className="flex items-center gap-3 rounded-2xl bg-primary/10 p-4">
                            <Wallet className="h-8 w-8 text-primary" />
                            <div>
                              <p className="text-xs font-bold uppercase text-primary">{tr('Balance', 'मौज्दात')}</p>
                              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{npr(w.balance, lang)}</p>
                            </div>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-500 dark:text-slate-400">{tr('Reward Points', 'पुरस्कार अंक')}</span>
                            <span className="font-bold text-slate-900 dark:text-white">{w.points} pts</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-500 dark:text-slate-400">{tr('Monthly Pass', 'मासिक पास')}</span>
                            <Badge tone={w.pass ? 'success' : 'neutral'}>{w.pass ? tr('Active', 'सक्रिय') : tr('None', 'छैन')}</Badge>
                          </div>
                        </div>
                      )}
                    </QueryView>
                  </Card>
                )}

                <Card title={tr('Audit Entries', 'अडिट अभिलेख')} className={u.role === 'passenger' ? '' : 'lg:col-span-2'}>
                  {userAudits.length === 0 ? (
                    <p className="text-sm text-slate-500 dark:text-slate-400">{tr('No audit records mentioning this user yet.', 'यस प्रयोगकर्तासम्बन्धी कुनै अडिट अभिलेख छैन।')}</p>
                  ) : (
                    <div className="space-y-2.5">
                      {userAudits.map((a) => (
                        <div key={a.id} className="rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-white/5">
                          <p className="font-semibold text-slate-800 dark:text-slate-100">{a.action}</p>
                          <p className="text-slate-500 dark:text-slate-400">{a.actor} · {fmtDateTime(a.at)}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </div>

              {u.role === 'passenger' && (
                <Card title={tr('Recent Bookings', 'हालका बुकिङहरू')}>
                  <QueryView q={bookingsQ} skeleton={<SkeletonCards count={1} />}>
                    {(bs) =>
                      bs.length === 0 ? (
                        <p className="text-sm text-slate-500 dark:text-slate-400">{tr('No bookings made yet.', 'अहिलेसम्म कुनै बुकिङ छैन।')}</p>
                      ) : (
                        <div className="divide-y divide-black/5 dark:divide-white/10">
                          {bs.slice(0, 6).map((b) => (
                            <div key={b.booking.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                              <div>
                                <p className="font-bold text-slate-900 dark:text-white">{b.route?.name ?? b.booking.tripId}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{fmtDateTime(b.booking.createdAt)} · {tr('Seats', 'सिट')}: {b.booking.seats.join(', ')}</p>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="font-bold text-slate-900 dark:text-white">{npr(b.booking.total, lang)}</span>
                                <Badge tone={statusTone(b.booking.status)}>{b.booking.status}</Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      )
                    }
                  </QueryView>
                </Card>
              )}

              {(u.role === 'driver' || u.role === 'operator') && (
                <Card title={tr('Assigned / Operated Vehicles', 'सम्बद्ध सवारी साधनहरू')}>
                  {userVehicles.length === 0 ? (
                    <p className="text-sm text-slate-500 dark:text-slate-400">{tr('No vehicles linked to this account.', 'कुनै सवारी साधन जोडिएको छैन।')}</p>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {userVehicles.map((v) => (
                        <div key={v.id} className="flex items-center justify-between rounded-xl border border-black/5 p-3 dark:border-white/10">
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">{v.plate}</p>
                            <p className="text-xs capitalize text-slate-500 dark:text-slate-400">{v.type} · {v.capacity} {tr('seats', 'सिट')}</p>
                          </div>
                          <Badge tone={statusTone(v.status)} dot>{v.status}</Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              )}

              <Card title={tr('Notifications Sent', 'पठाइएका सूचनाहरू')}>
                <QueryView q={notifQ} skeleton={<SkeletonCards count={1} />}>
                  {(ns) =>
                    ns.length === 0 ? (
                      <p className="text-sm text-slate-500 dark:text-slate-400">{tr('No notifications for this user.', 'कुनै सूचना छैन।')}</p>
                    ) : (
                      <div className="space-y-2">
                        {ns.slice(0, 6).map((n) => (
                          <div key={n.id} className="flex items-start gap-3 rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                            <Bell className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-bold text-slate-900 dark:text-white">{n.title}</p>
                              <p className="text-xs text-slate-600 dark:text-slate-300">{n.body}</p>
                              <p className="mt-0.5 text-[11px] text-slate-400">{timeAgo(n.createdAt)}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  }
                </QueryView>
              </Card>
            </>
          );
        }}
      </QueryView>
    </div>
  );
}
