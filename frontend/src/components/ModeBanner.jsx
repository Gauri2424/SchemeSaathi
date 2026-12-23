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
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
          isLive
            ? 'border border-primary/25 bg-secondary text-primary-dark'
            : 'border border-amber-200 bg-accent-soft text-amber-900'
        }`}
      >
        {isLive ? <Sparkles className="h-3 w-3" /> : <FlaskConical className="h-3 w-3" />}
        {isLive ? t.common.liveAiBadge : t.common.demoModeBadge}
      </span>
    );
  }

  if (isLive) return null;

  return (
    <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-accent-soft/80 px-4 py-3 text-xs text-amber-950">
      <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
      <p className="leading-relaxed">
        <span className="font-semibold">Demo Mode:</span> {t.common.demoModeBanner}
      </p>
    </div>
  );
}
