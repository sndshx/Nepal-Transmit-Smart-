import { QRCodeSVG } from 'qrcode.react';
import type { BookingDetail } from '@/services/bookingService';
import { useT } from '@/i18n';
import { fmtDateTime, npr, cn } from '@/utils/format';
import Badge, { statusTone } from '@/components/common/Badge';
import DhakaStrip from '@/components/nepal/DhakaStrip';

interface QRTicketProps {
  detail: BookingDetail;
  className?: string;
}

/** Printable QR boarding pass card for a confirmed booking. */
export default function QRTicket({ detail, className }: QRTicketProps) {
  const { tr, lang } = useT();
  const { booking, ticket, route, trip, vehicle, from, to } = detail;
  const code = ticket?.code ?? booking.ticketId;

  return (
    <div className={cn('card overflow-hidden', className)}>
      <DhakaStrip />
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {tr('Digital Boarding Pass', 'डिजिटल बोर्डिङ पास')}
            </p>
            <h2 className="mt-0.5 text-base font-extrabold text-slate-900 dark:text-white">
              {route ? (lang === 'ne' ? route.nameNe : route.name) : tr('Transit Ticket', 'यात्रा टिकट')}
            </h2>
          </div>
          <Badge tone={statusTone(booking.status)}>{booking.status}</Badge>
        </div>

        {from && to && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {lang === 'ne' ? from.nameNe : from.name} → {lang === 'ne' ? to.nameNe : to.name}
          </p>
        )}

        <div className="my-5 flex flex-col items-center justify-center rounded-2xl bg-white p-4 shadow-inner dark:bg-slate-100">
          <QRCodeSVG value={code} size={164} level="M" includeMargin />
          <span className="mt-2 font-mono text-xs font-extrabold tracking-widest text-slate-900">
            {code}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-dashed border-black/15 pt-4 text-xs dark:border-white/15">
          <div>
            <span className="block text-[10px] font-bold uppercase text-slate-400">{tr('Passenger', 'यात्रु')}</span>
            <span className="font-bold text-slate-900 dark:text-white">{ticket?.passenger ?? '—'}</span>
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase text-slate-400">{tr('Seats', 'सिट')}</span>
            <span className="font-bold text-slate-900 dark:text-white">{booking.seats.join(', ')}</span>
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase text-slate-400">{tr('Departure', 'छुट्ने समय')}</span>
            <span className="font-bold text-slate-900 dark:text-white">
              {trip ? fmtDateTime(trip.departure) : '—'}
            </span>
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase text-slate-400">{tr('Vehicle', 'सवारी')}</span>
            <span className="font-bold text-slate-900 dark:text-white">{vehicle?.plate ?? '—'}</span>
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase text-slate-400">{tr('Paid', 'भुक्तानी')}</span>
            <span className="font-extrabold text-primary">{npr(booking.total, lang)}</span>
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase text-slate-400">{tr('Boarding', 'बोर्डिङ')}</span>
            <span className="font-bold text-slate-900 dark:text-white">
              {ticket?.used ? tr('Boarded', 'चढिसकेको') : tr('Not yet', 'बाँकी')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
