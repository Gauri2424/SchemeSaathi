import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  CheckSquare,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ExternalLink,
  Loader2,
  FileCheck2,
  RotateCcw,
} from 'lucide-react';
import { useAppData } from '../contexts/AppDataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { api } from '../services/api';
import { localCheckEligibility } from '../utils/localRagEngine';
import { isSafeHttpUrl } from '../utils/helpers';
import StatusBadge from '../components/StatusBadge';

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!scheme) return;
    setChecking(true);
    try {
      const assessment = backendOnline
        ? await api.checkEligibility({ schemeId: scheme.schemeId, answers })
        : await new Promise((r) => setTimeout(() => r(localCheckEligibility(scheme, answers)), 300));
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
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="text-center">
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">{t.eligibility.title}</h1>
        <p className="mt-2 text-base text-ink-muted">{t.eligibility.subtitle}</p>
      </div>

      {/* Step 1: Pick a scheme */}
      <div className="card p-6 sm:p-8">
        <label htmlFor="elig-scheme" className="label-text">
          Which scheme do you want to check?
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

        {/* Step 2: Friendly Questions */}
        {scheme && (
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            {(scheme.eligibilityQuestions || []).map((q, idx) => (
              <div key={q.id} className="rounded-2xl bg-canvas p-5">
                <p className="text-[15px] font-medium leading-snug text-ink">
                  <span className="mr-2 font-bold text-primary">{idx + 1}.</span>
                  {q.label}
                </p>

                {q.type === 'boolean' ? (
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {[
                      { val: true, label: 'Yes' },
                      { val: false, label: 'No' },
                      { val: '', label: 'Not sure' },
                    ].map((opt) => (
                      <button
                        key={String(opt.val)}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.val }))}
                        className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
                          answers[q.id] === opt.val
                            ? 'bg-primary text-white shadow-sm'
                            : 'bg-white text-ink-muted hover:bg-secondary/60 hover:text-primary-dark'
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
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="Type a number (leave blank if unsure)"
                    className="input-field mt-4 max-w-xs"
                  />
                )}
              </div>
            ))}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button type="submit" disabled={checking} className="btn-primary px-7 py-3.5 text-[15px]">
                {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckSquare className="h-4 w-4" />}
                {t.eligibility.runCheck}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setResult(null);
                }}
                className="btn-secondary"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Step 3: Clear Result Card */}
      {result && (
        <div className="card space-y-6 p-7 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-ink-subtle">{t.eligibility.resultTitle}</p>
              <h2 className="mt-1 font-display text-xl font-bold text-ink">{result.schemeName}</h2>
            </div>
            <StatusBadge status={result.status} />
          </div>

          <p className="rounded-2xl bg-canvas p-4 text-[15px] leading-relaxed text-ink-muted">
            {result.explanation}
          </p>

          <div className="space-y-4">
            {result.satisfied?.length > 0 && (
              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" />
                  {t.eligibility.satisfied}
                </h3>
                <ul className="space-y-1.5 text-sm text-emerald-950">
                  {result.satisfied.map((s) => (
                    <li key={s} className="rounded-xl bg-emerald-50 px-4 py-2.5">{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.notSatisfied?.length > 0 && (
              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-rose-800">
                  <XCircle className="h-4 w-4" />
                  {t.eligibility.notSatisfied}
                </h3>
                <ul className="space-y-1.5 text-sm text-rose-950">
                  {result.notSatisfied.map((s) => (
                    <li key={s} className="rounded-xl bg-rose-50 px-4 py-2.5">{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.missing?.length > 0 && (
              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-900">
                  <AlertCircle className="h-4 w-4" />
                  {t.eligibility.missing}
                </h3>
                <ul className="space-y-1.5 text-sm text-amber-950">
                  {result.missing.map((s) => (
                    <li key={s} className="rounded-xl bg-amber-50 px-4 py-2.5">{s}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link to={`/app/documents?scheme=${encodeURIComponent(result.schemeId)}`} className="btn-secondary">
              <FileCheck2 className="h-4 w-4" />
              Prepare Documents
            </Link>
            {isSafeHttpUrl(result.officialReference) && (
              <a href={result.officialReference} target="_blank" rel="noopener noreferrer" className="btn-primary">
                {t.common.officialPortal}
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>

          <p className="text-xs text-ink-subtle">{result.disclaimer}</p>
        </div>
      )}
    </div>
  );
}
