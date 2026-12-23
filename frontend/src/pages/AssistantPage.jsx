import React, { useEffect, useRef, useState } from 'react';
import { Send, Trash2, Bot, User, ExternalLink, Sparkles } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAppData } from '../contexts/AppDataContext';
import { api } from '../services/api';
import { localChatRespond } from '../utils/localRagEngine';
import { isSafeHttpUrl, maskSensitiveNumbers } from '../utils/helpers';
import ModeBanner from '../components/ModeBanner';

const WELCOME_MESSAGE = {
  en: 'Namaste! I am **Saathi AI**, your guide to Indian Central and Maharashtra government welfare schemes. Ask me about scholarships, farmers, women’s schemes, housing, required documents, or application steps.',
  hi: 'नमस्ते! मैं **Saathi AI** हूँ — केंद्र और महाराष्ट्र सरकार की कल्याणकारी योजनाओं का आपका मार्गदर्शक। छात्रवृत्ति, किसान, महिला योजनाएँ, आवास या दस्तावेज़ों के बारे में पूछें।',
  mr: 'नमस्कार! मी **Saathi AI** आहे — केंद्र आणि महाराष्ट्र शासनाच्या कल्याणकारी योजनांसाठी तुमचा मार्गदर्शक. शिष्यवृत्ती, शेतकरी, महिला योजना, घरकुल किंवा कागदपत्रांबद्दल विचारा.',
};

export default function AssistantPage() {
  const { t, language, setLanguage } = useLanguage();
  const { backendOnline, aiMode } = useAppData();

  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('ss_chat_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return [{ id: 'welcome', role: 'assistant', text: WELCOME_MESSAGE[language] || WELCOME_MESSAGE.en, mode: aiMode, sources: [] }];
  });
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem('ss_chat_history', JSON.stringify(messages.slice(-40)));
    } catch {
      // ignore
    }
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const sendMessage = async (rawText) => {
    const clean = maskSensitiveNumbers((rawText ?? input).trim());
    if (!clean || typing) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: clean };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setTyping(true);

    try {
      let response;
      if (backendOnline) {
        response = await api.chat({
          message: clean,
          language,
          history: nextHistory.slice(-8).map((m) => ({ role: m.role, text: m.text })),
        });
      } else {
        await new Promise((r) => setTimeout(r, 450));
        response = localChatRespond(clean, language);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: response.reply,
          mode: response.mode || 'demo',
          sources: response.sources || [],
        },
      ]);
    } catch {
      const fallback = localChatRespond(clean, language);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: fallback.reply,
          mode: 'demo',
          sources: fallback.sources || [],
        },
      ]);
    } finally {
      setTyping(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    const reset = [{ id: 'welcome', role: 'assistant', text: WELCOME_MESSAGE[language] || WELCOME_MESSAGE.en, mode: aiMode, sources: [] }];
    setMessages(reset);
    try {
      localStorage.removeItem('ss_chat_history');
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <ModeBanner />

      <div className="card flex h-[calc(100vh-13.5rem)] min-h-[540px] flex-col overflow-hidden">
        {/* Chat Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EDE9] bg-white px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
              <Bot className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-base font-bold text-ink">{t.assistant.title}</h1>
                <ModeBanner compact />
              </div>
              <p className="text-xs text-ink-subtle">{t.assistant.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-[#D4E0DA] bg-canvas p-0.5">
              {[
                { code: 'en', label: 'EN' },
                { code: 'hi', label: 'हिंदी' },
                { code: 'mr', label: 'मराठी' },
              ].map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLanguage(l.code)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                    language === l.code ? 'bg-primary text-white' : 'text-ink-muted hover:text-primary'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={clearChat}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4E0DA] px-3 py-1.5 text-xs font-medium text-ink-muted hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.assistant.clearChat}</span>
            </button>
          </div>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 space-y-4 overflow-y-auto bg-canvas/70 px-4 py-5 sm:px-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                  msg.role === 'user' ? 'bg-accent text-ink' : 'bg-secondary text-primary-dark'
                }`}
              >
                {msg.role === 'user' ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              </span>

              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm sm:max-w-[75%] ${
                  msg.role === 'user'
                    ? 'bg-primary text-white'
                    : 'border border-[#DCE6E1] bg-white text-ink'
                }`}
              >
                <div className="whitespace-pre-line">{msg.text.replace(/\*\*/g, '')}</div>

                {msg.sources?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#E8EFEA] pt-2.5">
                    {msg.sources.map((src) =>
                      isSafeHttpUrl(src.url) ? (
                        <a
                          key={src.url + src.name}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-secondary-soft px-2.5 py-1 text-[11px] font-semibold text-primary-dark hover:bg-secondary"
                        >
                          {src.name.length > 34 ? `${src.name.slice(0, 32)}…` : src.name}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : null
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {typing && (
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-secondary text-primary-dark">
                <Bot className="h-4 w-4" />
              </span>
              <div className="rounded-2xl border border-[#DCE6E1] bg-white px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:0ms]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:150ms]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:300ms]" />
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggested Questions */}
        <div className="border-t border-[#E5EDE9] bg-white px-4 pt-3 sm:px-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide text-ink-subtle">
              {t.assistant.suggestedTitle}:
            </span>
            {t.assistant.suggestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="shrink-0 rounded-full border border-[#D4E0DA] bg-canvas px-3 py-1 text-xs font-medium text-ink-muted transition-colors hover:border-primary hover:bg-secondary/50 hover:text-primary-dark"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Input Box */}
        <div className="bg-white px-4 pb-4 pt-2 sm:px-6">
          <div className="flex items-end gap-2">
            <textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t.assistant.placeholder}
              className="input-field max-h-28 resize-none"
            />
            <button
              type="button"
              onClick={() => sendMessage()}
              disabled={!input.trim() || typing}
              className="btn-primary h-[42px] shrink-0 px-4"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">{t.assistant.send}</span>
            </button>
          </div>
          <p className="mt-1.5 text-[10px] text-ink-subtle">{t.common.disclaimerShort}</p>
        </div>
      </div>
    </div>
  );
}
