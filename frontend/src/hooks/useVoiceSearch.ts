import { useCallback, useRef, useState } from 'react';

interface RecognitionLike { lang: string; interimResults: boolean; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; start(): void; stop(): void }
type Ctor = new () => RecognitionLike;

/** Web Speech API voice search. `supported=false` -> UI should show a typed fallback prompt. */
export function useVoiceSearch(lang: 'en' | 'ne', onText: (t: string) => void) {
  const [listening, setListening] = useState(false);
  const rec = useRef<RecognitionLike | null>(null);
  const w = window as unknown as { SpeechRecognition?: Ctor; webkitSpeechRecognition?: Ctor };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  const supported = !!Ctor;

  const start = useCallback(() => {
    if (!Ctor) return false;
    const r = new Ctor();
    r.lang = lang === 'ne' ? 'ne-NP' : 'en-IN';
    r.interimResults = false;
    r.onresult = (e) => onText(e.results[0][0].transcript);
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    rec.current = r;
    setListening(true);
    r.start();
    return true;
  }, [Ctor, lang, onText]);

  const stop = useCallback(() => { rec.current?.stop(); setListening(false); }, []);
  return { supported, listening, start, stop };
}
