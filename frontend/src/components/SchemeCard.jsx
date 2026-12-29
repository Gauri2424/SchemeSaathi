import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookmarkCheck, ArrowRight } from 'lucide-react';
import { useAppData } from '../contexts/AppDataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { CATEGORY_META } from '../utils/helpers';
import StatusBadge from './StatusBadge';

export default function SchemeCard({ scheme, status, reason, compact = false }) {
  const { isSaved, toggleSaveScheme } = useAppData();
  const { t, getSchemeDescription } = useLanguage();
  const saved = isSaved(scheme.schemeId);
  const meta = CATEGORY_META[scheme.category] || { color: '#087F70', bg: '#DDF3EB' };

  return (
    <article className="card-hover flex h-full flex-col p-6 sm:p-7">
      {/* Top Row: Simple Category + Save */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded-full px-3 py-1 text-xs font-semibold"
            style={{ backgroundColor: meta.bg, color: meta.color }}
          >
            {scheme.category}
          </span>
          <span className="text-xs font-medium text-ink-subtle">
            {scheme.governmentLevel === 'Maharashtra' ? t.common.maharashtra : t.common.central}
          </span>
        </div>

        <button
          type="button"
          onClick={() => toggleSaveScheme(scheme.schemeId)}
          aria-label={saved ? 'Remove from saved schemes' : 'Save scheme'}
          title={saved ? t.common.saved : t.common.saveScheme}
          className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
            saved
              ? 'bg-secondary text-primary'
              : 'text-ink-subtle hover:bg-canvas hover:text-primary'
          }`}
        >
          {saved ? <BookmarkCheck className="h-[18px] w-[18px]" /> : <Bookmark className="h-[18px] w-[18px]" />}
        </button>
      </div>

      {/* Title */}
      <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-ink sm:text-[19px]">
        <Link to={`/app/schemes/${scheme.schemeId}`} className="transition-colors hover:text-primary">
          {scheme.name}
        </Link>
      </h3>

      {/* Main Benefit Highlight */}
      <div className="mt-4 rounded-2xl bg-secondary-soft px-4 py-3 text-sm font-medium text-primary-dark">
        {scheme.shortBenefit}
      </div>

      {/* Status Badge (only when evaluated) */}
      {status && (
        <div className="mt-4">
          <StatusBadge status={status} />
        </div>
      )}

      {/* Friendly Short Description */}
      <p className={`mt-4 text-[15px] leading-relaxed text-ink-muted ${compact ? 'line-clamp-2' : 'line-clamp-2'}`}>
        {getSchemeDescription(scheme)}
      </p>

      {/* Optional Match Reason */}
      {reason && (
        <p className="mt-3 text-sm leading-relaxed text-primary-dark/90">
          <span className="font-semibold">Why it fits: </span>
          {reason}
        </p>
      )}

      {/* Calm Action Row (max 2 buttons) */}
      <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
        <Link to={`/app/schemes/${scheme.schemeId}`} className="btn-primary flex-1 py-2.5">
          {t.common.viewDetails}
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          to={`/app/eligibility?scheme=${encodeURIComponent(scheme.schemeId)}`}
          className="btn-secondary flex-1 py-2.5"
        >
          {t.common.checkEligibility}
        </Link>
      </div>
    </article>
  );
}
