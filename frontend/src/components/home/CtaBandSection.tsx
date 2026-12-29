import { lazy } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useT } from '@/i18n';
import { useAuth } from '@/hooks/useAuth';
import { dashboardFor } from '@/store/authStore';
import { SceneWrapper } from './three/SceneGuard';

const CtaBus3D = lazy(() => import('./three/CtaBus3D'));

export default function CtaBandSection() {
  const { tr } = useT();
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <section className="relative z-10 bg-paper py-8 dark:bg-navy sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative grid items-center gap-6 overflow-hidden rounded-2xl bg-gradient-to-br from-secondary via-navy-800 to-navy p-5 text-white shadow-lift dark:border dark:border-white/10 sm:gap-8 sm:rounded-3xl sm:p-12 lg:grid-cols-12">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />

          <div className="relative lg:col-span-7">
            <span className="inline-block rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-accent sm:px-3 sm:py-1 sm:text-[11px] sm:tracking-[0.22em]">
              {tr('Ready for Launch', 'सुरुवातका लागि तयार')}
            </span>
            <h2 className="mt-3 text-2xl font-black tracking-tight text-white sm:mt-4 sm:text-5xl">
              {tr('One Platform for ', 'नेपालमा स्मार्ट यात्राको ')}
              <span className="text-accent">{tr('Smarter Travel in Nepal', 'एक प्लेटफर्म')}</span>
            </h2>
            <p className="mt-2 text-xs font-medium leading-relaxed text-slate-300 sm:mt-3 sm:text-base">
              {tr(
                'Join passengers, drivers, and fleet operators building modern public transport from Kathmandu to the Terai.',
                'काठमाडौँदेखि तराईसम्म आधुनिक सार्वजनिक यातायात निर्माणमा सहभागी हुनुहोस्।',
              )}
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-7 sm:gap-3">
              <button
                type="button"
                onClick={() => navigate(user ? dashboardFor(user.role) : '/register')}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_12px_32px_-8px_rgba(220,20,60,0.6)] transition hover:scale-[1.03] hover:bg-primary-600 sm:gap-2 sm:px-7 sm:py-3.5 sm:text-sm"
              >
                {user ? tr('Go to Dashboard', 'ड्यासबोर्डमा जानुहोस्') : tr('Get Started', 'सुरु गर्नुहोस्')}
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/login?role=operator')}
                className="rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-extrabold text-white backdrop-blur-md transition hover:bg-white/20 sm:px-7 sm:py-3.5 sm:text-sm"
              >
                {tr('Login as Operator', 'अपरेटरको रूपमा लगइन')}
              </button>
            </div>
          </div>

          <div className="relative hidden h-[240px] lg:col-span-5 lg:block">
            <SceneWrapper fallback={null} className="h-full w-full">
              <CtaBus3D />
            </SceneWrapper>
          </div>
        </div>
      </div>
    </section>
  );
}
