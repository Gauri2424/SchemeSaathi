import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">{t.explorer.title}</h1>
          <p className="mt-1 text-sm text-ink-muted">{t.explorer.subtitle}</p>
        </div>
        <div className="rounded-xl bg-secondary px-3.5 py-1.5 text-xs font-semibold text-primary-dark">
          {t.explorer.showing} {filtered.length} {t.explorer.schemes}
        </div>
      </div>

      {/* Filters Card */}
      <div className="card p-4 space-y-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.explorer.searchPlaceholder}
              className="input-field pl-9"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by government level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="input-field"
            >
              <option value="All">{t.explorer.allLevels}</option>
              <option value="Central">{t.common.central}</option>
              <option value="Maharashtra">{t.common.maharashtra}</option>
            </select>
          </div>

          <div className="flex gap-2 md:col-span-3">
            <select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input-field"
            >
              <option value="All">{t.explorer.allCategories}</option>
              {SCHEME_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={resetFilters}
              title={t.common.reset}
              className="inline-flex h-[42px] shrink-0 items-center justify-center rounded-xl border border-[#CFDCD5] bg-white px-3 text-ink-muted hover:border-primary hover:text-primary"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-ink-subtle">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Quick Filters:
          </span>
          <button
            type="button"
            onClick={() => setCategory('All')}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              category === 'All'
                ? 'bg-primary text-white'
                : 'bg-canvas text-ink-muted hover:bg-secondary/60'
            }`}
          >
            All
          </button>
          {SCHEME_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                category === cat
                  ? 'bg-primary text-white'
                  : 'bg-canvas text-ink-muted hover:bg-secondary/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {loadingSchemes ? (
        <LoadingSpinner label={t.common.loading} />
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-sm font-medium text-ink-muted">{t.explorer.noResults}</p>
          <button type="button" onClick={resetFilters} className="btn-secondary mt-4">
            <RotateCcw className="h-4 w-4" />
            {t.common.reset}
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((scheme) => (
            <SchemeCard key={scheme.schemeId} scheme={scheme} />
          ))}
        </div>
      )}
    </div>
  );
}
