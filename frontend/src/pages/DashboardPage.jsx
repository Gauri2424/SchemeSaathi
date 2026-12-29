import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Database,
  Sparkles,
  Bookmark,
  CheckCircle2,
  ArrowRight,
  Clock,
  BarChart3,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Sprout,
  HeartHandshake,
  Briefcase,
  Stethoscope,
  Home,
  Wallet,
  ShieldCheck,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { useAppData } from '../contexts/AppDataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { CATEGORY_META, formatDate } from '../utils/helpers';
import { SCHEME_CATEGORIES } from '../utils/schemesData';
import SchemeCard from '../components/SchemeCard';

const ICON_MAP = {
  GraduationCap,
  Sprout,
  HeartHandshake,
  Briefcase,
  Stethoscope,
  Home,
  Wallet,
  ShieldCheck,
};

export default function DashboardPage() {
  const { schemes, stats, recommendedSchemes, recentlyViewed } = useAppData();
  const { t, language } = useLanguage();
  const [showInsights, setShowInsights] = useState(false);

  const chartData = useMemo(
    () =>
      SCHEME_CATEGORIES.map((cat) => ({
        name: cat.split(' ')[0],
        fullName: cat,
        count: schemes.filter((s) => s.category === cat).length,
        color: CATEGORY_META[cat]?.color || '#087F70',
      })),
    [schemes]
  );

  const recentSchemeObjects = useMemo(
    () =>
      recentlyViewed
        .map((r) => ({ ...r, scheme: schemes.find((s) => s.schemeId === r.schemeId) }))
        .filter((r) => r.scheme)
        .slice(0, 4),
    [recentlyViewed, schemes]
  );

  const statTiles = [
    { label: t.dashboard.stats.available, value: stats.availableSchemes, icon: Database, to: '/app/explore', color: '#087F70', bg: '#DDF3EB' },
    { label: t.dashboard.stats.recommended, value: stats.recommendedSchemes, icon: Sparkles, to: '/app/find-schemes', color: '#C06C0C', bg: '#FEF3E2' },
    { label: t.dashboard.stats.saved, value: stats.savedSchemes, icon: Bookmark, to: '/app/saved', color: '#2B6CB0', bg: '#EBF4FE' },
    { label: t.dashboard.stats.checks, value: stats.completedChecks, icon: CheckCircle2, to: '/app/eligibility', color: '#2F855A', bg: '#E6F6EC' },
  ];

  const quickStarts = [
    { label: 'I am a Student', to: '/app/explore?category=Education', icon: GraduationCap },
    { label: 'I am a Farmer', to: '/app/explore?category=Agriculture', icon: Sprout },
    { label: "Women's Support", to: '/app/explore?category=Women%20Empowerment', icon: HeartHandshake },
    { label: 'Health Coverage', to: '/app/explore?category=Healthcare', icon: Stethoscope },
    { label: 'Housing Help', to: '/app/explore?category=Housing', icon: Home },
  ];

  return (
    <div className="space-y-10">
      {/* Calm, Guided Hero */}
      <section className="card overflow-hidden border-primary/15 bg-white p-7 sm:p-10">
        <div className="max-w-2xl">
          <h1 className="font-display text-2xl font-bold leading-snug text-ink sm:text-4xl">
            {t.dashboard.welcome}
          </h1>
          <p className="mt-3 text-base text-ink-muted">
            Tell us about your situation in plain words — no need to know any scheme name.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link to="/app/find-schemes" className="btn-primary px-7 py-3.5 text-[15px]">
              <Sparkles className="h-5 w-5" />
              {t.nav.finder}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/app/assistant" className="btn-secondary px-6 py-3.5 text-[15px]">
              Ask Saathi
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <span className="mr-1 text-xs font-medium text-ink-subtle">Quick start:</span>
            {quickStarts.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className="inline-flex items-center gap-2 rounded-full bg-canvas px-4 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-secondary hover:text-primary-dark"
                >
                  <Icon className="h-4 w-4 text-primary" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4 Clean, Clickable Stat Tiles */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statTiles.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} to={stat.to} className="card-hover flex items-center gap-4 p-6">
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
                style={{ backgroundColor: stat.bg, color: stat.color }}
              >
                <Icon className="h-6 w-6" />
              </span>
              <div>
                <p className="font-display text-3xl font-bold text-ink">{stat.value}</p>
                <p className="text-sm text-ink-muted">{stat.label}</p>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Roomy 2-Column Recommended Schemes */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
              {t.dashboard.recommended}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              A few verified schemes to get you started.
            </p>
          </div>
          <Link to="/app/explore" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
            View all {schemes.length} schemes
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {recommendedSchemes.slice(0, 4).map(({ scheme, reason, status }) => (
            <SchemeCard key={scheme.schemeId} scheme={scheme} reason={reason} status={status} />
          ))}
        </div>
      </section>

      {/* Browse by Category (Clean, Spacious Tiles) */}
      <section>
        <h2 className="mb-5 font-display text-xl font-bold text-ink sm:text-2xl">
          {t.dashboard.popularCategories}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SCHEME_CATEGORIES.map((cat) => {
            const meta = CATEGORY_META[cat];
            const Icon = ICON_MAP[meta.iconName] || ShieldCheck;
            const count = schemes.filter((s) => s.category === cat).length;
            return (
              <Link
                key={cat}
                to={`/app/explore?category=${encodeURIComponent(cat)}`}
                className="card-hover flex items-center gap-4 p-5"
              >
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: meta.bg, color: meta.color }}
                >
                  <Icon className="h-6 w-6" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-[15px] font-semibold text-ink">{cat}</p>
                  <p className="text-xs text-ink-subtle">
                    {count} {language === 'mr' ? 'योजना' : language === 'hi' ? 'योजनाएँ' : 'schemes'}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recently Viewed (only shown when user has activity) */}
      {recentSchemeObjects.length > 0 && (
        <section className="card p-6 sm:p-7">
          <div className="mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            <h2 className="font-display text-lg font-semibold text-ink">
              {t.dashboard.recentlyViewed}
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {recentSchemeObjects.map(({ scheme, viewedAt }) => (
              <Link
                key={scheme.schemeId}
                to={`/app/schemes/${scheme.schemeId}`}
                className="flex items-center justify-between gap-3 rounded-2xl bg-canvas px-4 py-3.5 transition-colors hover:bg-secondary/50"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{scheme.name}</p>
                  <p className="text-xs text-ink-subtle">{scheme.category}</p>
                </div>
                <span className="shrink-0 text-xs text-ink-subtle">{formatDate(viewedAt)}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Optional Collapsible Overview Chart (Keeps Dashboard Clean!) */}
      <section className="card overflow-hidden">
        <button
          type="button"
          onClick={() => setShowInsights((prev) => !prev)}
          className="flex w-full items-center justify-between px-6 py-5 text-left transition-colors hover:bg-canvas/60"
        >
          <div className="flex items-center gap-3">
            <BarChart3 className="h-5 w-5 text-primary" />
            <span className="font-display text-base font-semibold text-ink">
              {t.dashboard.categoryChart}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
            {showInsights ? 'Hide chart' : 'Show chart'}
            {showInsights ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </span>
        </button>

        {showInsights && (
          <div className="border-t border-[#EDF2EF] px-6 py-6">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 8 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#526258' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#526258' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(value, _name, props) => [`${value} schemes`, props.payload.fullName]}
                    contentStyle={{ borderRadius: '14px', borderColor: '#E5EDE9', fontSize: '13px' }}
                  />
                  <Bar dataKey="count" radius={[10, 10, 0, 0]}>
                    {chartData.map((entry) => (
                      <Cell key={entry.fullName} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
