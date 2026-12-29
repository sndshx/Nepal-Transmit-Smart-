import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import ToastHost from '@/components/common/Toast';
import { useFleetStore } from '@/store/fleetStore';
import { mockSocket } from '@/realtime/mockSocket';
import { toast } from '@/store/notificationStore';
import { useAuthStore } from '@/store/authStore';

export default function App() {
  const initFleet = useFleetStore((s) => s.init);

  useEffect(() => {
    const off = initFleet();
    // Cross-role realtime toasts
    const s1 = mockSocket.on('sos:alert', (a) => {
      const role = useAuthStore.getState().session?.user.role;
      if (role === 'admin' || role === 'operator') toast.error('🚨 SOS alert', `${a.userName}: ${a.message}`);
    });
    const s2 = mockSocket.on('announcement', (a) => {
      const role = useAuthStore.getState().session?.user.role;
      if (role && role !== 'admin' && (a.audience === 'all' || a.audience === role)) toast.info(a.title, a.body);
    });
    const s3 = mockSocket.on('booking:confirmed', (b) => {
      if (useAuthStore.getState().session?.user.id === b.userId) toast.success('Booking confirmed', `Seat ${b.seats.join(', ')}`);
    });
    return () => { off(); s1(); s2(); s3(); };
  }, [initFleet]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[5000] focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-bold">Skip to content</a>
      <RouterProvider router={router} />
      <ToastHost />
    </>
  );
}
