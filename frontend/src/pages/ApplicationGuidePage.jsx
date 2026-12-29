import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  ExternalLink,
  Calendar,
  Phone,
  Sparkles,
  Loader2,
  FileCheck2,
} from 'lucide-react';
import { useAppData } from '../contexts/AppDataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { isSafeHttpUrl } from '../utils/helpers';
import { api } from '../services/api';
import { localExplainScheme } from '../utils/localRagEngine';

export default function ApplicationGuidePage() {
  const { schemes, backendOnline } = useAppData();
  const { t, language } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialId = searchParams.get('scheme') || schemes[0]?.schemeId || '';
  const [selectedId, setSelectedId] = useState(initialId);
  const [simpleText, setSimpleText] = useState('');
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
      } else {
        await new Promise((r) => setTimeout(r, 350));
        const res = localExplainScheme(scheme, language);
        setSimpleText(res.text);
      }
    } catch {
      const res = localExplainScheme(scheme, language);
      setSimpleText(res.text);
    } finally {
      setExplaining(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-7">
      <div className="text-center">
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">{t.guide.title}</h1>
        <p className="mt-2 text-base text-ink-muted">{t.guide.subtitle}</p>
      </div>

      <div className="card space-y-5 p-6 sm:p-8">
        <div>
          <label htmlFor="guide-scheme" className="label-text">Choose a scheme</label>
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

        <button type="button" onClick={handleExplain} disabled={explaining} className="btn-accent w-full sm:w-auto">
          {explaining ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {explaining ? t.common.explaining : t.common.explainSimple}
        </button>

        {simpleText && (
          <div className="rounded-2xl bg-secondary-soft p-5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold text-primary-dark">Simple Summary ({language.toUpperCase()})</span>
            </div>
            <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink">
              {simpleText.replace(/\*\*/g, '')}
            </p>
          </div>
        )}
      </div>

      {scheme && (
        <div className="card space-y-7 p-6 sm:p-8">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">{t.guide.howToApply}</h2>
            <ol className="mt-5 space-y-3.5">
              {(scheme.applicationSteps || []).map((step, idx) => (
                <li key={step} className="flex items-start gap-4 rounded-2xl bg-canvas p-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary font-display text-sm font-bold text-white">
                    {idx + 1}
                  </span>
                  <p className="pt-0.5 text-[15px] leading-relaxed text-ink">{step}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-2xl bg-secondary-soft p-4 text-sm">
              <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="font-semibold text-ink">{t.guide.deadlines}</p>
                <p className="mt-1 text-ink-muted">{scheme.deadlines}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl bg-secondary-soft p-4 text-sm">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="font-semibold text-ink">{t.guide.helpline}</p>
                <p className="mt-1 text-ink-muted">{scheme.helpline}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            {isSafeHttpUrl(scheme.officialApplicationUrl) && (
              <a href={scheme.officialApplicationUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
                Open {t.common.officialPortal}
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
            <Link to={`/app/documents?scheme=${encodeURIComponent(scheme.schemeId)}`} className="btn-secondary">
              <FileCheck2 className="h-4 w-4" />
              {t.nav.documents}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
