import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Home, LogIn } from 'lucide-react';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import DhakaStrip from '@/components/nepal/DhakaStrip';
import VehicleIcon from '@/components/nepal/VehicleIcon';
import { useT } from '@/i18n';

export default function NotFound() {
  const { tr } = useT();
  const reduced = useReducedMotion();

  return (
    <section className="mx-auto max-w-2xl px-4 py-14">
      <motion.div
        initial={reduced ? false : { opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Card padded={false} className="overflow-hidden text-center shadow-lift">
          <DhakaStrip height={10} />
          <div className="p-8 sm:p-12">
            <div className="mx-auto flex items-center justify-center gap-4">
              <VehicleIcon type="tempo" className="h-14 w-auto" />
            </div>

            <p className="mt-6 text-5xl font-extrabold text-primary dark:text-accent">404</p>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
              {tr('Wrong stop! Route not found.', 'गलत स्टप! बाटो फेला परेन।')}
            </h1>
            <p className="mt-1 text-xs font-bold text-primary dark:text-accent">यो पृष्ठ उपलब्ध छैन</p>
            <p className="mx-auto mt-3 max-w-md text-sm text-slate-600 dark:text-slate-300">
              {tr(
                'Looks like this bus took a detour. Head back to the main terminal or sign in to continue your journey.',
                'यो सवारी अर्कै बाटो लागेजस्तो छ। मुख्य पृष्ठमा फर्कनुहोस् वा लगइन गरी यात्रा जारी राख्नुहोस्।'
              )}
            </p>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to="/">
                <Button size="lg">
                  <Home className="h-4 w-4" />
                  {tr('Back to Home', 'गृहपृष्ठमा फर्कनुहोस्')}
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="lg">
                  <LogIn className="h-4 w-4" />
                  {tr('Go to Login', 'लगइनमा जानुहोस्')}
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </motion.div>
    </section>
  );
}
