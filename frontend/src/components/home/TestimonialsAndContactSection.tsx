import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Mail, MessageSquare, Phone, Quote, Send, User } from 'lucide-react';
import SectionHeader from './SectionHeader';
import PagodaCorner from '@/components/nepal/PagodaCorner';
import Input, { Textarea } from '@/components/common/Input';
import Button from '@/components/common/Button';
import { testimonials } from '@/mocks/analytics';
import { toast } from '@/store/notificationStore';
import { validNepalPhone } from '@/utils/format';
import { useT } from '@/i18n';

const schema = z.object({
  name: z.string().min(2, 'Please enter your name'),
  phone: z.string().refine(validNepalPhone, 'Enter a valid Nepal phone (+977 98XXXXXXXX)'),
  message: z.string().min(8, 'Message must be at least 8 characters'),
});

type ContactForm = z.infer<typeof schema>;

/** Sections 11, 12, 13: Testimonials, Final CTA Band, and Contact Form. */
export default function TestimonialsAndContactSection() {
  const { t, tr } = useT();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactForm>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', phone: '+977 98', message: '' },
  });

  const onSubmit = async (data: ContactForm) => {
    await new Promise((r) => setTimeout(r, 350));
    toast.success(
      tr('Message sent!', 'सन्देश पठाइयो!'),
      tr(`Thank you ${data.name}, we will reach out shortly.`, `धन्यवाद ${data.name}, हामी छिट्टै सम्पर्क गर्नेछौँ।`),
    );
    reset({ name: '', phone: '+977 98', message: '' });
  };

  return (
    <>
      {/* 11) Testimonials */}
      <section id="testimonials" className="mx-auto max-w-7xl px-4 py-16 sm:py-20">
        <SectionHeader
          eyebrow={tr('Community Voices', 'समुदायको अनुभव')}
          title={tr('Trusted by Riders, Drivers & Operators', 'यात्रु, चालक र सञ्चालकको विश्वास')}
          subtitleNe="अनुभव · Testimonials"
        />

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {testimonials.map((item) => (
            <div key={item.name} className="card relative flex flex-col justify-between p-6">
              <Quote className="h-7 w-7 text-primary/25 dark:text-accent/30" aria-hidden="true" />
              <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                “{item.text}”
              </p>
              <div className="mt-5 border-t border-black/5 pt-4 dark:border-white/10">
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">{item.name}</div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{item.role}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 12) CTA Band */}
      <section className="mx-auto max-w-7xl px-4 py-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary via-primary-600 to-secondary px-6 py-12 text-white shadow-lift sm:px-12">
          <PagodaCorner position="tl" className="absolute left-0 top-0 h-24 w-24 text-white/25 dark:text-white/20" />
          <PagodaCorner position="br" className="absolute bottom-0 right-0 h-24 w-24 text-white/25 dark:text-white/20" />
          <div className="relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="text-xs font-extrabold uppercase tracking-wider text-amber-200">
                🙏 {tr('Ready to Ride Smarter?', 'स्मार्ट यात्राको लागि तयार हुनुहुन्छ?')}
              </p>
              <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                {tr('Join Nepal Transit Smart Today', 'आजै नेपाल ट्रान्जिट स्मार्टमा जोडिनुहोस्')}
              </h2>
              <p className="mt-2 text-sm text-white/85">
                {tr(
                  'Create a free passenger, driver, or operator account in under a minute.',
                  'एक मिनेटमै निःशुल्क यात्रु, चालक वा सञ्चालक खाता बनाउनुहोस्।',
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/register">
                <Button size="lg" variant="accent">
                  {t('getStarted')}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" className="border border-white/30 bg-white/10 text-white hover:bg-white/20">
                  {t('login')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 13) Contact Form */}
      <section id="contact" className="mx-auto max-w-7xl px-4 py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeader
              align="left"
              eyebrow={tr('Get in Touch', 'सम्पर्क गर्नुहोस्')}
              title={t('contactUs')}
              subtitleNe="सम्पर्क · Contact"
              description={tr(
                'Have questions about fleet onboarding, university passes, or city partnerships? Send us a note.',
                'फ्लीट दर्ता, विद्यार्थी पास वा साझेदारी बारे जिज्ञासा छ? हामीलाई सन्देश पठाउनुहोस्।',
              )}
            />
            <div className="mt-6 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-primary dark:text-accent" />
                <span>+977 9812345678</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-primary dark:text-accent" />
                <span>hello@nepaltransit.np</span>
              </div>
              <div className="flex items-center gap-3">
                <MessageSquare className="h-4 w-4 text-primary dark:text-accent" />
                <span>Putalisadak, Kathmandu · 9 AM – 6 PM NPT</span>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="card relative overflow-hidden p-6 sm:p-8 lg:col-span-7"
          >
            <PagodaCorner position="tr" className="absolute right-0 top-0 h-16 w-16" />
            <div className="relative z-10 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label={t('name')}
                  placeholder={tr('e.g. Sita Gurung', 'जस्तै: सीता गुरुङ')}
                  icon={<User className="h-4 w-4" />}
                  error={errors.name?.message}
                  {...register('name')}
                />
                <Input
                  label={t('phone')}
                  placeholder="+977 98XXXXXXXX"
                  icon={<Phone className="h-4 w-4" />}
                  error={errors.phone?.message}
                  {...register('phone')}
                />
              </div>
              <Textarea
                label={tr('Message', 'सन्देश')}
                placeholder={tr('Tell us how we can help...', 'हामी कसरी मद्दत गर्न सक्छौँ...')}
                error={errors.message?.message}
                {...register('message')}
              />
              <Button type="submit" size="lg" loading={isSubmitting}>
                <Send className="h-4 w-4" />
                {tr('Send Message', 'सन्देश पठाउनुहोस्')}
              </Button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
