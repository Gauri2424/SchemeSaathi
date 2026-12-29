import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, RotateCcw } from 'lucide-react';
import { useAppData } from '../contexts/AppDataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useDebounce } from '../hooks/useDebounce';
import { SCHEME_CATEGORIES } from '../utils/schemesData';
import SchemeCard from '../components/SchemeCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function SchemeExplorerPage() {
  const { schemes, loadingSchemes } = useAppData();
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [level, setLevel] = useState(searchParams.get('level') || 'All');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');

  const debouncedQuery = useDebounce(query, 200);

  useEffect(() => {
    const q = searchParams.get('q');
    const c = searchParams.get('category');
    const l = searchParams.get('level');
    if (q !== null) setQuery(q);
    if (c !== null) setCategory(c);
    if (l !== null) setLevel(l);
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return schemes.filter((s) => {
      if (level !== 'All' && s.governmentLevel !== level) return false;
      if (category !== 'All' && s.category !== category) return false;
      if (!q) return true;
      const haystack = [
        s.name,
        s.category,
        s.department,
        s.description,
        s.shortBenefit,
        ...(s.targetBeneficiaries || []),
        ...(s.tags || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [schemes, debouncedQuery, level, category]);

  const resetFilters = () => {
    setQuery('');
    setLevel('All');
    setCategory('All');
    setSearchParams({});
  };

  const hasFilters = query || level !== 'All' || category !== 'All';

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">{t.explorer.title}</h1>
          <p className="mt-1.5 text-base text-ink-muted">{t.explorer.subtitle}</p>
        </div>
        <span className="text-sm font-medium text-ink-subtle">
          {t.explorer.showing} <strong className="text-ink">{filtered.length}</strong> {t.explorer.schemes}
        </span>
      </div>

      {/* Simple, Clean Search & Filter Bar */}
      <div className="card space-y-5 p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-subtle" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.explorer.searchPlaceholder}
              className="input-field pl-12"
            />
          </div>

          <div className="inline-flex rounded-2xl bg-canvas p-1.5">
            {[
              { value: 'All', label: 'All' },
              { value: 'Central', label: t.common.central },
              { value: 'Maharashtra', label: t.common.maharashtra },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setLevel(item.value)}
                className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                  level === item.value
                    ? 'bg-white text-primary shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory('All')}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              category === 'All'
                ? 'bg-primary text-white'
                : 'bg-canvas text-ink-muted hover:bg-secondary/60'
            }`}
          >
            All Categories
          </button>
          {SCHEME_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                category === cat
                  ? 'bg-primary text-white'
                  : 'bg-canvas text-ink-muted hover:bg-secondary/60'
              }`}
            >
              {cat}
            </button>
          ))}
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-primary hover:bg-secondary/50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.common.reset}
            </button>
          )}
        </div>
      </div>

      {/* Roomy 2-Column Grid */}
      {loadingSchemes ? (
        <LoadingSpinner label={t.common.loading} />
      ) : filtered.length === 0 ? (
        <div className="card p-14 text-center">
          <p className="text-base font-medium text-ink-muted">{t.explorer.noResults}</p>
          <button type="button" onClick={resetFilters} className="btn-secondary mt-5">
            <RotateCcw className="h-4 w-4" />
            {t.common.reset}
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((scheme) => (
            <SchemeCard key={scheme.schemeId} scheme={scheme} />
          ))}
        </div>
      )}
    </div>
  );
}
