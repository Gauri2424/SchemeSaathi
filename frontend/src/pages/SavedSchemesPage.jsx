import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Trash2, Compass, Building2, ArrowRight, ExternalLink } from 'lucide-react';
import { useAppData } from '../contexts/AppDataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { CATEGORY_META, formatDate, isSafeHttpUrl } from '../utils/helpers';

export default function SavedSchemesPage() {
  const { schemes, savedItems, toggleSaveScheme } = useAppData();
  const { t } = useLanguage();

  const savedEntries = savedItems
    .map((item) => ({
      ...item,
      scheme: schemes.find((s) => s.schemeId === item.schemeId),
    }))
    .filter((entry) => entry.scheme);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">{t.saved.title}</h1>
          <p className="mt-1 text-sm text-ink-muted">{t.saved.subtitle}</p>
        </div>
        <span className="rounded-xl bg-secondary px-3.5 py-1.5 text-xs font-semibold text-primary-dark">
          {savedEntries.length} saved
        </span>
      </div>

      {savedEntries.length === 0 ? (
        <div className="card flex flex-col items-center justify-center p-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Bookmark className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-display text-lg font-semibold text-ink">{t.saved.emptyTitle}</h2>
          <p className="mt-1.5 max-w-md text-sm text-ink-muted">{t.saved.emptyDesc}</p>
          <Link to="/app/explore" className="btn-primary mt-5">
            <Compass className="h-4 w-4" />
            {t.nav.explorer}
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {savedEntries.map(({ scheme, savedAt }) => {
            const meta = CATEGORY_META[scheme.category] || { color: '#087F70', bg: '#DDF3EB' };
            return (
              <div key={scheme.schemeId} className="card-hover flex flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                      style={{ backgroundColor: meta.bg, color: meta.color }}
                    >
                      {scheme.category}
                    </span>
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                      {scheme.governmentLevel}
                    </span>
                  </div>
                  <span className="text-[11px] text-ink-subtle">Saved {formatDate(savedAt)}</span>
                </div>

                <h3 className="mt-3 font-display text-base font-semibold text-ink">{scheme.name}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-subtle">
                  <Building2 className="h-3.5 w-3.5 shrink-0" />
                  <span className="line-clamp-1">{scheme.department}</span>
                </p>
                <p className="mt-2 text-xs font-medium text-primary-dark">{scheme.shortBenefit}</p>

                <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                  <Link to={`/app/schemes/${scheme.schemeId}`} className="btn-primary flex-1 text-xs">
                    {t.common.viewDetails}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  {isSafeHttpUrl(scheme.officialApplicationUrl) && (
                    <a
                      href={scheme.officialApplicationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary px-3 py-2 text-xs"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleSaveScheme(scheme.schemeId)}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {t.common.remove}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
