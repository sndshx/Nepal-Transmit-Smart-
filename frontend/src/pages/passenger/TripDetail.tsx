import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Home, MessageSquareWarning, RotateCcw, Star, XCircle, CheckCircle2 } from 'lucide-react';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import Badge, { statusTone } from '@/components/common/Badge';
import Input, { Textarea } from '@/components/common/Input';
import Select from '@/components/common/Select';
import Modal, { ConfirmModal } from '@/components/common/Modal';
import QueryView from '@/components/common/QueryView';
import EmptyState from '@/components/common/EmptyState';
import { SkeletonCards } from '@/components/common/Skeleton';
import LiveMap from '@/components/map/LiveMap';
import { useCurrentUser } from '@/hooks/useAuth';
import { useT } from '@/i18n';
import { useQuery } from '@/services/db';
import * as bookingService from '@/services/bookingService';
import * as complaintService from '@/services/complaintService';
import { cols } from '@/services/collections';
import { useLiveVehicles } from '@/store/fleetStore';
import { toast } from '@/store/notificationStore';
import { cn, fmtDateTime, npr } from '@/utils/format';

const RATING_TAGS = [
  { id: 'Clean', en: 'Clean', ne: 'सफा' },
  { id: 'On time', en: 'On time', ne: 'समयमा' },
  { id: 'Polite', en: 'Polite', ne: 'नम्र' },
  { id: 'Safe drive', en: 'Safe drive', ne: 'सुरक्षित' },
];

const complaintSchema = z.object({
  category: z.enum(['fare', 'safety', 'delay', 'behaviour', 'other']),
  subject: z.string().min(4, 'Subject must be at least 4 characters'),
  body: z.string().min(10, 'Please describe the issue (at least 10 characters)'),
});
type ComplaintForm = z.infer<typeof complaintSchema>;

export default function TripDetail() {
  const { id } = useParams<{ id: string }>();
  const user = useCurrentUser();
  const { lang, tr } = useT();
  const navigate = useNavigate();

  const q = useQuery(() => bookingService.getBooking(id ?? ''), [id]);
  const liveVehicles = useLiveVehicles();

  const [stars, setStars] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('');
  const [ratingBusy, setRatingBusy] = useState(false);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelBusy, setCancelBusy] = useState(false);
  const [complaintOpen, setComplaintOpen] = useState(false);

  const form = useForm<ComplaintForm>({
    resolver: zodResolver(complaintSchema),
    defaultValues: { category: 'delay', subject: '', body: '' },
  });

  const toggleTag = (tag: string) =>
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));

  const submitRating = async (bookingId: string) => {
    setRatingBusy(true);
    try {
      const combined = [selectedTags.join(', '), feedback.trim()].filter(Boolean).join(' — ');
      await bookingService.rateBooking(bookingId, stars, combined || 'Good trip');
      toast.success(tr('Thanks for rating!', 'मूल्याङ्कनको लागि धन्यवाद!'));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : tr('Could not save rating', 'मूल्याङ्कन सुरक्षित गर्न असफल'));
    } finally {
      setRatingBusy(false);
    }
  };

  const handleCancel = async (bookingId: string) => {
    setCancelBusy(true);
    try {
      await bookingService.cancelBooking(bookingId);
      toast.success(tr('Booking cancelled & refunded', 'बुकिङ रद्द र रकम फिर्ता गरियो'));
      setCancelOpen(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : tr('Cancel failed', 'रद्द गर्न असफल'));
    } finally {
      setCancelBusy(false);
    }
  };

  const onComplaintSubmit = form.handleSubmit(async (values) => {
    try {
      await complaintService.createComplaint({ userId: user.id, ...values });
      toast.success(tr('Complaint submitted', 'गुनासो दर्ता भयो'), tr('Admin will review it shortly.', 'प्रशासकले छिट्टै हेर्नेछन्।'));
      form.reset();
      setComplaintOpen(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : tr('Failed to file complaint', 'गुनासो पठाउन असफल'));
    }
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/app/trips')}
          className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-primary dark:text-slate-300"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {tr('Back to trips', 'यात्रामा फर्कनुहोस्')}
        </button>
        <Link to="/app/home" className="inline-flex items-center gap-1 text-xs font-bold text-primary">
          <Home className="h-3.5 w-3.5" aria-hidden />
          {tr('Home', 'गृहपृष्ठ')}
        </Link>
      </div>

      <QueryView q={q} skeleton={<SkeletonCards count={3} />}>
        {(data) => {
          if (!data) {
            return (
              <EmptyState
                title={tr('Booking not found', 'बुकिङ भेटिएन')}
                action={<Link to="/app/trips"><Button size="sm">{tr('Back to trips', 'यात्रामा फर्कनुहोस्')}</Button></Link>}
              />
            );
          }

          const { booking, trip, route, vehicle, from, to } = data;
          const stops = route ? route.stopIds.map((sid) => cols.stops.get(sid)).filter((s): s is NonNullable<typeof s> => !!s) : [];
          const routeVehicles = vehicle ? liveVehicles.filter((v) => v.id === vehicle.id) : [];
          const isUpcoming = booking.status === 'confirmed' || booking.status === 'flagged';

          return (
            <div className="space-y-4">
              {/* Summary */}
              <Card className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
                      {lang === 'ne' ? route?.nameNe ?? route?.name : route?.name ?? tr('Trip Detail', 'यात्रा विवरण')}
                    </h1>
                    {from && to && (
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {lang === 'ne' ? from.nameNe : from.name} → {lang === 'ne' ? to.nameNe : to.name}
                      </p>
                    )}
                  </div>
                  <Badge tone={statusTone(booking.status)} dot>{booking.status}</Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-50 p-3 text-xs dark:bg-navy-700/60">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">{tr('Departure', 'प्रस्थान')}</p>
                    <p className="font-bold text-slate-900 dark:text-white">{fmtDateTime(trip?.departure ?? booking.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">{tr('Seats & Vehicle', 'सिट र गाडी')}</p>
                    <p className="font-bold text-slate-900 dark:text-white">{booking.seats.join(', ')} · {vehicle?.plate ?? '—'}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">{tr('Payment', 'भुक्तानी')}</p>
                    <p className="font-bold uppercase text-slate-900 dark:text-white">{booking.method}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">{tr('Fare / Total', 'भाडा / जम्मा')}</p>
                    <p className="font-extrabold text-primary">
                      {npr(booking.total, lang)}
                      {booking.discount > 0 && (
                        <span className="ml-1 text-[11px] font-normal text-success">(-{npr(booking.discount, lang)})</span>
                      )}
                    </p>
                  </div>
                </div>
              </Card>

              {/* Map */}
              {route && (
                <Card padded={false} className="overflow-hidden">
                  <LiveMap
                    height={210}
                    routeIds={[route.id]}
                    stops={stops}
                    vehicles={routeVehicles}
                    fitPoints={stops.map((s) => [s.lat, s.lng] as [number, number])}
                  />
                </Card>
              )}

              {/* Rating */}
              <Card title={tr('Rate your trip', 'यात्राको मूल्याङ्कन गर्नुहोस्')}>
                {booking.rating ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-amber-500">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star key={i} className={cn('h-5 w-5', i < booking.rating! ? 'fill-amber-400' : 'text-slate-300 dark:text-slate-600')} />
                      ))}
                      <span className="ml-2 inline-flex items-center gap-1 text-xs font-bold text-success">
                        <CheckCircle2 className="h-4 w-4" aria-hidden />
                        {tr('Submitted', 'पेश गरियो')}
                      </span>
                    </div>
                    {booking.feedback && <p className="text-xs text-slate-600 dark:text-slate-300">{booking.feedback}</p>}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setStars(n)}
                          aria-label={`${n} ${tr('stars', 'तारा')}`}
                          className="rounded-lg p-1 transition hover:scale-110"
                        >
                          <Star className={cn('h-7 w-7', n <= stars ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600')} />
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {RATING_TAGS.map((t) => {
                        const on = selectedTags.includes(t.id);
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => toggleTag(t.id)}
                            className={cn(
                              'rounded-full border px-3 py-1 text-xs font-semibold transition',
                              on
                                ? 'border-primary bg-primary/10 text-primary'
                                : 'border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300',
                            )}
                          >
                            {lang === 'ne' ? t.ne : t.en}
                          </button>
                        );
                      })}
                    </div>

                    <Textarea
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      rows={2}
                      placeholder={tr('Share any feedback about the ride…', 'यात्राबारे प्रतिक्रिया लेख्नुहोस्…')}
                    />

                    <Button full loading={ratingBusy} onClick={() => submitRating(booking.id)}>
                      {tr('Submit rating', 'मूल्याङ्कन पठाउनुहोस्')}
                    </Button>
                  </div>
                )}
              </Card>

              {/* Actions */}
              <div className="grid grid-cols-2 gap-2">
                {route && (
                  <Link to={`/app/route/${route.id}`}>
                    <Button full variant="secondary">
                      <RotateCcw className="h-4 w-4" aria-hidden />
                      {tr('Book again', 'फेरि बुक')}
                    </Button>
                  </Link>
                )}
                <Button full variant="outline" onClick={() => setComplaintOpen(true)}>
                  <MessageSquareWarning className="h-4 w-4" aria-hidden />
                  {tr('File a complaint', 'गुनासो दर्ता')}
                </Button>
              </div>

              {isUpcoming && (
                <Button full variant="danger" onClick={() => setCancelOpen(true)}>
                  <XCircle className="h-4 w-4" aria-hidden />
                  {tr('Cancel booking', 'बुकिङ रद्द गर्नुहोस्')}
                </Button>
              )}

              <ConfirmModal
                open={cancelOpen}
                onClose={() => setCancelOpen(false)}
                onConfirm={() => handleCancel(booking.id)}
                loading={cancelBusy}
                danger
                title={tr('Cancel booking?', 'बुकिङ रद्द गर्ने?')}
                message={tr('Your fare will be refunded to your wallet immediately.', 'तपाईंको भाडा तुरुन्तै वालेटमा फिर्ता हुनेछ।')}
              />

              <Modal
                open={complaintOpen}
                onClose={() => setComplaintOpen(false)}
                title={tr('File a complaint', 'गुनासो दर्ता गर्नुहोस्')}
              >
                <form onSubmit={onComplaintSubmit} className="space-y-3">
                  <Select
                    label={tr('Category', 'वर्ग')}
                    error={form.formState.errors.category?.message}
                    options={[
                      { value: 'delay', label: tr('Delay', 'ढिलाइ') },
                      { value: 'fare', label: tr('Fare issue', 'भाडा समस्या') },
                      { value: 'safety', label: tr('Safety', 'सुरक्षा') },
                      { value: 'behaviour', label: tr('Staff behaviour', 'व्यवहार') },
                      { value: 'other', label: tr('Other', 'अन्य') },
                    ]}
                    {...form.register('category')}
                  />
                  <Input
                    label={tr('Subject', 'विषय')}
                    placeholder={tr('Short summary of the issue', 'समस्याको छोटो शीर्षक')}
                    error={form.formState.errors.subject?.message}
                    {...form.register('subject')}
                  />
                  <Textarea
                    label={tr('Details', 'विवरण')}
                    placeholder={tr('Describe what happened…', 'के भयो लेख्नुहोस्…')}
                    error={form.formState.errors.body?.message}
                    {...form.register('body')}
                  />
                  <Button type="submit" full loading={form.formState.isSubmitting}>
                    {tr('Submit complaint', 'गुनासो पठाउनुहोस्')}
                  </Button>
                </form>
              </Modal>
            </div>
          );
        }}
      </QueryView>
    </div>
  );
}
