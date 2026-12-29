import { useMemo, useState } from 'react';
import { CheckCircle2, History } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Tabs from '@/components/common/Tabs';
import QueryView from '@/components/common/QueryView';
import EmptyState from '@/components/common/EmptyState';
import Modal from '@/components/common/Modal';
import Button from '@/components/common/Button';
import { Textarea } from '@/components/common/Input';
import { SkeletonCards } from '@/components/common/Skeleton';
import VerificationCard, { type VerificationUser } from '@/components/admin/VerificationCard';
import { useQuery } from '@/services/db';
import { approveUser, listUsers, listVerifications, rejectUser } from '@/services/adminService';
import { useCurrentUser } from '@/hooks/useAuth';
import { toast } from '@/store/notificationStore';
import { useT } from '@/i18n';

export default function Verification() {
  const { tr } = useT();
  const actor = useCurrentUser();
  const [tab, setTab] = useState<'queue' | 'history'>('queue');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  const queueQ = useQuery(() => listVerifications(), []);
  const usersQ = useQuery(() => listUsers(), []);

  const historyList: VerificationUser[] = useMemo(() => {
    return (usersQ.data ?? [])
      .filter((u) => (u.role === 'driver' || u.role === 'operator') && (u.status === 'active' || u.status === 'rejected'))
      .map((u) => ({
        ...u,
        kind: u.role === 'driver' ? `Driver license ${u.licenseNo ?? ''}`.trim() : 'Operator registration (PAN / company docs)',
      }));
  }, [usersQ.data]);

  const handleApprove = async (id: string) => {
    setBusyId(id);
    try {
      await approveUser(id, actor.name);
      toast.success(tr('Account approved', 'खाता स्वीकृत गरियो'), tr('User has been notified.', 'प्रयोगकर्तालाई सूचित गरियो।'));
      queueQ.reload();
      usersQ.reload();
    } catch (err) {
      toast.error(tr('Approval failed', 'स्वीकृति असफल भयो'), (err as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async () => {
    if (!rejectTarget) return;
    const msg = reason.trim() || tr('Documents unclear or incomplete', 'कागजात अस्पष्ट वा अपूर्ण');
    setBusyId(rejectTarget);
    try {
      await rejectUser(rejectTarget, actor.name, msg);
      toast.info(tr('Application rejected', 'आवेदन अस्वीकृत गरियो'), msg);
      setRejectTarget(null);
      setReason('');
      queueQ.reload();
      usersQ.reload();
    } catch (err) {
      toast.error(tr('Rejection failed', 'अस्वीकृति असफल भयो'), (err as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr('Verification Queue', 'प्रमाणीकरण सूची')}
        subtitle={tr('चालक र सञ्चालक कागजात प्रमाणीकरण · Review & approve registrations', 'चालक र सञ्चालक कागजात प्रमाणीकरण')}
        actions={
          <Tabs
            active={tab}
            onChange={(id) => setTab(id as 'queue' | 'history')}
            tabs={[
              { id: 'queue', label: tr('Pending Queue', 'बाँकी सूची'), badge: queueQ.data?.length ?? 0 },
              { id: 'history', label: tr('History', 'इतिहास'), icon: <History className="h-3.5 w-3.5" /> },
            ]}
          />
        }
      />

      {tab === 'queue' ? (
        <QueryView q={queueQ} skeleton={<SkeletonCards count={2} />}>
          {(list) =>
            list.length === 0 ? (
              <div className="card">
                <EmptyState
                  icon={<CheckCircle2 className="h-7 w-7 text-success" />}
                  title={tr('All caught up', 'सबै काम सकियो')}
                  message={tr('There are no pending driver or operator verifications right now.', 'अहिले कुनै चालक वा सञ्चालक प्रमाणीकरण बाँकी छैन।')}
                />
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {list.map((u) => (
                  <VerificationCard
                    key={u.id}
                    user={u}
                    busy={busyId === u.id}
                    onApprove={handleApprove}
                    onReject={(id) => {
                      setRejectTarget(id);
                      setReason('');
                    }}
                  />
                ))}
              </div>
            )
          }
        </QueryView>
      ) : (
        <QueryView q={usersQ} skeleton={<SkeletonCards count={2} />}>
          {() =>
            historyList.length === 0 ? (
              <div className="card">
                <EmptyState title={tr('No verification history yet', 'अहिलेसम्म कुनै इतिहास छैन')} />
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {historyList.map((u) => (
                  <VerificationCard key={u.id} user={u} readOnly />
                ))}
              </div>
            )
          }
        </QueryView>
      )}

      <Modal
        open={!!rejectTarget}
        onClose={() => setRejectTarget(null)}
        title={tr('Reject Verification', 'प्रमाणीकरण अस्वीकार गर्नुहोस्')}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setRejectTarget(null)}>{tr('Cancel', 'रद्द गर्नुहोस्')}</Button>
            <Button variant="danger" loading={!!busyId} onClick={handleReject}>{tr('Confirm Reject', 'अस्वीकार पुष्टि गर्नुहोस्')}</Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {tr('Provide a clear reason so the applicant can re-submit valid documents.', 'आवेदकले सही कागजात पुनः पेश गर्न सकून् भनी स्पष्ट कारण लेख्नुहोस्।')}
          </p>
          <Textarea
            label={tr('Rejection Reason', 'अस्वीकृतिको कारण')}
            placeholder={tr('e.g. License photo is blurry or expired', 'उदा. लाइसेन्सको फोटो अस्पष्ट वा म्याद सकिएको')}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  );
}
