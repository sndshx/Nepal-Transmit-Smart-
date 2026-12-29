import { Link, useLocation } from 'react-router-dom';
import { Bot, ShieldAlert } from 'lucide-react';
import PhoneShell from './PhoneShell';
import { passengerMenu, passengerTabs } from './navConfig';
import { useT } from '@/i18n';

export default function PassengerLayout() {
  const { tr } = useT();
  const { pathname } = useLocation();
  const hideFab = pathname.startsWith('/app/assistant') || pathname.startsWith('/app/sos');
  return (
    <PhoneShell tabs={passengerTabs} menu={passengerMenu} label="Nepal Transit Smart" labelNe="नेपाल ट्रान्जिट स्मार्ट" bellHref="/app/notifications"
      floating={!hideFab && (
        <>
          <Link to="/app/assistant" aria-label={tr('AI assistant', 'AI सहायक')} className="absolute bottom-20 right-4 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-white shadow-lift transition hover:scale-105"><Bot className="h-6 w-6" /></Link>
          <Link to="/app/sos" aria-label="SOS" className="absolute bottom-20 left-4 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-danger text-white shadow-lift transition hover:scale-105"><ShieldAlert className="h-6 w-6" /></Link>
        </>
      )} />
  );
}
