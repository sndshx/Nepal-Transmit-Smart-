import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Bell, Megaphone, Send, Trash2 } from 'lucide-react';
import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import EmptyState from '@/components/common/EmptyState';
import Input, { Textarea } from '@/components/common/Input';
import { ConfirmModal } from '@/components/common/Modal';
import PageHeader from '@/components/common/PageHeader';
import QueryView from '@/components/common/QueryView';
import Select from '@/components/common/Select';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { createAnnouncement, deleteAnnouncement, listAnnouncements } from '@/services/adminService';
import { useQuery } from '@/services/db';
import { toast } from '@/store/notificationStore';
import { fmtDateTime } from '@/utils/format';

const schema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  body: z.string().min(6, 'Message must be at least 6 characters'),
  audience: z.enum(['all', 'passenger', 'driver', 'operator']),
});

type FormValues = z.infer<typeof schema>;

export default function Announcements() {
  const { tr } = useT();
  const actor = useCurrentUser().name;
  const q = useQuery(() => listAnnouncements(), []);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', body: '', audience: 'all' },
  });

  const [titleVal, bodyVal, audienceVal] = watch(['title', 'body', 'audience']);

  const onSubmit = async (data: FormValues) => {
    try {
      await createAnnouncement(data, actor);
      toast.success(
        tr('Visible in passenger and driver notifications', 'यात्रु र चालक सूचनामा देखिनेछ'),
        data.title,
      );
      reset({ title: '', body: '', audience: data.audience });
    } catch (e) {
      toast.error(tr('Failed to publish', 'प्रकाशन असफल भयो'), e instanceof Error ? e.message : undefined);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteAnnouncement(deleteId);
      toast.success(tr('Announcement deleted', 'सूचना हटाइयो'));
      setDeleteId(null);
    } catch (e) {
      toast.error(tr('Delete failed', 'हटाउन असफल भयो'), e instanceof Error ? e.message : undefined);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr('Announcements', 'सार्वजनिक सूचनाहरू')}
        subtitle={tr('यात्रु, चालक र सञ्चालकलाई प्रत्यक्ष सूचना पठाउनुहोस्', 'यात्रु, चालक र सञ्चालकलाई प्रत्यक्ष सूचना पठाउनुहोस्')}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Card title={tr('Compose announcement', 'नयाँ सूचना तयार गर्नुहोस्')}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label={tr('Title', 'शीर्षक')}
                placeholder={tr('e.g. Ring Road diversion near Kalanki', 'जस्तै: कलंकी नजिक चक्रपथ डाइभर्सन')}
                error={errors.title?.message}
                {...register('title')}
              />
              <Select
                label={tr('Target audience', 'लक्षित वर्ग')}
                error={errors.audience?.message}
                options={[
                  { value: 'all', label: tr('All users (Passenger, Driver, Operator)', 'सबै प्रयोगकर्ता') },
                  { value: 'passenger', label: tr('Passengers only', 'यात्रु मात्र') },
                  { value: 'driver', label: tr('Drivers only', 'चालक मात्र') },
                  { value: 'operator', label: tr('Operators only', 'सञ्चालक मात्र') },
                ]}
                {...register('audience')}
              />
              <Textarea
                label={tr('Message body', 'सूचना सन्देश')}
                placeholder={tr('Write clear instructions or service updates…', 'स्पष्ट जानकारी वा सेवा अपडेट लेख्नुहोस्…')}
                error={errors.body?.message}
                {...register('body')}
              />
              <div className="flex justify-end">
                <Button type="submit" loading={isSubmitting}>
                  <Send className="h-4 w-4" />
                  {tr('Publish announcement', 'सूचना प्रकाशन गर्नुहोस्')}
                </Button>
              </div>
            </form>
          </Card>
        </div>

        <div className="lg:col-span-5">
          <Card title={tr('Passenger notification preview', 'यात्रु सूचना पूर्वावलोकन')}>
            <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
              {tr('Live preview of how this appears in the mobile notification feed:', 'मोबाइल सूचना सूचीमा यो कस्तो देखिन्छ भन्ने प्रत्यक्ष पूर्वावलोकन:')}
            </p>
            <div className="rounded-2xl border border-black/10 bg-paper p-4 shadow-soft dark:border-white/10 dark:bg-navy-800">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Megaphone className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone="primary">{audienceVal}</Badge>
                    <span className="text-[11px] text-slate-400">{tr('just now', 'अहिले भर्खर')}</span>
                  </div>
                  <p className="mt-1.5 font-bold text-slate-900 dark:text-white">
                    {titleVal?.trim() || tr('Announcement title…', 'सूचना शीर्षक…')}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {bodyVal?.trim() || tr('Your message will appear here for commuters.', 'तपाईंको सन्देश यहाँ देखिनेछ।')}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Card title={tr('Published history', 'प्रकाशित सूचना इतिहास')}>
        <QueryView q={q}>
          {(items) =>
            items.length === 0 ? (
              <EmptyState
                icon={<Bell className="h-7 w-7" />}
                title={tr('No announcements yet', 'अहिलेसम्म कुनै सूचना छैन')}
                message={tr('Publish an announcement above to notify commuters.', 'यात्रुलाई सूचित गर्न माथिबाट सूचना प्रकाशन गर्नुहोस्।')}
              />
            ) : (
              <div className="divide-y divide-black/5 dark:divide-white/10">
                {items.map((a) => (
                  <div key={a.id} className="flex flex-wrap items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-slate-900 dark:text-white">{a.title}</h3>
                        <Badge tone="secondary">{a.audience}</Badge>
                      </div>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{a.body}</p>
                      <p className="mt-1.5 text-xs text-slate-400">
                        {tr('By', 'द्वारा')} {a.author} · {fmtDateTime(a.createdAt)}
                      </p>
                    </div>
                    <Button size="sm" variant="ghost" aria-label={tr('Delete announcement', 'सूचना हटाउनुहोस्')} onClick={() => setDeleteId(a.id)}>
                      <Trash2 className="h-4 w-4 text-danger" />
                    </Button>
                  </div>
                ))}
              </div>
            )
          }
        </QueryView>
      </Card>

      <ConfirmModal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={deleting}
        danger
        title={tr('Delete announcement?', 'सूचना हटाउने हो?')}
        message={tr('This removes the announcement from the admin history.', 'यसले प्रशासक इतिहासबाट सूचना हटाउनेछ।')}
        confirmLabel={tr('Delete', 'हटाउनुहोस्')}
      />
    </div>
  );
}
