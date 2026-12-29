import { useNavigate } from 'react-router-dom';
import { Activity, AlertTriangle, ArrowRight, BrainCircuit, Gauge, Sparkles } from 'lucide-react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useT } from '@/i18n';
import { useCurrentUser } from '@/hooks/useAuth';
import { useQuery } from '@/services/db';
import { demandPrediction, optimisationInsights, trafficReport } from '@/services/aiService';
import { listRoutes } from '@/services/routeService';
import { listVehicles } from '@/services/vehicleService';
import { cn } from '@/utils/format';
import PageHeader from '@/components/common/PageHeader';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import Badge from '@/components/common/Badge';
import KpiCard from '@/components/admin/KpiCard';
import QueryView from '@/components/common/QueryView';

const HEAT_HOURS = [6, 8, 10, 12, 14, 16, 18, 20];

export default function AiInsights() {
  const { tr, lang } = useT();
  const user = useCurrentUser();
  const navigate = useNavigate();

  const q = useQuery(async () => {
    const [demand, insights, traffic, routes, vehicles] = await Promise.all([
      demandPrediction(),
      optimisationInsights(user.id),
      trafficReport(),
      listRoutes({ operatorId: user.id }),
      listVehicles({ operatorId: user.id }),
    ]);
    return { demand, insights, traffic, routes, vehicles };
  }, [user.id]);

  return (
    <div className="space-y-5">
      <PageHeader
        title={tr('AI fleet insights', 'AI फ्लीट अन्तर्दृष्टि')}
        subtitle={tr('माग पूर्वानुमान र रुट अनुकूलन सुझावहरू', 'Demand forecasting, route optimisation and live traffic intelligence')}
      />

      <QueryView q={q}>
        {({ demand, insights, traffic, routes, vehicles }) => {
          const activeVeh = vehicles.filter((v) => v.status === 'active').length;
          const utilisation = vehicles.length ? Math.round((activeVeh / vehicles.length) * 100) : 0;

          return (
            <div className="space-y-5">
              {traffic.banner && (
                <div className="flex items-center gap-3 rounded-2xl border border-warning/40 bg-warning/10 px-4 py-3 text-sm font-semibold text-amber-800 dark:text-amber-300">
                  <AlertTriangle className="h-5 w-5 shrink-0" />
                  <span>{traffic.banner}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-3">
                <KpiCard label={tr('Fleet utilisation', 'सवारी उपयोगिता')} value={`${utilisation}%`} icon={<Gauge className="h-5 w-5" />} tone="primary" hint={`${activeVeh}/${vehicles.length} active`} />
                <KpiCard label={tr('Forecast confidence', 'पूर्वानुमान विश्वसनीयता')} value="91.4%" icon={<BrainCircuit className="h-5 w-5" />} tone="secondary" />
                <KpiCard label={tr('Traffic condition', 'ट्राफिक अवस्था')} value={traffic.level.toUpperCase()} icon={<Activity className="h-5 w-5" />} tone={traffic.level === 'heavy' ? 'danger' : 'success'} />
              </div>

              <Card title={tr('Hourly demand: predicted vs actual', 'घण्टावार माग: अनुमानित र वास्तविक')}>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={demand}>
                      <CartesianGrid stroke="currentColor" strokeOpacity={0.1} strokeDasharray="3 3" />
                      <XAxis dataKey="hour" stroke="currentColor" tick={{ fontSize: 11 }} />
                      <YAxis stroke="currentColor" tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="predicted" name={tr('Predicted', 'अनुमानित')} stroke="#003893" strokeWidth={2.5} dot={false} />
                      <Line type="monotone" dataKey="actual" name={tr('Actual', 'वास्तविक')} stroke="#DC143C" strokeWidth={2.5} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <div>
                <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                  <Sparkles className="h-4 w-4 text-accent" /> {tr('Route optimisation suggestions', 'रुट अनुकूलन सुझावहरू')}
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {insights.map((ins) => (
                    <div key={ins.id} className="card flex flex-col justify-between gap-3 p-4">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{ins.title}</h3>
                          <Badge tone="success">{ins.impact}</Badge>
                        </div>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{ins.detail}</p>
                      </div>
                      <div className="flex justify-end">
                        <Button
                          size="sm"
                          onClick={() =>
                            navigate(
                              `/operator/schedules?routeId=${ins.routeId}&hour=${ins.suggestion.departureHour}&vehicleType=${ins.suggestion.vehicleType}`,
                            )
                          }
                        >
                          {tr('Apply suggestion', 'सुझाव लागू गर्नुहोस्')} <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Card title={tr('Demand heatmap by route & hour', 'रुट र समय अनुसार माग')}>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] border-collapse text-xs">
                    <thead>
                      <tr>
                        <th className="py-2 pr-3 text-left font-bold text-slate-500 dark:text-slate-400">{tr('Route', 'रुट')}</th>
                        {HEAT_HOURS.map((h) => (
                          <th key={h} className="px-2 py-2 text-center font-bold text-slate-500 dark:text-slate-400">{h}:00</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5 dark:divide-white/5">
                      {routes.map((r, rIdx) => (
                        <tr key={r.id}>
                          <td className="py-2.5 pr-3 font-semibold text-slate-800 dark:text-slate-100">
                            {lang === 'ne' ? r.nameNe : r.name}
                          </td>
                          {HEAT_HOURS.map((h) => {
                            const peak = h === 8 || h === 10 || h === 16 || h === 18;
                            const intensity = peak ? 75 + ((rIdx * 11 + h) % 24) : 30 + ((rIdx * 7 + h) % 35);
                            return (
                              <td key={h} className="p-1 text-center">
                                <div
                                  className={cn(
                                    'rounded-lg py-1.5 font-bold',
                                    intensity >= 80
                                      ? 'bg-primary text-white'
                                      : intensity >= 55
                                        ? 'bg-accent/80 text-slate-900'
                                        : 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300',
                                  )}
                                >
                                  {intensity}%
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          );
        }}
      </QueryView>
    </div>
  );
}
