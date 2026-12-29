import TicketBoard from '@/components/admin/TicketBoard';
import PageHeader from '@/components/common/PageHeader';
import QueryView from '@/components/common/QueryView';
import { SkeletonCards } from '@/components/common/Skeleton';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { listComplaints } from '@/services/complaintService';
import { useQuery } from '@/services/db';

export default function Complaints() {
  const { tr } = useT();
  const actor = useCurrentUser().name;
  const q = useQuery(() => listComplaints(), []);

  return (
    <div>
      <PageHeader
        title={tr('Complaints & Support', 'गुनासो तथा सहयोग')}
        subtitle={tr('यात्रु गुनासो व्यवस्थापन र समाधान बोर्ड', 'यात्रु गुनासो व्यवस्थापन र समाधान बोर्ड')}
      />
      <QueryView q={q} skeleton={<SkeletonCards count={3} />}>
        {(complaints) => <TicketBoard complaints={complaints} actor={actor} />}
      </QueryView>
    </div>
  );
}
