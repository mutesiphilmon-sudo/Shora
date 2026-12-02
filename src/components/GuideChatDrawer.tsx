import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { ASSET_PATHS, formatRwf } from '../game/questsData';
import type { JarBalances } from '../game/types';
import { IllustratedAsset } from './IllustratedAsset';

export interface ChatTurn {
  id: string;
  role: 'user' | 'model';
  text: string;
}

interface GuideChatDrawerProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  prefillPrompt?: string | null;
  onClearPrefill?: () => void;
  explorerName: string;
  weekNumber: number;
  jars: JarBalances;
  completedCount: number;
  activeTopic: string;
}

const STARTER_QUESTIONS = [
  'What is the difference between revenue and profit?',
  'Why should I cover Needs before Wants at Kimironko Market?',
  'How does +5% weekly interest grow my Save Jar in RWF?',
  'Why keep an emergency fund instead of spending every franc?',
];

export function GuideChatDrawer({
  isOpen,
  onOpenChange,
  prefillPrompt,
  onClearPrefill,
  explorerName,
  weekNumber,
  jars,
  completedCount,
  activeTopic,
}: GuideChatDrawerProps) {
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      id: 'welcome-aline',
      role: 'model',
      text: `Muraho ${explorerName}! I am Guide Aline. Ask me anything about RWF budgeting, profit math, savings jars, or any Kigali quest or quiz question!`,
    },
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen && prefillPrompt) {
      setInput(prefillPrompt);
      onClearPrefill?.();
    }
  }, [isOpen, prefillPrompt, onClearPrefill]);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const sendMessage = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isSending) return;

    setErrorMsg(null);
    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userTurn];
    setMessages(nextHistory);
    setInput('');
    setIsSending(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages
            .filter((m) => m.id !== 'welcome-aline')
            .slice(-8)
            .map((m) => ({ role: m.role, text: m.text })),
          context: {
            explorerName,
            weekNumber,
            saveRwf: jars.save,
            spendRwf: jars.spend,
            shareRwf: jars.share,
            completedCount,
            activeTopic,
          },
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        setErrorMsg(data.error || 'Guide Aline could not answer right now. Please try again.');
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: data.reply!,
        },
      ]);
    } catch {
      setErrorMsg('Network hiccup talking to Guide Aline. Please check your connection and try again.');
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-4 right-4 z-40">
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          aria-label="Open Guide Aline financial tutor chat"
          className="inline-flex items-center gap-2.5 min-h-[46px] pl-3 pr-4 py-2 rounded-2xl bg-[#143325] hover:bg-[#0D241A] text-white text-sm font-semibold shadow-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          <MessageCircle className="w-4 h-4 text-amber-300" aria-hidden="true" />
          <span>Ask Aline</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Guide Aline AI Financial Tutor"
      className="fixed bottom-4 right-4 z-50 w-[min(420px,calc(100vw-2rem))] h-[min(580px,calc(100vh-5rem))] bg-white border border-[#D4D0C4] rounded-2xl shadow-xl flex flex-col overflow-hidden"
    >
      <div className="bg-[#143325] text-white px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl overflow-hidden border border-emerald-500/40 shrink-0">
            <IllustratedAsset
              src={ASSET_PATHS.guideAline}
              alt="Guide Aline"
              className="w-full h-full object-cover object-top"
              fallbackTitle="Guide Aline"
            />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold text-white truncate">
              Guide Aline · Money Tutor
            </h2>
            <p className="text-xs text-emerald-200 truncate tabular-nums">
              Save {formatRwf(jars.save)} · Week {weekNumber} · {activeTopic}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenChange(false)}
          aria-label="Close Guide Aline chat"
          className="p-2 rounded-lg text-emerald-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF9F5]">
        {messages.map((turn) => {
          const isUser = turn.role === 'user';
          return (
            <div
              key={turn.id}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                  isUser
                    ? 'bg-emerald-700 text-white rounded-br-sm'
                    : 'bg-white border border-[#E5E2D9] text-[#1C241E] rounded-bl-sm'
                }`}
              >
                {turn.text}
              </div>
            </div>
          );
        })}

        {isSending && (
          <div className="flex justify-start">
            <div className="bg-white border border-[#E5E2D9] text-[#526057] rounded-2xl rounded-bl-sm px-4 py-2.5 text-xs font-medium">
              Guide Aline is thinking...
            </div>
          </div>
        )}

        {messages.length === 1 && !isSending && (
          <div className="pt-2 space-y-1.5">
            <p className="text-xs font-semibold text-[#526057]">Try asking:</p>
            <div className="flex flex-col gap-1.5">
              {STARTER_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendMessage(q)}
                  className="text-left text-xs font-medium text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl px-3 py-2 transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="px-4 py-2 bg-red-50 border-t border-red-200 text-xs font-medium text-red-800"
        >
          {errorMsg}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="p-3 bg-white border-t border-[#E5E2D9] flex items-center gap-2"
      >
        <label htmlFor="guide-chat-input" className="sr-only">
          Ask Guide Aline a money question
        </label>
        <input
          id="guide-chat-input"
          type="text"
          maxLength={600}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about RWF, saving, profit..."
          disabled={isSending}
          className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D4D0C4] bg-[#FAF9F5] text-sm text-[#14231A] focus:outline-none focus:ring-2 focus:ring-emerald-600"
        />
        <button
          type="submit"
          disabled={isSending || !input.trim()}
          aria-label="Send message to Guide Aline"
          className="min-h-[44px] min-w-[44px] px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
        </button>
      </form>
    </aside>
  );
}
