import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, Mail, Share2 } from 'lucide-react';
import { useT } from '@/i18n';
import { toast } from '@/store/notificationStore';
import { formatBs } from '@/utils/bsDate';

export default function FooterSection() {
  const { tr, lang } = useT();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const now = new Date();
  const adStr = now.toLocaleDateString(lang === 'ne' ? 'ne-NP' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const go = (path: string) => {
    navigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.info(tr('Demo only', 'डेमो मात्र'), tr('Newsletter signup is a demo preview.', 'न्यूजलेटर डेमो मात्र हो।'));
    setEmail('');
  };

  const columns = [
    {
      title: tr('Platform', 'प्लेटफर्म'),
      links: [
        { label: tr('Home', 'गृह'), path: '/' },
        { label: tr('Features', 'सुविधाहरू'), path: '/features' },
        { label: tr('How It Works', 'कसरी काम गर्छ'), path: '/how-it-works' },
      ],
    },
    {
      title: tr('Roles', 'भूमिकाहरू'),
      links: [
        { label: tr('For Operators', 'अपरेटरका लागि'), path: '/operators' },
        { label: tr('Drivers', 'चालक'), path: '/operators' },
        { label: tr('Passengers', 'यात्रु'), path: '/features' },
      ],
    },
    {
      title: tr('Company', 'कम्पनी'),
      links: [
        { label: tr('Business Model', 'व्यापार मोडेल'), path: '/business' },
        { label: tr('Contact', 'सम्पर्क'), path: '/contact' },
      ],
    },
    {
      title: tr('Legal', 'कानुनी'),
      links: [
        { label: tr('Privacy Policy', 'गोपनीयता नीति'), path: '/privacy' },
        { label: tr('Terms of Service', 'सेवाका सर्तहरू'), path: '/terms' },
      ],
    },
  ];

  return (
    <footer className="relative z-10 overflow-hidden border-t border-black/10 bg-paper text-slate-600 dark:border-white/10 dark:bg-navy dark:text-slate-300">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-64 w-[42rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl dark:bg-primary/15" />

      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16">
        <div className="grid gap-8 sm:gap-12 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="Nepal Transit Smart"
                className="h-9 w-9 rounded-full object-contain shadow-sm sm:h-11 sm:w-11"
              />
              <span className="text-base font-extrabold tracking-tight text-secondary dark:text-white sm:text-lg">
                Nepal Transit <span className="text-primary dark:text-accent">Smart</span>
              </span>
            </div>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:mt-4 sm:text-sm">
              {tr('One Platform for Smarter Travel in Nepal.', 'नेपालमा स्मार्ट यात्राको एक प्लेटफर्म।')}
            </p>
            <form
              onSubmit={handleNewsletter}
              className="mt-4 flex items-center rounded-full border border-black/10 bg-white/85 p-1 shadow-soft backdrop-blur-md focus-within:border-primary/50 dark:border-white/15 dark:bg-white/[0.06] dark:focus-within:border-accent/60 sm:mt-6 sm:p-1.5"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={tr('Email for updates', 'अपडेटका लागि इमेल')}
                aria-label="Newsletter email"
                className="w-full bg-transparent px-3 py-1 text-xs text-secondary placeholder:text-slate-400 focus:outline-none dark:text-white sm:px-3.5 sm:py-1.5"
              />
              <button
                type="submit"
                className="shrink-0 rounded-full bg-primary px-3.5 py-1.5 text-[11px] font-extrabold text-white shadow-sm transition hover:bg-primary-600 sm:px-4 sm:py-2 sm:text-xs"
              >
                {tr('Join', 'जोडिनुहोस्')}
              </button>
            </form>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="mb-2.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-secondary dark:text-white/90 sm:mb-4 sm:text-[11px]">{col.title}</h4>
              <ul className="space-y-1.5 text-xs sm:space-y-2.5 sm:text-sm">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <button type="button" onClick={() => go(l.path)} className="text-slate-600 transition hover:translate-x-0.5 hover:text-primary dark:text-slate-400 dark:hover:text-white">
                      {l.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-5 text-[11px] text-slate-500 dark:border-white/10 dark:text-slate-400 sm:mt-14 sm:pt-7 sm:text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span>© 2026 Nepal Transit Smart. Smart Public Transportation for a Smarter Nepal.</span>
            <span className="inline-flex items-center gap-1.5 font-bold text-secondary dark:text-white">
              · Made with ❤️ in Nepal
            </span>
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="rounded-full border border-black/10 bg-white/80 px-2.5 py-1 text-[10px] font-bold text-primary dark:border-white/10 dark:bg-white/5 dark:text-accent sm:px-3 sm:text-xs">
              {adStr} AD · {formatBs(now, lang)}
            </span>
            <div className="flex gap-1.5 sm:gap-2">
              {[Globe, Share2, Mail].map((Icon, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label="Social link"
                  onClick={() => toast.info(tr('Demo only', 'डेमो मात्र'))}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-black/10 bg-white/80 text-secondary transition hover:border-primary/40 hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:border-accent/50 dark:hover:bg-white/10 dark:hover:text-white sm:h-8 sm:w-8"
                >
                  <Icon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
