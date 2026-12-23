import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  CheckSquare,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ExternalLink,
  ShieldAlert,
  Loader2,
  FileCheck2,
} from 'lucide-react';
import { useAppData } from '../contexts/AppDataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { api } from '../services/api';
import { localCheckEligibility } from '../utils/localRagEngine';
import { isSafeHttpUrl } from '../utils/helpers';
import StatusBadge from '../components/StatusBadge';
import ModeBanner from '../components/ModeBanner';

export default function EligibilityCheckerPage() {
  const { schemes, backendOnline, recordEligibilityCheck } = useAppData();
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialId = searchParams.get('scheme') || schemes[0]?.schemeId || '';
  const [selectedId, setSelectedId] = useState(initialId);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [checking, setChecking] = useState(false);

  const scheme = schemes.find((s) => s.schemeId === selectedId) || schemes[0];

  useEffect(() => {
    const paramId = searchParams.get('scheme');
    if (paramId && schemes.some((s) => s.schemeId === paramId)) {
      setSelectedId(paramId);
    }
  }, [searchParams, schemes]);

  const handleSelectScheme = (id) => {
    setSelectedId(id);
    setAnswers({});
    setResult(null);
    setSearchParams({ scheme: id });
  };

  const handleAnswer = (qId, val) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!scheme) return;
    setChecking(true);
    try {
      let assessment;
      if (backendOnline) {
        assessment = await api.checkEligibility({ schemeId: scheme.schemeId, answers });
      } else {
        await new Promise((r) => setTimeout(r, 300));
        assessment = localCheckEligibility(scheme, answers);
      }
      setResult(assessment);
      recordEligibilityCheck(assessment);
    } catch {
      const assessment = localCheckEligibility(scheme, answers);
      setResult(assessment);
      recordEligibilityCheck(assessment);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="space-y-6">
      <ModeBanner />

      <div>
        <h1 className="font-display text-2xl font-bold text-ink">{t.eligibility.title}</h1>
        <p className="mt-1 text-sm text-ink-muted">{t.eligibility.subtitle}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Form */}
        <div className="card p-6 lg:col-span-7">
          <div className="mb-5">
            <label htmlFor="elig-scheme" className="label-text">
              {t.eligibility.selectScheme}
            </label>
            <select
              id="elig-scheme"
              value={selectedId}
              onChange={(e) => handleSelectScheme(e.target.value)}
              className="input-field font-medium"
            >
              {schemes.map((s) => (
                <option key={s.schemeId} value={s.schemeId}>
                  {s.name} ({s.governmentLevel})
                </option>
              ))}
            </select>
          </div>

          {scheme && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {(scheme.eligibilityQuestions || []).map((q, idx) => (
                <div key={q.id} className="rounded-xl border border-[#E2EBE6] bg-canvas/70 p-4">
                  <p className="text-sm font-medium text-ink">
                    <span className="mr-1.5 font-bold text-primary">{idx + 1}.</span>
                    {q.label}
                    {q.required ? <span className="ml-1 text-xs text-rose-600">*</span> : null}
                  </p>

                  {q.type === 'boolean' ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {[
                        { val: true, label: 'Yes' },
                        { val: false, label: 'No' },
                        { val: '', label: 'Not sure / Skip' },
                      ].map((opt) => (
                        <button
                          key={String(opt.val)}
                          type="button"
                          onClick={() => handleAnswer(q.id, opt.val)}
                          className={`rounded-lg border px-4 py-1.5 text-xs font-semibold transition-colors ${
                            answers[q.id] === opt.val
                              ? 'border-primary bg-primary text-white'
                              : 'border-[#CFDCD5] bg-white text-ink-muted hover:border-primary'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <input
                      type="number"
                      min="0"
                      value={answers[q.id] ?? ''}
                      onChange={(e) => handleAnswer(q.id, e.target.value)}
                      placeholder="Enter numeric value (leave blank if unsure)"
                      className="input-field mt-3 max-w-xs"
                    />
                  )}
                </div>
              ))}

              <button type="submit" disabled={checking} className="btn-primary w-full py-3 sm:w-auto">
                {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckSquare className="h-4 w-4" />}
                {t.eligibility.runCheck}
              </button>
            </form>
          )}
        </div>

        {/* Result Panel */}
        <div className="lg:col-span-5">
          {!result ? (
            <div className="card flex h-full flex-col items-center justify-center p-8 text-center">
              <CheckSquare className="h-10 w-10 text-primary/40" />
              <h2 className="mt-3 font-display text-base font-semibold text-ink">
                Ready for Assessment
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                Answer the questions on the left and click “{t.eligibility.runCheck}” to compare your responses against verified guidelines.
              </p>
            </div>
          ) : (
            <div className="card space-y-5 p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                  {t.eligibility.resultTitle}
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-ink">{result.schemeName}</h2>
                <div className="mt-3">
                  <StatusBadge status={result.status} />
                </div>
              </div>

              <div className="rounded-xl bg-canvas p-3.5 text-xs leading-relaxed text-ink-muted">
                <strong className="text-ink">{t.eligibility.explanation}: </strong>
                {result.explanation}
              </div>

              {result.satisfied?.length > 0 && (
                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-800">
                    <CheckCircle2 className="h-4 w-4" />
                    {t.eligibility.satisfied} ({result.satisfied.length})
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-ink-muted">
                    {result.satisfied.map((s) => (
                      <li key={s} className="rounded-lg bg-emerald-50 px-3 py-1.5 text-emerald-900">• {s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.notSatisfied?.length > 0 && (
                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-rose-800">
                    <XCircle className="h-4 w-4" />
                    {t.eligibility.notSatisfied} ({result.notSatisfied.length})
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-ink-muted">
                    {result.notSatisfied.map((s) => (
                      <li key={s} className="rounded-lg bg-rose-50 px-3 py-1.5 text-rose-900">• {s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.missing?.length > 0 && (
                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-900">
                    <AlertCircle className="h-4 w-4" />
                    {t.eligibility.missing} ({result.missing.length})
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-ink-muted">
                    {result.missing.map((s) => (
                      <li key={s} className="rounded-lg bg-amber-50 px-3 py-1.5 text-amber-950">• {s}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-2">
                <Link to={`/app/documents?scheme=${encodeURIComponent(result.schemeId)}`} className="btn-secondary flex-1 text-xs">
                  <FileCheck2 className="h-4 w-4" />
                  {t.nav.documents}
                </Link>
                {isSafeHttpUrl(result.officialReference) && (
                  <a
                    href={result.officialReference}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary flex-1 text-xs"
                  >
                    {t.common.officialPortal}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-accent-soft/70 p-3 text-[11px] leading-relaxed text-amber-950">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <span>{result.disclaimer}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
