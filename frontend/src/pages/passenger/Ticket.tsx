import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Navigation, Printer, QrCode, Share2, XCircle } from 'lucide-react';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import { cancelBooking, getTicketDetail } from '@/services/bookingService';
import { toast } from '@/store/notificationStore';
import QRTicket from '@/components/passenger/QRTicket';
import QueryView from '@/components/common/QueryView';
import Button from '@/components/common/Button';
import { ConfirmModal } from '@/components/common/Modal';
import EmptyState from '@/components/common/EmptyState';
import { SkeletonCards } from '@/components/common/Skeleton';

export default function Ticket() {
  const { id = '' } = useParams();
  const { tr } = useT();
  const reduceMotion = useReducedMotion();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const q = useQuery(() => getTicketDetail(id), [id]);

  const handleCancel = async (bookingId: string) => {
    setCancelling(true);
    try {
      await cancelBooking(bookingId);
      toast.info(tr('Booking cancelled', 'बुकिङ रद्द गरियो'), tr('Refund credited to wallet.', 'रकम वालेटमा फिर्ता गरियो।'));
      setConfirmCancel(false);
      q.reload();
    } catch (e) {
      toast.error(tr('Could not cancel', 'रद्द गर्न सकिएन'), e instanceof Error ? e.message : undefined);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <QueryView q={q} skeleton={<SkeletonCards count={3} />}>
      {(detail) => {
        if (!detail) {
          return <EmptyState title={tr('Ticket not found', 'टिकट भेटिएन')} />;
        }
        const { booking, vehicle } = detail;
        const canCancel = booking.status === 'confirmed' || booking.status === 'flagged';

        return (
          <div className="space-y-4">
            {/* Animated success header */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
            >
              <CheckCircle2 className="h-7 w-7 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div>
                <h1 className="text-base font-extrabold">
                  {booking.status === 'cancelled'
                    ? tr('Ticket Cancelled', 'टिकट रद्द गरिएको')
                    : tr('Your Ticket is Ready!', 'तपाईंको टिकट तयार छ!')}
                </h1>
                <p className="text-xs opacity-80">
                  {tr('Show this QR code to the driver when boarding.', 'गाडी चढ्दा चालकलाई यो QR कोड देखाउनुहोस्।')}
                </p>
              </div>
            </motion.div>

            {/* QR Ticket Card */}
            <QRTicket detail={detail} />

            {/* Actions */}
            <div className="grid grid-cols-2 gap-2">
              {vehicle && (
                <Link to={`/app/track/${vehicle.id}`}>
                  <Button full>
                    <Navigation className="h-4 w-4" />
                    {tr('Track vehicle', 'गाडी ट्र्याक')}
                  </Button>
                </Link>
              )}
              <Link to="/app/boarding">
                <Button full variant="secondary">
                  <QrCode className="h-4 w-4" />
                  {tr('Boarding', 'बोर्डिङ')}
                </Button>
              </Link>
              <Link to={`/app/share/${booking.tripId}`}>
                <Button full variant="outline">
                  <Share2 className="h-4 w-4" />
                  {tr('Share trip', 'यात्रा सेयर')}
                </Button>
              </Link>
              <Button full variant="outline" onClick={() => window.print()}>
                <Printer className="h-4 w-4" />
                {tr('Print / Save', 'प्रिन्ट / सेभ')}
              </Button>
            </div>

            {canCancel && (
              <Button full variant="danger" onClick={() => setConfirmCancel(true)}>
                <XCircle className="h-4 w-4" />
                {tr('Cancel booking', 'बुकिङ रद्द गर्नुहोस्')}
              </Button>
            )}

            <ConfirmModal
              open={confirmCancel}
              onClose={() => setConfirmCancel(false)}
              onConfirm={() => handleCancel(booking.id)}
              loading={cancelling}
              danger
              title={tr('Cancel this booking?', 'यो बुकिङ रद्द गर्ने?')}
              message={tr(
                'Your seats will be released and the full amount will be refunded to your wallet.',
                'तपाईंको सिट खाली हुनेछ र पूरा रकम वालेटमा फिर्ता हुनेछ।',
              )}
              confirmLabel={tr('Yes, cancel', 'हो, रद्द गर्नुहोस्')}
            />
          </div>
        );
      }}
    </QueryView>
  );
}
