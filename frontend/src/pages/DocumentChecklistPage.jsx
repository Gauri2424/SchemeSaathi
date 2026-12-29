import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, Circle, ExternalLink, MapPin, ShieldCheck, BookOpen } from 'lucide-react';
import { useAppData } from '../contexts/AppDataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { isSafeHttpUrl } from '../utils/helpers';

export default function DocumentChecklistPage() {
  const { schemes, getSchemeChecklistStatus, toggleDocumentStatus } = useAppData();
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialId = searchParams.get('scheme') || schemes[0]?.schemeId || '';
  const [selectedId, setSelectedId] = useState(initialId);

  useEffect(() => {
    const paramId = searchParams.get('scheme');
    if (paramId && schemes.some((s) => s.schemeId === paramId)) {
      setSelectedId(paramId);
    }
  }, [searchParams, schemes]);

  const scheme = schemes.find((s) => s.schemeId === selectedId) || schemes[0];
  const { ready, total, map } = scheme ? getSchemeChecklistStatus(scheme) : { ready: 0, total: 0, map: {} };
  const pct = total > 0 ? Math.round((ready / total) * 100) : 0;

  return (
    <div className="mx-auto max-w-3xl space-y-7">
      <div className="text-center">
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">{t.documents.title}</h1>
        <p className="mt-2 text-base text-ink-muted">
          Tap each document once you have it ready.
        </p>
      </div>

      {/* Selector & Progress */}
      <div className="card space-y-5 p-6 sm:p-8">
        <div>
          <label htmlFor="doc-scheme" className="label-text">{t.documents.selectScheme}</label>
          <select
            id="doc-scheme"
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setSearchParams({ scheme: e.target.value });
            }}
            className="input-field font-medium"
          >
            {schemes.map((s) => (
              <option key={s.schemeId} value={s.schemeId}>
                {s.name} ({s.governmentLevel})
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-sm font-semibold">
            <span className="text-ink">
              {ready} {t.documents.outOf} {total} {t.documents.documentsReady}
            </span>
            <span className="text-primary">{pct}%</span>
          </div>
          <div className="h-3.5 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${pct}%` }}
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
        </div>
      </div>

      {/* Spacious Interactive Checklist Rows */}
      {scheme && (
        <div className="space-y-3">
          {(scheme.requiredDocuments || []).map((doc) => {
            const available = map[doc.id] === 'available';
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => toggleDocumentStatus(scheme.schemeId, doc.id)}
                className={`card flex w-full items-start gap-4 p-5 text-left transition-all sm:p-6 ${
                  available
                    ? 'border-emerald-200 bg-emerald-50/50'
                    : 'hover:border-primary/35'
                }`}
              >
                <span className="mt-0.5 shrink-0">
                  {available ? (
                    <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                  ) : (
                    <Circle className="h-6 w-6 text-ink-subtle" />
                  )}
                </span>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`text-[15px] font-semibold ${available ? 'text-emerald-950 line-through decoration-emerald-500/60' : 'text-ink'}`}>
                      {doc.name}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${available ? 'bg-emerald-100 text-emerald-800' : 'bg-canvas text-ink-subtle'}`}>
                      {available ? t.documents.ready : doc.mandatory ? t.documents.mandatory : t.documents.optional}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-ink-muted">{doc.description}</p>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-subtle">
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    {doc.whereToObtain}
                  </p>
                </div>
              </button>
            );
          })}

          <div className="flex items-center gap-2 pt-2 text-xs text-ink-subtle">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <span>No Aadhaar, PAN, or bank numbers are ever collected or stored here.</span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
            <Link to={`/app/guide?scheme=${encodeURIComponent(scheme.schemeId)}`} className="btn-secondary">
              <BookOpen className="h-4 w-4" />
              Next: How to Apply
            </Link>
            {isSafeHttpUrl(scheme.officialApplicationUrl) && (
              <a href={scheme.officialApplicationUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
                {t.common.officialPortal}
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
