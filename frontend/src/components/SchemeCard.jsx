import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookmarkCheck, Building2, ArrowRight, ExternalLink } from 'lucide-react';
import { useAppData } from '../contexts/AppDataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { CATEGORY_META, isSafeHttpUrl } from '../utils/helpers';
import StatusBadge from './StatusBadge';

export default function SchemeCard({ scheme, status, reason, compact = false }) {
  const { isSaved, toggleSaveScheme } = useAppData();
  const { t, getSchemeDescription } = useLanguage();
  const saved = isSaved(scheme.schemeId);
  const meta = CATEGORY_META[scheme.category] || { color: '#087F70', bg: '#DDF3EB' };

  return (
    <article className="card-hover flex h-full flex-col p-5">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="rounded-lg px-2.5 py-1 text-[11px] font-semibold"
            style={{ backgroundColor: meta.bg, color: meta.color }}
          >
            {scheme.category}
          </span>
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700">
            {scheme.governmentLevel === 'Maharashtra' ? t.common.maharashtra : t.common.central}
          </span>
        </div>
        <button
          type="button"
          onClick={() => toggleSaveScheme(scheme.schemeId)}
          aria-label={saved ? 'Remove from saved schemes' : 'Save scheme'}
          className={`rounded-lg p-1.5 transition-colors ${
            saved
              ? 'bg-secondary text-primary'
              : 'text-ink-subtle hover:bg-slate-100 hover:text-primary'
          }`}
        >
          {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
        </button>
      </div>

      <h3 className="font-display text-base font-semibold leading-snug text-ink">
        <Link to={`/app/schemes/${scheme.schemeId}`} className="hover:text-primary transition-colors">
          {scheme.name}
        </Link>
      </h3>

      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-ink-subtle">
        <Building2 className="h-3.5 w-3.5 shrink-0" />
        <span className="line-clamp-1">{scheme.department}</span>
      </p>

      {status && (
        <div className="mt-3">
          <StatusBadge status={status} />
        </div>
      )}

      <p className={`mt-3 text-sm leading-relaxed text-ink-muted ${compact ? 'line-clamp-2' : 'line-clamp-3'}`}>
        {getSchemeDescription(scheme)}
      </p>

      {reason && (
        <div className="mt-3 rounded-xl border border-secondary bg-secondary-soft px-3 py-2 text-xs text-ink-muted">
          <span className="font-semibold text-primary-dark">{t.finder.whyMatches}: </span>
          {reason}
        </div>
      )}

      <div className="mt-3 rounded-lg bg-canvas px-3 py-2 text-xs font-medium text-ink">
        {scheme.shortBenefit}
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
        <Link to={`/app/schemes/${scheme.schemeId}`} className="btn-primary flex-1 px-3 py-2 text-xs">
          {t.common.viewDetails}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          to={`/app/eligibility?scheme=${encodeURIComponent(scheme.schemeId)}`}
          className="btn-secondary px-3 py-2 text-xs"
        >
          {t.common.checkEligibility}
        </Link>
        {isSafeHttpUrl(scheme.officialApplicationUrl) && (
          <a
            href={scheme.officialApplicationUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={t.common.officialPortal}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#CFDCD5] text-ink-muted transition-colors hover:border-primary hover:bg-secondary/40 hover:text-primary"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </article>
  );
}
