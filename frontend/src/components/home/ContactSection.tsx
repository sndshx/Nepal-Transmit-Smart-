import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import { useT } from '@/i18n';
import { toast } from '@/store/notificationStore';
import SectionHeading from './SectionHeading';

const contactSchema = z.object({
  name: z.string().min(2, 'Please enter your name'),
  email: z.string().email('Please enter a valid email'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export default function ContactSection() {
  const { tr } = useT();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({ resolver: zodResolver(contactSchema) });

  const onSubmit = (data: ContactFormValues) => {
    toast.success(
      tr('Demo only — Message received!', 'डेमो मात्र — सन्देश प्राप्त भयो!'),
      `${data.name} (${data.email})`,
    );
    reset();
  };

  return (
    <section id="contact" className="relative z-10 py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          badge={tr('Contact', 'सम्पर्क')}
          nepaliSub="सम्पर्क"
          title={tr('Let’s build smarter transit together.', 'स्मार्ट यातायात सँगै निर्माण गरौं।')}
        />

        <div className="grid gap-8 lg:grid-cols-5">
          <div className="space-y-4 rounded-3xl border border-black/10 bg-white/75 p-7 shadow-soft backdrop-blur-xl dark:border-white/15 dark:bg-white/5 lg:col-span-2">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {tr('Reach out in Kathmandu', 'काठमाडौँमा सम्पर्क गर्नुहोस्')}
            </h3>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {tr(
                'Partner your fleet, pilot a city corridor, or ask about our open API.',
                'आफ्नो सवारी फ्लीट जोड्न वा पाइलट रुटको लागि सम्पर्क गर्नुहोस्।',
              )}
            </p>
            <ul className="space-y-3 pt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-primary" /> +977 98XXXXXXXX
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-primary" /> hello@nepaltransit.np
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-primary" /> Putalisadak, Kathmandu, Nepal
              </li>
            </ul>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4 rounded-3xl border border-black/10 bg-white/80 p-7 shadow-lift backdrop-blur-xl dark:border-white/15 dark:bg-white/5 lg:col-span-3"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  {tr('Name', 'नाम')}
                </label>
                <input id="contact-name" {...register('name')} placeholder="Sita Gurung" className="input-base" />
                {errors.name && <p className="mt-1 text-xs font-semibold text-primary">{errors.name.message}</p>}
              </div>
              <div>
                <label htmlFor="contact-email" className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  {tr('Email', 'इमेल')}
                </label>
                <input id="contact-email" type="email" {...register('email')} placeholder="sita@example.np" className="input-base" />
                {errors.email && <p className="mt-1 text-xs font-semibold text-primary">{errors.email.message}</p>}
              </div>
            </div>
            <div>
              <label htmlFor="contact-message" className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                {tr('Message', 'सन्देश')}
              </label>
              <textarea
                id="contact-message"
                rows={4}
                {...register('message')}
                placeholder={tr('Tell us about your route or fleet…', 'आफ्नो रुट वा सवारी फ्लीटबारे लेख्नुहोस्…')}
                className="input-base"
              />
              {errors.message && <p className="mt-1 text-xs font-semibold text-primary">{errors.message.message}</p>}
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-accent px-7 py-3 text-sm font-extrabold text-white shadow-lg transition hover:brightness-110"
            >
              <Send className="h-4 w-4" />
              {tr('Send Message', 'सन्देश पठाउनुहोस्')}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
