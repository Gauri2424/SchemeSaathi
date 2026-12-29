import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Compass } from 'lucide-react';
import { useAppData } from '../contexts/AppDataContext';
import { useLanguage } from '../contexts/LanguageContext';
import SchemeCard from '../components/SchemeCard';

export default function SavedSchemesPage() {
  const { schemes, savedItems } = useAppData();
  const { t } = useLanguage();

  const savedSchemes = savedItems
    .map((item) => schemes.find((s) => s.schemeId === item.schemeId))
    .filter(Boolean);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">{t.saved.title}</h1>
        <p className="mt-1.5 text-base text-ink-muted">{t.saved.subtitle}</p>
      </div>

      {savedSchemes.length === 0 ? (
        <div className="card flex flex-col items-center justify-center p-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Bookmark className="h-7 w-7" />
          </span>
          <h2 className="mt-5 font-display text-xl font-semibold text-ink">{t.saved.emptyTitle}</h2>
          <p className="mt-2 max-w-md text-sm text-ink-muted">{t.saved.emptyDesc}</p>
          <Link to="/app/explore" className="btn-primary mt-6">
            <Compass className="h-4 w-4" />
            {t.nav.explorer}
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {savedSchemes.map((scheme) => (
            <SchemeCard key={scheme.schemeId} scheme={scheme} />
          ))}
        </div>
      )}
    </div>
  );
}
