import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Globe,
  ShieldCheck,
  Sparkles,
  FileCheck2,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Sprout,
  HeartHandshake,
  Briefcase,
  Stethoscope,
  Home,
  Wallet,
  Lock,
} from 'lucide-react';
import Logo from '../components/Logo';
import HeroIllustration from '../assets/HeroIllustration';
import { useLanguage } from '../contexts/LanguageContext';
import { SCHEME_CATEGORIES } from '../utils/schemesData';
import { CATEGORY_META } from '../utils/helpers';
import { useAppData } from '../contexts/AppDataContext';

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

export default function LandingPage() {
  const { t, language, setLanguage, languages } = useLanguage();
  const { schemes } = useAppData();

  const whyIcons = [Globe, Sparkles, CheckCircle2, FileCheck2, ExternalLink];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E2EBE6] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6 lg:px-8">
          <Logo />

          <nav className="hidden items-center gap-6 text-sm font-medium text-ink-muted md:flex">
            <a href="#how-it-works" className="hover:text-primary transition-colors">
              {t.landing.howTitle}
            </a>
            <a href="#categories" className="hover:text-primary transition-colors">
              {t.landing.categoriesTitle}
            </a>
            <a href="#why-schemesaathi" className="hover:text-primary transition-colors">
              {t.landing.whyTitle}
            </a>
            <Link to="/app/dashboard" className="hover:text-primary transition-colors">
              {t.nav.dashboard}
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center">
              <Globe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-primary" />
              <select
                aria-label="Select language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="rounded-xl border border-[#D4E0DA] bg-white py-1.5 pl-8 pr-2.5 text-xs font-semibold text-ink focus:border-primary focus:outline-none"
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.native}
                  </option>
                ))}
              </select>
            </div>
            <Link to="/app/dashboard" className="btn-primary hidden px-4 py-2 text-xs sm:inline-flex">
              {t.nav.dashboard}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="border-b border-[#E5EDE9] bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 md:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-secondary px-3.5 py-1.5 text-xs font-semibold text-primary-dark">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.landing.badge}
            </span>

            <h1 className="mt-5 font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl lg:text-[2.9rem]">
              {t.landing.heroTitle}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
              {t.landing.heroSub}
            </p>

            <p className="mt-2 text-sm font-semibold text-primary">
              “{t.tagline}”
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/app/find-schemes" className="btn-primary px-6 py-3 text-sm shadow-sm">
                <Sparkles className="h-4 w-4" />
                {t.landing.ctaPrimary}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/app/explore" className="btn-secondary px-6 py-3 text-sm">
                <Compass className="h-4 w-4" />
                {t.landing.ctaSecondary}
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                {t.landing.trust1} ({schemes.length})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-primary" />
                {t.landing.trust2}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-primary" />
                {t.landing.trust3}
              </span>
            </div>
          </div>

          <HeroIllustration />
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 md:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">{t.landing.howTitle}</h2>
          <p className="mt-2 text-sm text-ink-muted sm:text-base">{t.landing.howSub}</p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {t.landing.steps.map((step, idx) => (
            <div key={step.title} className="card relative flex flex-col p-5">
              <span className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-secondary font-display text-sm font-bold text-primary-dark">
                0{idx + 1}
              </span>
              <h3 className="font-display text-sm font-semibold text-ink">{step.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Scheme Categories */}
      <section id="categories" className="border-y border-[#E5EDE9] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
              {t.landing.categoriesTitle}
            </h2>
            <p className="mt-2 text-sm text-ink-muted sm:text-base">{t.landing.categoriesSub}</p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SCHEME_CATEGORIES.map((category) => {
              const meta = CATEGORY_META[category];
              const Icon = ICON_MAP[meta.iconName] || ShieldCheck;
              const count = schemes.filter((s) => s.category === category).length;
              return (
                <Link
                  key={category}
                  to={`/app/explore?category=${encodeURIComponent(category)}`}
                  className="card-hover group flex flex-col p-5"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-xl"
                      style={{ backgroundColor: meta.bg, color: meta.color }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-canvas px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted">
                      {count} verified
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-ink group-hover:text-primary transition-colors">
                    {category}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    {meta.description[language] || meta.description.en}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why SchemeSaathi */}
      <section id="why-schemesaathi" className="mx-auto max-w-7xl px-4 py-16 md:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">{t.landing.whyTitle}</h2>
          <p className="mt-2 text-sm text-ink-muted sm:text-base">{t.landing.whySub}</p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {t.landing.whyItems.map((item, idx) => {
            const Icon = whyIcons[idx] || ShieldCheck;
            return (
              <div key={item.title} className="card flex items-start gap-4 p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-semibold text-ink">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">{item.desc}</p>
                </div>
              </div>
            );
          })}
          <div className="card flex flex-col justify-between border-primary/25 bg-primary p-5 text-white">
            <div>
              <h3 className="font-display text-base font-semibold">Ready to discover your schemes?</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-white/85">
                No login required to start. Explore verified Central and Maharashtra schemes right now.
              </p>
            </div>
            <Link
              to="/app/find-schemes"
              className="mt-4 inline-flex w-fit items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-ink transition-colors hover:bg-white"
            >
              {t.landing.ctaPrimary}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#DCE6E1] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="md:col-span-2">
              <Logo />
              <p className="mt-3 max-w-md text-xs leading-relaxed text-ink-muted">
                {t.landing.footerAbout}
              </p>
            </div>

            <div>
              <h4 className="font-display text-sm font-semibold text-ink">Supported Categories</h4>
              <ul className="mt-3 space-y-1.5 text-xs text-ink-muted">
                {SCHEME_CATEGORIES.slice(0, 6).map((cat) => (
                  <li key={cat}>
                    <Link to={`/app/explore?category=${encodeURIComponent(cat)}`} className="hover:text-primary">
                      {cat}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-display text-sm font-semibold text-ink">Platform</h4>
              <ul className="mt-3 space-y-1.5 text-xs text-ink-muted">
                <li><Link to="/app/dashboard" className="hover:text-primary">{t.nav.dashboard}</Link></li>
                <li><Link to="/app/find-schemes" className="hover:text-primary">{t.nav.finder}</Link></li>
                <li><Link to="/app/eligibility" className="hover:text-primary">{t.nav.eligibility}</Link></li>
                <li><Link to="/app/assistant" className="hover:text-primary">{t.nav.assistant}</Link></li>
                <li><Link to="/app/profile" className="hover:text-primary">Privacy Policy & Settings</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-8 rounded-xl border border-[#E5EDE9] bg-canvas px-4 py-3 text-[11px] leading-relaxed text-ink-subtle">
            <strong className="text-ink-muted">Disclaimer:</strong> {t.landing.footerDisclaimer}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-subtle">
            <span>© {new Date().getFullYear()} SchemeSaathi — Generative AI Capstone Project (SDG 1).</span>
            <span>Contact: schemesaathi-capstone@example.org (Academic Demo)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
