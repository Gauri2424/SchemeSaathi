import React from 'react';
import { CheckCircle2, AlertCircle, XCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export default function StatusBadge({ status }) {
  const { t } = useLanguage();

  if (status === 'Likely Eligible') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
        <CheckCircle2 className="h-4 w-4" />
        {t.common.likelyEligible}
      </span>
    );
  }

  if (status === 'Likely Not Eligible') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800">
        <XCircle className="h-4 w-4" />
        {t.common.likelyNotEligible}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
      <AlertCircle className="h-4 w-4" />
      {t.common.moreInfoRequired}
    </span>
  );
}
