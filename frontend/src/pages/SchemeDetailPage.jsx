import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  CheckCircle2,
  FileCheck2,
  CheckSquare,
  Sparkles,
  Phone,
  Calendar,
  Loader2,
  AlertTriangle,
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

  const [tab, setTab] = useState('overview');
  const [simpleText, setSimpleText] = useState('');
  const [explaining, setExplaining] = useState(false);

  useEffect(() => {
    if (scheme) markViewed(scheme.schemeId);
    setSimpleText('');
    setTab('overview');
  }, [scheme?.schemeId]);

  if (!scheme) {
    return (
      <div className="card p-12 text-center">
        <h1 className="font-display text-xl font-bold text-ink">Scheme not found</h1>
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

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'eligibility', label: 'Eligibility' },
    { id: 'documents', label: `Documents (${scheme.requiredDocuments?.length || 0})` },
    { id: 'apply', label: 'How to Apply' },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link to="/app/explore" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" />
        Back to schemes
      </Link>

      {/* Calm Header Card */}
      <div className="card p-7 sm:p-9">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full px-3 py-1 text-xs font-semibold"
              style={{ backgroundColor: meta.bg, color: meta.color }}
            >
              {scheme.category}
            </span>
            <span className="text-sm font-medium text-ink-subtle">
              {scheme.governmentLevel === 'Maharashtra' ? t.common.maharashtra : t.common.central}
            </span>
          </div>
          <button
            type="button"
            onClick={() => toggleSaveScheme(scheme.schemeId)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6E1] px-4 py-1.5 text-sm font-medium text-ink transition-colors hover:border-primary hover:bg-secondary/40"
          >
            {saved ? <BookmarkCheck className="h-4 w-4 text-primary" /> : <Bookmark className="h-4 w-4" />}
            {saved ? t.common.saved : t.common.saveScheme}
          </button>
        </div>

        <h1 className="mt-4 font-display text-2xl font-bold leading-tight text-ink sm:text-3xl">
          {scheme.name}
        </h1>
        <p className="mt-2 text-base font-medium text-primary">{getSchemeLocalTitle(scheme)}</p>

        <div className="mt-5 rounded-2xl bg-secondary-soft px-5 py-4 text-[15px] font-semibold text-primary-dark">
          {scheme.shortBenefit}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {isSafeHttpUrl(scheme.officialApplicationUrl) && (
            <a
              href={scheme.officialApplicationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              {t.common.officialPortal}
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
          <Link to={`/app/eligibility?scheme=${encodeURIComponent(scheme.schemeId)}`} className="btn-secondary">
            <CheckSquare className="h-4 w-4" />
            {t.common.checkEligibility}
          </Link>
          <button type="button" onClick={handleSimplify} disabled={explaining} className="btn-secondary">
            {explaining ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-accent-dark" />}
            {explaining ? t.common.explaining : 'Explain Simply'}
          </button>
        </div>

        {simpleText && (
          <div className="mt-6 rounded-2xl border border-primary/20 bg-canvas p-5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold text-primary-dark">Simple Summary ({language.toUpperCase()})</span>
            </div>
            <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink">
              {simpleText.replace(/\*\*/g, '')}
            </p>
          </div>
        )}
      </div>

      {/* Clean Tabs (One Topic at a Time!) */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
              tab === item.id
                ? 'bg-primary text-white shadow-sm'
                : 'bg-white text-ink-muted hover:bg-secondary/50 hover:text-primary-dark'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="card p-7 sm:p-9">
        {tab === 'overview' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">About this scheme</h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-ink-muted">
                {getSchemeDescription(scheme)}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-canvas p-4">
                <p className="text-xs font-medium text-ink-subtle">Department</p>
                <p className="mt-1 text-sm font-semibold text-ink">{scheme.department}</p>
              </div>
              <div className="rounded-2xl bg-canvas p-4">
                <p className="text-xs font-medium text-ink-subtle">Last Verified</p>
                <p className="mt-1 text-sm font-semibold text-ink">{formatDate(scheme.lastVerifiedDate)}</p>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-ink">Who it helps</h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {(scheme.targetBeneficiaries || []).map((tb) => (
                  <span key={tb} className="rounded-full bg-secondary-soft px-3.5 py-1.5 text-sm text-primary-dark">
                    {tb}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'eligibility' && (
          <div className="space-y-6">
            <h2 className="font-display text-lg font-semibold text-ink">Who can apply?</h2>
            <ul className="space-y-3">
              {(scheme.eligibilityRules?.criteriaList || []).map((item) => (
                <li key={item} className="flex items-start gap-3 text-[15px] leading-relaxed text-ink-muted">
                  <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            {scheme.limitations?.length > 0 && (
              <div className="rounded-2xl bg-accent-soft/70 p-5">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-amber-950">
                  <AlertTriangle className="h-4 w-4 text-amber-700" />
                  Good to know
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-amber-950/90">
                  {scheme.limitations.map((l) => <li key={l}>• {l}</li>)}
                </ul>
              </div>
            )}
            <Link to={`/app/eligibility?scheme=${encodeURIComponent(scheme.schemeId)}`} className="btn-primary">
              <CheckSquare className="h-4 w-4" />
              Start Eligibility Check
            </Link>
          </div>
        )}

        {tab === 'documents' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-ink">Required Documents</h2>
              <span className="text-sm font-medium text-primary">
                {checklistStatus.ready} of {checklistStatus.total} ready
              </span>
            </div>
            <ul className="space-y-3">
              {(scheme.requiredDocuments || []).map((doc) => (
                <li key={doc.id} className="rounded-2xl bg-canvas p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[15px] font-semibold text-ink">{doc.name}</span>
                    <span className="text-xs font-medium text-ink-subtle">
                      {doc.mandatory ? 'Mandatory' : 'Optional'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-ink-muted">{doc.description}</p>
                  <p className="mt-1.5 text-xs text-ink-subtle">Where to get it: {doc.whereToObtain}</p>
                </li>
              ))}
            </ul>
            <Link to={`/app/documents?scheme=${encodeURIComponent(scheme.schemeId)}`} className="btn-primary">
              <FileCheck2 className="h-4 w-4" />
              Track My Documents
            </Link>
          </div>
        )}

        {tab === 'apply' && (
          <div className="space-y-6">
            <h2 className="font-display text-lg font-semibold text-ink">Step-by-step application</h2>
            <ol className="space-y-3">
              {(scheme.applicationSteps || []).map((step, idx) => (
                <li key={step} className="flex items-start gap-4 rounded-2xl bg-canvas p-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                    {idx + 1}
                  </span>
                  <p className="text-[15px] leading-relaxed text-ink">{step}</p>
                </li>
              ))}
            </ol>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-2xl bg-secondary-soft p-4 text-sm">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="font-semibold text-ink">Deadlines</p>
                  <p className="mt-0.5 text-ink-muted">{scheme.deadlines}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl bg-secondary-soft p-4 text-sm">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="font-semibold text-ink">Helpline</p>
                  <p className="mt-0.5 text-ink-muted">{scheme.helpline}</p>
                </div>
              </div>
            </div>
            {isSafeHttpUrl(scheme.officialApplicationUrl) && (
              <a
                href={scheme.officialApplicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                Open Official Portal
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
