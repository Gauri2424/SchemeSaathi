import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  FileCheck2,
  CheckSquare,
  Sparkles,
  Phone,
  Calendar,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useAppData } from '../contexts/AppDataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { CATEGORY_META, formatDate, isSafeHttpUrl } from '../utils/helpers';
import { api } from '../services/api';
import { localExplainScheme } from '../utils/localRagEngine';

export default function SchemeDetailPage() {
  const { schemeId } = useParams();
  const { schemes, isSaved, toggleSaveScheme, markViewed, backendOnline, getSchemeChecklistStatus } = useAppData();
  const { t, language, getSchemeDescription, getSchemeLocalTitle } = useLanguage();

  const scheme = schemes.find((s) => s.schemeId === schemeId);

  const [simpleText, setSimpleText] = useState('');
  const [simpleMode, setSimpleMode] = useState('demo');
  const [explaining, setExplaining] = useState(false);

  useEffect(() => {
    if (scheme) markViewed(scheme.schemeId);
    setSimpleText('');
  }, [scheme?.schemeId]);

  if (!scheme) {
    return (
      <div className="card p-10 text-center">
        <h1 className="font-display text-xl font-bold text-ink">Scheme not found</h1>
        <p className="mt-2 text-sm text-ink-muted">The requested scheme ID was not found in the verified directory.</p>
        <Link to="/app/explore" className="btn-primary mt-5">
          <ArrowLeft className="h-4 w-4" />
          {t.nav.explorer}
        </Link>
      </div>
    );
  }

  const saved = isSaved(scheme.schemeId);
  const meta = CATEGORY_META[scheme.category] || { color: '#087F70', bg: '#DDF3EB' };
  const checklistStatus = getSchemeChecklistStatus(scheme);

  const handleSimplify = async () => {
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
      <Link to="/app/explore" className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" />
        {t.common.back} to {t.nav.explorer}
      </Link>

      {/* Header Card */}
      <div className="card p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-lg px-2.5 py-1 text-xs font-semibold"
                style={{ backgroundColor: meta.bg, color: meta.color }}
              >
                {scheme.category}
              </span>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                {scheme.governmentLevel === 'Maharashtra' ? t.common.maharashtra : t.common.central}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-secondary-soft px-2.5 py-1 text-[11px] font-medium text-primary-dark">
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.common.lastVerified}: {formatDate(scheme.lastVerifiedDate)}
              </span>
            </div>

            <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">{scheme.name}</h1>
            <p className="text-sm font-medium text-primary">{getSchemeLocalTitle(scheme)}</p>
            <p className="flex items-center gap-1.5 text-xs text-ink-muted">
              <Building2 className="h-4 w-4 shrink-0" />
              {scheme.department}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => toggleSaveScheme(scheme.schemeId)}
              className={saved ? 'btn-primary' : 'btn-secondary'}
            >
              {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
              {saved ? t.common.saved : t.common.saveScheme}
            </button>
            {isSafeHttpUrl(scheme.officialApplicationUrl) && (
              <a
                href={scheme.officialApplicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-accent"
              >
                {t.common.officialPortal}
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-secondary bg-secondary-soft px-4 py-3 text-sm font-semibold text-primary-dark">
          Key Benefit: {scheme.shortBenefit}
        </div>

        <p className="mt-4 text-sm leading-relaxed text-ink-muted">{getSchemeDescription(scheme)}</p>

        {/* Action Strip */}
        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link to={`/app/eligibility?scheme=${encodeURIComponent(scheme.schemeId)}`} className="btn-primary text-xs">
            <CheckSquare className="h-4 w-4" />
            {t.common.checkEligibility}
          </Link>
          <Link to={`/app/documents?scheme=${encodeURIComponent(scheme.schemeId)}`} className="btn-secondary text-xs">
            <FileCheck2 className="h-4 w-4" />
            {t.nav.documents} ({checklistStatus.ready}/{checklistStatus.total})
          </Link>
          <button type="button" onClick={handleSimplify} disabled={explaining} className="btn-secondary text-xs">
            {explaining ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-accent-dark" />}
            {explaining ? t.common.explaining : t.common.explainSimple}
          </button>
        </div>

        {/* Simple Language Output */}
        {simpleText && (
          <div className="mt-4 rounded-2xl border border-primary/25 bg-canvas p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-primary-dark">
                <Sparkles className="h-3.5 w-3.5" />
                Simple Explanation ({language.toUpperCase()})
              </span>
              <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                {simpleMode === 'live' ? 'Live Gemini AI' : 'Demo Mode'}
              </span>
            </div>
            <div className="whitespace-pre-line text-sm leading-relaxed text-ink">
              {simpleText.replace(/\*\*/g, '')}
            </div>
          </div>
        )}
      </div>

      {/* Main Details Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Eligibility Criteria */}
        <section className="card p-6">
          <h2 className="font-display text-lg font-semibold text-ink">Eligibility Criteria</h2>
          <ul className="mt-4 space-y-2.5">
            {(scheme.eligibilityRules?.criteriaList || []).map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-ink-muted">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {(scheme.targetBeneficiaries || []).map((tb) => (
              <span key={tb} className="rounded-full bg-canvas px-3 py-1 text-xs font-medium text-ink">
                {tb}
              </span>
            ))}
          </div>
        </section>

        {/* Required Documents */}
        <section className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">{t.common.requiredDocs}</h2>
            <Link to={`/app/documents?scheme=${encodeURIComponent(scheme.schemeId)}`} className="text-xs font-semibold text-primary hover:underline">
              Open Checklist →
            </Link>
          </div>
          <ul className="mt-4 space-y-2.5">
            {(scheme.requiredDocuments || []).map((doc) => (
              <li key={doc.id} className="rounded-xl bg-canvas p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-ink">{doc.name}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${doc.mandatory ? 'bg-secondary text-primary-dark' : 'bg-slate-200 text-slate-700'}`}>
                    {doc.mandatory ? t.documents.mandatory : t.documents.optional}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-muted">{doc.description}</p>
                <p className="mt-1 text-[11px] text-ink-subtle"><strong>Source:</strong> {doc.whereToObtain}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Application Steps & Limitations */}
      <div className="grid gap-6 lg:grid-cols-5">
        <section className="card p-6 lg:col-span-3">
          <h2 className="font-display text-lg font-semibold text-ink">{t.guide.howToApply}</h2>
          <ol className="mt-4 space-y-3">
            {(scheme.applicationSteps || []).map((step, idx) => (
              <li key={step} className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                  {idx + 1}
                </span>
                <p className="text-sm leading-relaxed text-ink-muted">{step}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="space-y-4 lg:col-span-2">
          <div className="card p-5">
            <h3 className="flex items-center gap-1.5 font-display text-sm font-semibold text-ink">
              <AlertTriangle className="h-4 w-4 text-accent-dark" />
              {t.guide.limitations}
            </h3>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-ink-muted">
              {(scheme.limitations || []).map((l) => (
                <li key={l}>• {l}</li>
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
            {isSafeHttpUrl(scheme.officialSourceUrl) && (
              <a
                href={scheme.officialSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
              >
                {t.common.officialSource}: {scheme.officialSourceUrl}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
