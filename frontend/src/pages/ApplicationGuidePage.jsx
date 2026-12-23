import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  BookOpen,
  ExternalLink,
  Calendar,
  Phone,
  AlertTriangle,
  Sparkles,
  Loader2,
  CheckCircle2,
  FileCheck2,
} from 'lucide-react';
import { useAppData } from '../contexts/AppDataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { isSafeHttpUrl, formatDate } from '../utils/helpers';
import { api } from '../services/api';
import { localExplainScheme } from '../utils/localRagEngine';
import ModeBanner from '../components/ModeBanner';

export default function ApplicationGuidePage() {
  const { schemes, backendOnline } = useAppData();
  const { t, language } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialId = searchParams.get('scheme') || schemes[0]?.schemeId || '';
  const [selectedId, setSelectedId] = useState(initialId);
  const [simpleText, setSimpleText] = useState('');
  const [simpleMode, setSimpleMode] = useState('demo');
  const [explaining, setExplaining] = useState(false);

  useEffect(() => {
    const paramId = searchParams.get('scheme');
    if (paramId && schemes.some((s) => s.schemeId === paramId)) {
      setSelectedId(paramId);
    }
  }, [searchParams, schemes]);

  const scheme = schemes.find((s) => s.schemeId === selectedId) || schemes[0];

  const handleExplain = async () => {
    if (!scheme) return;
    setExplaining(true);
    try {
      if (backendOnline) {
        const res = await api.explainScheme({ schemeId: scheme.schemeId, language });
        setSimpleText(res.text);
        setSimpleMode(res.mode || 'demo');
      } else {
        await new Promise((r) => setTimeout(r, 350));
        const res = localExplainScheme(scheme, language);
        setSimpleText(res.text);
        setSimpleMode('demo');
      }
    } catch {
      const res = localExplainScheme(scheme, language);
      setSimpleText(res.text);
      setSimpleMode('demo');
    } finally {
      setExplaining(false);
    }
  };

  return (
    <div className="space-y-6">
      <ModeBanner />

      <div>
        <h1 className="font-display text-2xl font-bold text-ink">{t.guide.title}</h1>
        <p className="mt-1 text-sm text-ink-muted">{t.guide.subtitle}</p>
      </div>

      <div className="card p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-[260px] flex-1">
            <label htmlFor="guide-scheme" className="label-text">Select Scheme</label>
            <select
              id="guide-scheme"
              value={selectedId}
              onChange={(e) => {
                setSelectedId(e.target.value);
                setSimpleText('');
                setSearchParams({ scheme: e.target.value });
              }}
              className="input-field font-medium"
            >
              {schemes.map((s) => (
                <option key={s.schemeId} value={s.schemeId}>
                  {s.name} ({s.governmentLevel})
                </option>
              ))}
            </select>
          </div>

          <button type="button" onClick={handleExplain} disabled={explaining} className="btn-accent px-5 py-2.5 text-xs">
            {explaining ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {explaining ? t.common.explaining : t.common.explainSimple}
          </button>
        </div>

        {simpleText && (
          <div className="mt-5 rounded-2xl border border-primary/25 bg-secondary-soft/70 p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-dark">
                <Sparkles className="h-3.5 w-3.5" />
                AI Simplifier ({language.toUpperCase()})
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-ink-muted">
                {simpleMode === 'live' ? 'Live Gemini AI' : 'Demo Mode'}
              </span>
            </div>
            <div className="whitespace-pre-line text-sm leading-relaxed text-ink">
              {simpleText.replace(/\*\*/g, '')}
            </div>
          </div>
        )}
      </div>

      {scheme && (
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="card p-6 lg:col-span-7">
            <div className="mb-4 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              <h2 className="font-display text-lg font-semibold text-ink">{t.guide.howToApply}</h2>
            </div>

            <ol className="space-y-4">
              {(scheme.applicationSteps || []).map((step, idx) => (
                <li key={step} className="flex items-start gap-3.5 rounded-xl bg-canvas p-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary font-display text-xs font-bold text-white">
                    {idx + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-ink">{step}</p>
                </li>
              ))}
            </ol>

            <div className="mt-6 flex flex-wrap gap-3">
              {isSafeHttpUrl(scheme.officialApplicationUrl) && (
                <a
                  href={scheme.officialApplicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary text-xs"
                >
                  Open {t.common.officialPortal}
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
              <Link to={`/app/documents?scheme=${encodeURIComponent(scheme.schemeId)}`} className="btn-secondary text-xs">
                <FileCheck2 className="h-4 w-4" />
                {t.nav.documents}
              </Link>
            </div>
          </section>

          <aside className="space-y-4 lg:col-span-5">
            <div className="card p-5">
              <h3 className="flex items-center gap-1.5 font-display text-sm font-semibold text-ink">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                {t.guide.instructions}
              </h3>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-muted">
                {(scheme.importantInstructions || []).map((inst) => (
                  <li key={inst} className="rounded-lg bg-canvas p-2.5">• {inst}</li>
                ))}
              </ul>
            </div>

            <div className="card p-5">
              <h3 className="flex items-center gap-1.5 font-display text-sm font-semibold text-ink">
                <AlertTriangle className="h-4 w-4 text-accent-dark" />
                {t.guide.limitations}
              </h3>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-muted">
                {(scheme.limitations || []).map((lim) => (
                  <li key={lim}>• {lim}</li>
                ))}
              </ul>
            </div>

            <div className="card space-y-3 p-5 text-xs">
              <div className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="font-semibold text-ink">{t.guide.deadlines}</p>
                  <p className="text-ink-muted">{scheme.deadlines}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="font-semibold text-ink">{t.guide.helpline}</p>
                  <p className="text-ink-muted">{scheme.helpline}</p>
                </div>
              </div>
              <p className="border-t border-[#E5EDE9] pt-2 text-[11px] text-ink-subtle">
                {t.common.lastVerified}: {formatDate(scheme.lastVerifiedDate)}
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
