import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Mic, MicOff, Send, Trash2, ArrowUpRight, User as UserIcon } from 'lucide-react';
import Button from '@/components/common/Button';
import * as aiService from '@/services/aiService';
import { useT } from '@/i18n';
import { useVoiceSearch } from '@/hooks/useVoiceSearch';
import { cn } from '@/utils/format';

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  textNe?: string;
  links?: { label: string; to: string }[];
  at: string;
}

const STORAGE_KEY = 'nts-assistant-chat';

const SUGGESTIONS = [
  { en: 'Kalanki to Koteshwor', ne: 'कलंकी देखि कोटेश्वर' },
  { en: 'Cheapest route', ne: 'सबैभन्दा सस्तो रुट' },
  { en: 'Any delays?', ne: 'कुनै ढिलाइ छ?' },
  { en: 'My wallet', ne: 'मेरो वालेट' },
];

const INITIAL_MSG: ChatMessage = {
  id: 'welcome',
  sender: 'bot',
  text: 'Namaste! Ask me about routes, fares, traffic delays, your wallet, or emergency SOS.',
  textNe: 'नमस्ते! मलाई रुट, भाडा, ट्राफिक ढिलाइ, वालेट वा आपतकालीन SOS बारे सोध्नुहोस्।',
  at: new Date().toISOString(),
};

function loadHistory(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ChatMessage[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch { /* ignore */ }
  return [INITIAL_MSG];
}

export default function AssistantChat() {
  const { lang, tr } = useT();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ChatMessage[]>(loadHistory);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch { /* quota */ }
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const sendMessage = async (raw: string) => {
    const text = raw.trim();
    if (!text || typing) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setTyping(true);
    try {
      const reply = await aiService.chat(text);
      const botMsg: ChatMessage = {
        id: `b-${Date.now()}`,
        sender: 'bot',
        text: reply.text,
        textNe: reply.textNe,
        links: reply.links,
        at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          sender: 'bot',
          text: 'Sorry, I had trouble answering that. Please try again.',
          textNe: 'माफ गर्नुहोस्, जवाफ दिन समस्या भयो। कृपया फेरि प्रयास गर्नुहोस्।',
          at: new Date().toISOString(),
        },
      ]);
    } finally {
      setTyping(false);
    }
  };

  const voice = useVoiceSearch(lang, (spoken) => {
    setInput(spoken);
    void sendMessage(spoken);
  });

  const clearChat = () => {
    setMessages([{ ...INITIAL_MSG, at: new Date().toISOString() }]);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Bot className="h-4 w-4 text-primary" aria-hidden />
          {tr('AI Transit Assistant', 'एआई यातायात सहायक')}
        </div>
        <button
          type="button"
          onClick={clearChat}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-danger dark:text-slate-400 dark:hover:bg-white/10"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden />
          {tr('Clear chat', 'च्याट खाली गर्नुहोस्')}
        </button>
      </div>

      {/* Message list */}
      <div className="card flex h-[380px] flex-col gap-3 overflow-y-auto p-4">
        {messages.map((m) => {
          const isUser = m.sender === 'user';
          const body = lang === 'ne' && m.textNe ? m.textNe : m.text;
          return (
            <div key={m.id} className={cn('flex gap-2', isUser ? 'justify-end' : 'justify-start')}>
              {!isUser && (
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Bot className="h-4 w-4" aria-hidden />
                </div>
              )}
              <div
                className={cn(
                  'max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
                  isUser
                    ? 'rounded-br-sm bg-primary text-white'
                    : 'rounded-bl-sm bg-slate-100 text-slate-800 dark:bg-navy-600 dark:text-slate-100',
                )}
              >
                <p>{body}</p>
                {m.links && m.links.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.links.map((lk) => (
                      <button
                        key={lk.to + lk.label}
                        type="button"
                        onClick={() => navigate(lk.to)}
                        className="inline-flex items-center gap-1 rounded-xl bg-white px-2.5 py-1 text-xs font-bold text-primary shadow-sm transition hover:bg-primary hover:text-white dark:bg-navy-700 dark:text-red-300 dark:hover:bg-primary dark:hover:text-white"
                      >
                        {lk.label}
                        <ArrowUpRight className="h-3 w-3" aria-hidden />
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {isUser && (
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary/10 text-secondary dark:bg-blue-400/20 dark:text-blue-300">
                  <UserIcon className="h-4 w-4" aria-hidden />
                </div>
              )}
            </div>
          );
        })}

        {typing && (
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Bot className="h-4 w-4" aria-hidden />
            </div>
            <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm bg-slate-100 px-3.5 py-2.5 dark:bg-navy-600" aria-label={tr('Typing', 'टाइप गर्दै')}>
              <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.2s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.1s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Suggestion chips */}
      <div className="hide-scrollbar flex gap-2 overflow-x-auto pb-1">
        {SUGGESTIONS.map((s) => (
          <button
            key={s.en}
            type="button"
            onClick={() => void sendMessage(lang === 'ne' ? s.ne : s.en)}
            className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-primary hover:text-primary dark:border-white/10 dark:bg-navy-700 dark:text-slate-200"
          >
            {lang === 'ne' ? s.ne : s.en}
          </button>
        ))}
      </div>

      {/* Input bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className="flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={tr('Ask about routes, fares, delays…', 'रुट, भाडा, ढिलाइ बारे सोध्नुहोस्…')}
          aria-label={tr('Message assistant', 'सहायकलाई सन्देश')}
          className="input-base flex-1"
        />
        {voice.supported && (
          <Button
            type="button"
            variant={voice.listening ? 'danger' : 'outline'}
            size="md"
            onClick={() => (voice.listening ? voice.stop() : voice.start())}
            aria-label={voice.listening ? tr('Stop voice input', 'आवाज बन्द गर्नुहोस्') : tr('Voice input', 'आवाजबाट सोध्नुहोस्')}
            className="px-3"
          >
            {voice.listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </Button>
        )}
        <Button type="submit" size="md" disabled={!input.trim() || typing} aria-label={tr('Send', 'पठाउनुहोस्')} className="px-3.5">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
