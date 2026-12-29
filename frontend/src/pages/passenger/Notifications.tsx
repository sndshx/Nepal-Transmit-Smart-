import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Clock, Megaphone, MessageSquareWarning, ShieldAlert, Ticket, Trash2, Wallet as WalletIcon } from 'lucide-react';
import Tabs from '@/components/common/Tabs';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import EmptyState from '@/components/common/EmptyState';
import QueryView from '@/components/common/QueryView';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import * as notificationService from '@/services/notificationService';
import type { AppNotification } from '@/types/notification';
import { cn, timeAgo } from '@/utils/format';

function kindIcon(kind: AppNotification['kind']) {
  switch (kind) {
    case 'booking': return <Ticket className="h-4 w-4 text-primary" aria-hidden />;
    case 'delay': return <Clock className="h-4 w-4 text-warning" aria-hidden />;
    case 'wallet': return <WalletIcon className="h-4 w-4 text-success" aria-hidden />;
    case 'sos': return <ShieldAlert className="h-4 w-4 text-danger" aria-hidden />;
    case 'complaint': return <MessageSquareWarning className="h-4 w-4 text-secondary" aria-hidden />;
    case 'announcement': return <Megaphone className="h-4 w-4 text-accent" aria-hidden />;
    default: return <Bell className="h-4 w-4 text-slate-500" aria-hidden />;
  }
}

export default function Notifications() {
  const user = useCurrentUser();
  const { tr } = useT();
  const navigate = useNavigate();
  const [kind, setKind] = useState<'all' | AppNotification['kind']>('all');

  const q = useQuery(() => notificationService.listNotifications({ id: user.id, role: user.role }), [user.id, user.role]);

  const filtered = useMemo(() => {
    const list = q.data ?? [];
    return kind === 'all' ? list : list.filter((n) => n.kind === kind);
  }, [q.data, kind]);

  const unreadCount = (q.data ?? []).filter((n) => !n.read).length;

  const handleOpen = async (n: AppNotification) => {
    if (!n.read) await notificationService.markRead(n.id);
    if (n.link) navigate(n.link);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{tr('Notifications', 'सूचनाहरू')}</h1>
          <p className="subtle mt-0.5 text-xs">
            {unreadCount > 0
              ? `${unreadCount} ${tr('unread', 'नपढिएका')}`
              : tr('All caught up', 'सबै पढियो')}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => notificationService.markAllRead({ id: user.id, role: user.role })}
          >
            <CheckCheck className="h-4 w-4" aria-hidden />
            {tr('Mark all read', 'सबै पढेको')}
          </Button>
        )}
      </div>

      <Tabs
        active={kind}
        onChange={(id) => setKind(id as typeof kind)}
        tabs={[
          { id: 'all', label: tr('All', 'सबै') },
          { id: 'booking', label: tr('Booking', 'बुकिङ') },
          { id: 'delay', label: tr('Delays', 'ढिलाइ') },
          { id: 'wallet', label: tr('Wallet', 'वालेट') },
          { id: 'announcement', label: tr('News', 'सूचना') },
        ]}
      />

      <QueryView q={q} skeleton={<SkeletonCards count={3} />}>
        {() => {
          if (!filtered.length) {
            return (
              <EmptyState
                icon={<Bell className="h-7 w-7" />}
                title={tr('No notifications', 'कुनै सूचना छैन')}
                message={tr('Booking updates, delays and wallet alerts will appear here.', 'बुकिङ, ढिलाइ र वालेट सूचनाहरू यहाँ देखिनेछन्।')}
              />
            );
          }

          return (
            <div className="space-y-2">
              {filtered.map((n) => (
                <Card
                  key={n.id}
                  className={cn(
                    'flex items-start justify-between gap-3 p-3.5 transition',
                    !n.read && 'border-l-4 border-l-primary bg-primary/[0.03] dark:bg-primary/10',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => void handleOpen(n)}
                    className="flex min-w-0 flex-1 items-start gap-3 text-left"
                  >
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-white/10">
                      {kindIcon(n.kind)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{n.title}</p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{n.body}</p>
                      <p className="mt-1 text-[11px] text-slate-400">{timeAgo(n.createdAt)}</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => void notificationService.removeNotification(n.id)}
                    aria-label={tr('Delete notification', 'सूचना हटाउनुहोस्')}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-danger dark:hover:bg-white/10"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </Card>
              ))}
            </div>
          );
        }}
      </QueryView>
    </div>
  );
}
