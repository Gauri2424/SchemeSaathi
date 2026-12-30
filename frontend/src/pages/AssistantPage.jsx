import React, { useEffect, useRef, useState } from 'react';
import { Send, Trash2, Bot, User, ExternalLink, Sparkles } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAppData } from '../contexts/AppDataContext';
import { api } from '../services/api';
import { localChatRespond } from '../utils/localRagEngine';
import { isSafeHttpUrl, maskSensitiveNumbers } from '../utils/helpers';

const WELCOME_MESSAGE = {
  en: 'Namaste! I am Saathi. Ask me anything about Indian Central or Maharashtra government schemes, scholarships, documents, or how to apply.',
  hi: 'नमस्ते! मैं Saathi हूँ। मुझसे केंद्र और महाराष्ट्र सरकार की योजनाओं, छात्रवृत्ति, दस्तावेज़ों या आवेदन प्रक्रिया के बारे में कुछ भी पूछें।',
  mr: 'नमस्कार! मी Saathi आहे. मला केंद्र व महाराष्ट्र शासनाच्या योजना, शिष्यवृत्ती, कागदपत्रे किंवा अर्जाबद्दल काहीही विचारा.',
};

/**
 * Lightweight safe formatter for **bold** and *italic* emphasis inside chat bubbles
 * without using dangerouslySetInnerHTML.
 */
function renderFormattedText(text = '') {
  const lines = String(text).split('\n');
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return (
      <React.Fragment key={lineIdx}>
        {parts.map((part, i) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={i} className="font-semibold">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
            return (
              <em key={i} className="italic opacity-85">
                {part.slice(1, -1)}
              </em>
            );
          }
          return <React.Fragment key={i}>{part}</React.Fragment>;
        })}
        {lineIdx < lines.length - 1 ? <br /> : null}
      </React.Fragment>
    );
  });
}

export default function AssistantPage() {
  const { t, language } = useLanguage();
  const { backendOnline } = useAppData();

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
    return [
      {
        id: 'welcome',
        role: 'assistant',
        text: WELCOME_MESSAGE[language] || WELCOME_MESSAGE.en,
        sources: [],
      },
    ];
  });
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);

  // Sync welcome bubble language automatically when user switches EN / HI / MR before chatting
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        const nextWelcome = WELCOME_MESSAGE[language] || WELCOME_MESSAGE.en;
        if (prev[0].text === nextWelcome) return prev;
        return [{ ...prev[0], text: nextWelcome }];
      }
      return prev;
    });
  }, [language]);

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
      const response = backendOnline
        ? await api.chat({
            message: clean,
            language,
            history: nextHistory.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          })
        : await new Promise((r) => setTimeout(() => r(localChatRespond(clean, language)), 350));

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: response.reply,
          sources: Array.isArray(response.sources) ? response.sources : [],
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
          sources: Array.isArray(fallback.sources) ? fallback.sources : [],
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
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: WELCOME_MESSAGE[language] || WELCOME_MESSAGE.en,
        sources: [],
      },
    ]);
    try {
      localStorage.removeItem('ss_chat_history');
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="card flex h-[calc(100vh-11.5rem)] min-h-[560px] flex-col overflow-hidden">
        {/* Clean Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#EDF2EF] px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white">
              <Bot className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-lg font-bold text-ink">{t.assistant.title}</h1>
              <p className="text-xs text-ink-subtle">{t.assistant.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={clearChat}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-ink-muted hover:bg-rose-50 hover:text-rose-700"
          >
            <Trash2 className="h-4 w-4" />
            <span className="hidden sm:inline">{t.assistant.clearChat}</span>
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-5 overflow-y-auto bg-canvas/50 px-5 py-6 sm:px-8">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                  msg.role === 'user' ? 'bg-accent text-ink' : 'bg-secondary text-primary-dark'
                }`}
              >
                {msg.role === 'user' ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              </span>

              <div
                className={`max-w-[82%] rounded-3xl px-5 py-3.5 text-[15px] leading-relaxed sm:max-w-[75%] ${
                  msg.role === 'user'
                    ? 'bg-primary text-white'
                    : 'bg-white text-ink shadow-[0_1px_6px_rgba(38,51,43,0.06)]'
                }`}
              >
                <div>{renderFormattedText(msg.text)}</div>

                {msg.sources?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-[#EFF4F1] pt-3">
                    {msg.sources.map((src) =>
                      isSafeHttpUrl(src.url) ? (
                        <a
                          key={src.url + src.name}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-secondary-soft px-3 py-1 text-xs font-medium text-primary-dark hover:bg-secondary"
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
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-primary-dark">
                <Bot className="h-4 w-4" />
              </span>
              <div className="rounded-3xl bg-white px-5 py-4 shadow-sm">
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

        {/* Starter Question Pills */}
        {messages.length <= 2 && (
          <div className="flex flex-wrap gap-2 border-t border-[#EDF2EF] bg-white px-5 pt-4 sm:px-8">
            {t.assistant.suggestions.slice(0, 4).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="rounded-full bg-secondary-soft px-4 py-2 text-xs font-medium text-primary-dark transition-colors hover:bg-secondary"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Composer */}
        <div className="bg-white p-4 sm:px-8 sm:py-5">
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t.assistant.placeholder}
              className="input-field rounded-full py-3.5 pl-5"
            />
            <button
              type="button"
              onClick={() => sendMessage()}
              disabled={!input.trim() || typing}
              aria-label={t.assistant.send}
              className="btn-primary h-12 w-12 shrink-0 rounded-full p-0"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
