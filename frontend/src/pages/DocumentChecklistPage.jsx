import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, Circle, FileCheck2, ShieldCheck, ExternalLink, MapPin } from 'lucide-react';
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
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">{t.documents.title}</h1>
        <p className="mt-1 text-sm text-ink-muted">{t.documents.subtitle}</p>
      </div>

      {/* Privacy Notice */}
      <div className="flex items-start gap-2.5 rounded-xl border border-primary/20 bg-secondary-soft px-4 py-3 text-xs text-primary-dark">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          <strong>Privacy First:</strong> Only track checklist status here. Do not upload, enter, or store Aadhaar numbers, PAN numbers, or bank account details.
        </span>
      </div>

      {/* Selector + Progress */}
      <div className="card p-6">
        <div className="grid gap-5 md:grid-cols-2 md:items-end">
          <div>
            <label htmlFor="doc-scheme" className="label-text">
              {t.documents.selectScheme}
            </label>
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
            <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
              <span className="text-ink">
                {ready} {t.documents.outOf} {total} {t.documents.documentsReady}
              </span>
              <span className="text-primary">{pct}%</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-secondary">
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
      </div>

      {/* Checklist Items */}
      {scheme && (
        <div className="space-y-3">
          {(scheme.requiredDocuments || []).map((doc) => {
            const available = map[doc.id] === 'available';
            return (
              <div
                key={doc.id}
                className={`card flex flex-col justify-between gap-4 p-5 transition-colors sm:flex-row sm:items-center ${
                  available ? 'border-emerald-200 bg-emerald-50/40' : ''
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => toggleDocumentStatus(scheme.schemeId, doc.id)}
                    aria-label={`Mark ${doc.name} as ${available ? 'pending' : 'available'}`}
                    className="mt-0.5 shrink-0 text-primary transition-transform hover:scale-105"
                  >
                    {available ? (
                      <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                    ) : (
                      <Circle className="h-6 w-6 text-ink-subtle" />
                    )}
                  </button>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className={`text-sm font-semibold ${available ? 'text-emerald-950 line-through decoration-emerald-500/60' : 'text-ink'}`}>
                        {doc.name}
                      </h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          doc.mandatory
                            ? 'bg-secondary text-primary-dark'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {doc.mandatory ? t.documents.mandatory : t.documents.optional}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">{doc.description}</p>
                    <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-ink-subtle">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      <span>
                        {t.documents.whereToObtain}: <span className="text-ink">{doc.whereToObtain}</span>
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleDocumentStatus(scheme.schemeId, doc.id)}
                  className={`shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                    available
                      ? 'border border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-100'
                      : 'bg-primary text-white hover:bg-primary-dark'
                  }`}
                >
                  {available ? t.documents.ready : `Mark ${t.documents.ready}`}
                </button>
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Link to={`/app/guide?scheme=${encodeURIComponent(scheme.schemeId)}`} className="btn-secondary text-xs">
              <FileCheck2 className="h-4 w-4" />
              View {t.guide.title}
            </Link>
            {isSafeHttpUrl(scheme.officialApplicationUrl) && (
              <a
                href={scheme.officialApplicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-xs"
              >
                {t.common.officialPortal}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
