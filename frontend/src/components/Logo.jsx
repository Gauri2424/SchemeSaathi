import React from 'react';

export default function Logo({ compact = false, onLight = true }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3l7 3v5c0 5-3.2 8.7-7 10-3.8-1.3-7-5-7-10V6l7-3z" />
          <path d="M9 12l2 2 4-4" stroke="#F4A340" strokeWidth="2.3" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className={`font-display text-base font-bold tracking-tight ${onLight ? 'text-ink' : 'text-white'}`}>
            Scheme<span className="text-primary">Saathi</span>
          </div>
          <div className={`text-[10px] font-medium tracking-wide ${onLight ? 'text-ink-subtle' : 'text-white/75'}`}>
            Govt. Benefits Guide
          </div>
        </div>
      )}
    </div>
  );
}
