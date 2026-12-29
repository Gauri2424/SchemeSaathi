import React from 'react';
import { FlaskConical, Sparkles } from 'lucide-react';
import { useAppData } from '../contexts/AppDataContext';
import { useLanguage } from '../contexts/LanguageContext';

export default function ModeBanner({ compact = false }) {
  const { aiMode } = useAppData();
  const { t } = useLanguage();

  const isLive = aiMode === 'live';

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
          isLive
            ? 'bg-secondary text-primary-dark'
            : 'bg-accent-soft text-amber-900'
        }`}
      >
        {isLive ? <Sparkles className="h-3.5 w-3.5" /> : <FlaskConical className="h-3.5 w-3.5" />}
        {isLive ? 'Live AI' : 'Demo Mode'}
      </span>
    );
  }

  if (isLive) return null;

  return (
    <div className="flex items-center gap-2.5 rounded-2xl bg-accent-soft/75 px-4 py-2.5 text-sm text-amber-950">
      <FlaskConical className="h-4 w-4 shrink-0 text-amber-700" />
      <p>
        <span className="font-semibold">Demo Mode:</span>{' '}
        <span className="text-amber-900/90">
          {t.common.demoModeBadge} — using verified local schemes.
        </span>
      </p>
    </div>
  );
}
