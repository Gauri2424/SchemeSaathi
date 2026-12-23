import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Database,
  Sparkles,
  Bookmark,
  CheckCircle2,
  Compass,
  CheckSquare,
  MessageSquareText,
  ArrowRight,
  Clock,
  Lightbulb,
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
import ModeBanner from '../components/ModeBanner';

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
  const { schemes, stats, recommendedSchemes, recentlyViewed, aiMode } = useAppData();
  const { t, language } = useLanguage();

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

  const kpis = [
    { label: t.dashboard.stats.available, value: stats.availableSchemes, icon: Database, color: '#087F70', bg: '#DDF3EB' },
    { label: t.dashboard.stats.recommended, value: stats.recommendedSchemes, icon: Sparkles, color: '#C06C0C', bg: '#FEF3E2' },
    { label: t.dashboard.stats.saved, value: stats.savedSchemes, icon: Bookmark, color: '#2B6CB0', bg: '#EBF4FE' },
    { label: t.dashboard.stats.checks, value: stats.completedChecks, icon: CheckCircle2, color: '#2F855A', bg: '#E6F6EC' },
  ];

  const quickActions = [
    { label: t.nav.finder, desc: 'Describe your situation in plain words', to: '/app/find-schemes', icon: Sparkles, tone: 'bg-primary text-white' },
    { label: t.nav.eligibility, desc: 'Check preliminary scheme rules', to: '/app/eligibility', icon: CheckSquare, tone: 'bg-secondary text-primary-dark' },
    { label: t.nav.explorer, desc: 'Filter Central & Maharashtra schemes', to: '/app/explore', icon: Compass, tone: 'bg-accent-soft text-amber-900' },
    { label: t.nav.assistant, desc: 'Ask Saathi AI in EN / HI / MR', to: '/app/assistant', icon: MessageSquareText, tone: 'bg-slate-100 text-ink' },
  ];

  const tips = [
    'Keep your bank account Aadhaar-seeded (NPCI mapped) for smooth Direct Benefit Transfer (DBT) credits.',
    'Always verify scheme deadlines and final eligibility directly on official .gov.in or .mahait.org portals.',
    'Never share OTPs, Aadhaar numbers, or bank passwords with unauthorized agents or websites.',
  ];

  return (
    <div className="space-y-6">
      <ModeBanner />

      {/* Welcome Banner */}
      <div className="card flex flex-col justify-between gap-4 border-primary/20 bg-white p-6 md:flex-row md:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-[11px] font-semibold text-primary-dark">
            {aiMode === 'live' ? t.common.liveAiBadge : t.common.demoModeBadge}
          </span>
          <h1 className="mt-2.5 font-display text-2xl font-bold text-ink">
            {t.dashboard.welcome}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {t.tagline}
          </p>
        </div>
        <Link to="/app/find-schemes" className="btn-primary shrink-0 px-5 py-3">
          <Sparkles className="h-4 w-4" />
          {t.nav.finder}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* 4 Overview KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="card flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-medium text-ink-subtle">{kpi.label}</p>
                <p className="mt-1 font-display text-3xl font-bold text-ink">{kpi.value}</p>
              </div>
              <span
                className="flex h-12 w-12 items-center justify-center rounded-2xl"
                style={{ backgroundColor: kpi.bg, color: kpi.color }}
              >
                <Icon className="h-6 w-6" />
              </span>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <section>
        <h2 className="mb-3 font-display text-lg font-semibold text-ink">
          {t.dashboard.quickActions}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <Link key={act.to} to={act.to} className="card-hover flex items-start gap-3.5 p-4">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${act.tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-semibold text-ink">{act.label}</h3>
                  <p className="mt-0.5 text-xs text-ink-muted">{act.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recommended Schemes */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-ink">{t.dashboard.recommended}</h2>
          <Link to="/app/find-schemes" className="text-xs font-semibold text-primary hover:underline">
            Personalize with AI →
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {recommendedSchemes.slice(0, 4).map(({ scheme, reason, status }) => (
            <SchemeCard key={scheme.schemeId} scheme={scheme} reason={reason} status={status} compact />
          ))}
        </div>
      </section>

      {/* Chart + Categories */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="card p-5 lg:col-span-3">
          <h2 className="font-display text-base font-semibold text-ink">
            {t.dashboard.categoryChart}
          </h2>
          <p className="mt-0.5 text-xs text-ink-subtle">
            Live distribution of verified Central & Maharashtra schemes in SchemeSaathi.
          </p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 8 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#526258' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#526258' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value, _name, props) => [`${value} schemes`, props.payload.fullName]}
                  contentStyle={{ borderRadius: '12px', borderColor: '#DCE6E1', fontSize: '12px' }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell key={entry.fullName} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5 lg:col-span-2">
          <h2 className="font-display text-base font-semibold text-ink">
            {t.dashboard.popularCategories}
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {SCHEME_CATEGORIES.map((cat) => {
              const meta = CATEGORY_META[cat];
              const Icon = ICON_MAP[meta.iconName] || ShieldCheck;
              const count = schemes.filter((s) => s.category === cat).length;
              return (
                <Link
                  key={cat}
                  to={`/app/explore?category=${encodeURIComponent(cat)}`}
                  className="flex items-center gap-2.5 rounded-xl border border-[#E5EDE9] bg-canvas p-2.5 text-xs transition-colors hover:border-primary/40 hover:bg-secondary/35"
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                    style={{ backgroundColor: meta.bg, color: meta.color }}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{cat}</p>
                    <p className="text-[10px] text-ink-subtle">{count} schemes</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recently Viewed + Helpful Info */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <div className="mb-3 flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            <h2 className="font-display text-base font-semibold text-ink">
              {t.dashboard.recentlyViewed}
            </h2>
          </div>
          {recentSchemeObjects.length === 0 ? (
            <p className="rounded-xl bg-canvas p-4 text-xs text-ink-muted">
              {t.dashboard.noRecent}
            </p>
          ) : (
            <ul className="space-y-2.5">
              {recentSchemeObjects.map(({ scheme, viewedAt }) => (
                <li key={scheme.schemeId}>
                  <Link
                    to={`/app/schemes/${scheme.schemeId}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E5EDE9] px-3.5 py-2.5 transition-colors hover:border-primary/40 hover:bg-secondary/30"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{scheme.name}</p>
                      <p className="text-xs text-ink-subtle">{scheme.category} • {scheme.governmentLevel}</p>
                    </div>
                    <span className="shrink-0 text-[11px] text-ink-subtle">{formatDate(viewedAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-5">
          <div className="mb-3 flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-accent-dark" />
            <h2 className="font-display text-base font-semibold text-ink">
              {t.dashboard.helpfulTips}
            </h2>
          </div>
          <ul className="space-y-2.5">
            {tips.map((tip, idx) => (
              <li key={tip} className="flex items-start gap-3 rounded-xl bg-canvas p-3 text-xs leading-relaxed text-ink-muted">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-secondary text-[10px] font-bold text-primary-dark">
                  {idx + 1}
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] text-ink-subtle">
            {language === 'mr'
              ? 'टीप: डॅशबोर्ड आकडेवारी थेट तुमच्या स्थानिक किंवा MongoDB डेटाशी जोडलेली आहे.'
              : language === 'hi'
                ? 'नोट: डैशबोर्ड आँकड़े सीधे आपके वर्तमान एप्लिकेशन डेटा से जुड़े हैं।'
                : 'Note: Dashboard counts update live from your active application data (local Demo Mode or MongoDB).'}
          </p>
        </div>
      </div>
    </div>
  );
}
