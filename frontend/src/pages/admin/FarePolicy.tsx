import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Calculator, History, RotateCcw, Save } from 'lucide-react';
import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import Input from '@/components/common/Input';
import PageHeader from '@/components/common/PageHeader';
import QueryView from '@/components/common/QueryView';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { faresPolicy } from '@/mocks/analytics';
import { getFarePolicy, listAudit, setFarePolicy } from '@/services/adminService';
import { cols } from '@/services/collections';
import { useQuery } from '@/services/db';
import { toast } from '@/store/notificationStore';
import { calcFare, isPeak, type PassengerType } from '@/utils/fare';
import { fmtDateTime, npr } from '@/utils/format';

const schema = z.object({
  baseFare: z.coerce.number().min(5, 'Minimum रू 5').max(200),
  perKm: z.coerce.number().min(0.5, 'Minimum रू 0.5/km').max(50),
  studentDiscount: z.coerce.number().min(0).max(80),
  seniorDiscount: z.coerce.number().min(0).max(80),
  peakSurcharge: z.coerce.number().min(0).max(100),
});

type PolicyForm = z.infer<typeof schema>;

function previewFare(
  route: { distanceKm: number; perKm: number; baseFare: number },
  policy: PolicyForm,
  type: PassengerType,
) {
  const base = Math.round((route.baseFare / 15) * policy.baseFare);
  const distance = Math.round(route.distanceKm * route.perKm * (policy.perKm / 1.8));
  const peak = isPeak() ? policy.peakSurcharge : 0;
  const gross = base + distance + peak;
  const pct = type === 'student' ? policy.studentDiscount : type === 'senior' ? policy.seniorDiscount : 0;
  return gross - Math.round((gross * pct) / 100);
}

export default function FarePolicy() {
  const { tr, lang } = useT();
  const actor = useCurrentUser().name;
  const policyQ = useQuery(() => getFarePolicy(), []);
  const auditQ = useQuery(() => listAudit(), []);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PolicyForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      baseFare: faresPolicy.baseFare,
      perKm: faresPolicy.perKm,
      studentDiscount: faresPolicy.studentDiscount,
      seniorDiscount: faresPolicy.seniorDiscount,
      peakSurcharge: faresPolicy.peakSurcharge,
    },
  });

  useEffect(() => {
    if (policyQ.data) {
      reset({
        baseFare: policyQ.data.baseFare,
        perKm: policyQ.data.perKm,
        studentDiscount: policyQ.data.studentDiscount,
        seniorDiscount: policyQ.data.seniorDiscount,
        peakSurcharge: policyQ.data.peakSurcharge,
      });
    }
  }, [policyQ.data, reset]);

  const liveValues = watch();
  const sampleRoutes = cols.routes.all().slice(0, 4);

  const onSubmit = async (vals: PolicyForm) => {
    try {
      const cur = policyQ.data ?? faresPolicy;
      await setFarePolicy({ ...cur, ...vals }, actor);
      toast.success(
        tr('Fare policy updated', 'भाडा नीति अपडेट भयो'),
        tr('Reflects in passenger search and checkout immediately.', 'यात्रु खोज र भुक्तानीमा तुरुन्तै लागू हुनेछ।'),
      );
    } catch (e) {
      toast.error(tr('Save failed', 'बचत असफल भयो'), e instanceof Error ? e.message : undefined);
    }
  };

  const handleReset = async () => {
    reset({
      baseFare: faresPolicy.baseFare,
      perKm: faresPolicy.perKm,
      studentDiscount: faresPolicy.studentDiscount,
      seniorDiscount: faresPolicy.seniorDiscount,
      peakSurcharge: faresPolicy.peakSurcharge,
    });
    await setFarePolicy(faresPolicy, actor);
    toast.info(tr('Reset to default fare policy', 'पूर्वनिर्धारित भाडा नीतिमा रिसेट गरियो'));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr('Fare Policy', 'भाडा नीति')}
        subtitle={tr('आधार भाडा, प्रति कि.मि. दर र छुट व्यवस्थापन', 'आधार भाडा, प्रति कि.मि. दर र छुट व्यवस्थापन')}
        actions={
          <Button variant="outline" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" />
            {tr('Reset to defaults', 'पूर्वनिर्धारितमा रिसेट')}
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Card title={tr('Policy parameters', 'नीति मापदण्डहरू')}>
            <QueryView q={policyQ}>
              {() => (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <Input
                    label={tr('Base fare (NPR)', 'आधार भाडा (रू)')}
                    type="number"
                    step="1"
                    error={errors.baseFare?.message}
                    {...register('baseFare')}
                  />
                  <Input
                    label={tr('Per-km rate (NPR)', 'प्रति कि.मि. दर (रू)')}
                    type="number"
                    step="0.1"
                    error={errors.perKm?.message}
                    {...register('perKm')}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label={tr('Student discount (%)', 'विद्यार्थी छुट (%)')}
                      type="number"
                      error={errors.studentDiscount?.message}
                      {...register('studentDiscount')}
                    />
                    <Input
                      label={tr('Senior discount (%)', 'ज्येष्ठ नागरिक छुट (%)')}
                      type="number"
                      error={errors.seniorDiscount?.message}
                      {...register('seniorDiscount')}
                    />
                  </div>
                  <Input
                    label={tr('Peak-hour surcharge (NPR)', 'व्यस्त समय थप शुल्क (रू)')}
                    type="number"
                    hint={tr('Applied during 8–10 AM and 4–7 PM', 'बिहान ८–१० र बेलुका ४–७ बजे लागू हुन्छ')}
                    error={errors.peakSurcharge?.message}
                    {...register('peakSurcharge')}
                  />
                  <Button type="submit" full loading={isSubmitting}>
                    <Save className="h-4 w-4" />
                    {tr('Save policy', 'नीति बचत गर्नुहोस्')}
                  </Button>
                </form>
              )}
            </QueryView>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card
            title={tr('Live fare calculator preview', 'प्रत्यक्ष भाडा गणना पूर्वावलोकन')}
            action={
              <Badge tone="secondary">
                <Calculator className="h-3.5 w-3.5" />
                {isPeak() ? tr('Peak hours active', 'व्यस्त समय सक्रिय') : tr('Off-peak', 'सामान्य समय')}
              </Badge>
            }
          >
            <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
              {tr(
                'Compares currently saved fares (Before) with your unsaved edits (After) across sample routes.',
                'बचत गरिएको हालको भाडा (पहिला) र तपाईंको सम्पादन (पछि) बीचको तुलना।',
              )}
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500 dark:bg-white/5 dark:text-slate-400">
                  <tr>
                    <th className="px-3 py-2.5">{tr('Route', 'रुट')}</th>
                    <th className="px-3 py-2.5">{tr('Before (Regular)', 'पहिला (सामान्य)')}</th>
                    <th className="px-3 py-2.5">{tr('After (Regular)', 'पछि (सामान्य)')}</th>
                    <th className="px-3 py-2.5">{tr('Student', 'विद्यार्थी')}</th>
                    <th className="px-3 py-2.5">{tr('Senior', 'ज्येष्ठ')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5 dark:divide-white/10">
                  {sampleRoutes.map((r) => {
                    const before = calcFare(r, { type: 'regular' }).perSeat;
                    const safePolicy: PolicyForm = {
                      baseFare: Number(liveValues.baseFare) || 0,
                      perKm: Number(liveValues.perKm) || 0,
                      studentDiscount: Number(liveValues.studentDiscount) || 0,
                      seniorDiscount: Number(liveValues.seniorDiscount) || 0,
                      peakSurcharge: Number(liveValues.peakSurcharge) || 0,
                    };
                    const afterReg = previewFare(r, safePolicy, 'regular');
                    const afterStu = previewFare(r, safePolicy, 'student');
                    const afterSen = previewFare(r, safePolicy, 'senior');
                    return (
                      <tr key={r.id}>
                        <td className="px-3 py-3">
                          <p className="font-bold text-slate-900 dark:text-white">{lang === 'ne' ? r.nameNe : r.name}</p>
                          <p className="text-xs text-slate-400">{r.distanceKm} km</p>
                        </td>
                        <td className="px-3 py-3 text-slate-500 dark:text-slate-400">{npr(before, lang)}</td>
                        <td className="px-3 py-3 font-extrabold text-primary">{npr(afterReg, lang)}</td>
                        <td className="px-3 py-3 font-semibold text-secondary dark:text-blue-300">{npr(afterStu, lang)}</td>
                        <td className="px-3 py-3 font-semibold text-success">{npr(afterSen, lang)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>

      <Card
        title={tr('Policy change history', 'नीति परिवर्तन इतिहास')}
        action={<History className="h-4 w-4 text-slate-400" />}
      >
        <QueryView q={auditQ}>
          {(logs) => {
            const fareLogs = logs.filter((l) => l.action.toLowerCase().includes('fare policy'));
            if (!fareLogs.length) {
              return <p className="text-sm text-slate-500 dark:text-slate-400">{tr('No fare policy changes logged yet.', 'अहिलेसम्म भाडा नीति परिवर्तन रेकर्ड छैन।')}</p>;
            }
            return (
              <ul className="divide-y divide-black/5 dark:divide-white/10">
                {fareLogs.map((l) => (
                  <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white">{l.actor}</span>{' '}
                      <span className="text-slate-600 dark:text-slate-300">{l.action}</span>
                    </div>
                    <span className="text-xs text-slate-400">{fmtDateTime(l.at)}</span>
                  </li>
                ))}
              </ul>
            );
          }}
        </QueryView>
      </Card>
    </div>
  );
}
