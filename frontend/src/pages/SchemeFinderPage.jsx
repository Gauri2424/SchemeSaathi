import React, { useState } from 'react';
import {
  Sparkles,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Loader2,
  Info,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAppData } from '../contexts/AppDataContext';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { localFindSchemes } from '../utils/localRagEngine';
import { INDIAN_STATES, MAHARASHTRA_DISTRICTS } from '../utils/schemesData';
import { maskSensitiveNumbers } from '../utils/helpers';
import SchemeCard from '../components/SchemeCard';
import ModeBanner from '../components/ModeBanner';

const SAMPLE_PROMPTS = {
  en: 'I am a 21-year-old student from Maharashtra. My family income is ₹1,50,000 annually. I am pursuing engineering and looking for financial assistance for my education.',
  hi: 'मैं महाराष्ट्र का 21 वर्षीय छात्र हूँ। मेरे परिवार की वार्षिक आय ₹1,50,000 है। मैं इंजीनियरिंग कर रहा हूँ और पढ़ाई के लिए आर्थिक सहायता चाहता हूँ।',
  mr: 'मी महाराष्ट्रातील 21 वर्षांचा विद्यार्थी आहे. माझ्या कुटुंबाचे वार्षिक उत्पन्न ₹1,50,000 आहे. मी अभियांत्रिकी शिकत असून शिक्षणासाठी आर्थिक मदतीची गरज आहे.',
};

export default function SchemeFinderPage() {
  const { t, language, setLanguage } = useLanguage();
  const { backendOnline, finderResults, setFinderResults } = useAppData();
  const { profile } = useAuth();

  const [query, setQuery] = useState('');
  const [showOptional, setShowOptional] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [structured, setStructured] = useState({
    age: '',
    state: profile?.state || 'Maharashtra',
    district: profile?.district || '',
    gender: '',
    occupation: '',
    annualIncome: '',
    educationLevel: '',
    socialCategory: '',
    residence: '',
    disabilityStatus: '',
  });

  const handleChange = (key, value) => {
    setStructured((prev) => ({ ...prev, [key]: value }));
  };

  const handleFind = async (e) => {
    e.preventDefault();
    setError('');
    const sanitizedQuery = maskSensitiveNumbers(query.trim());

    if (!sanitizedQuery && !structured.occupation && !structured.annualIncome && !structured.age) {
      setError('Please describe your situation or fill at least one optional profile field.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        query: sanitizedQuery,
        language,
        profile: {
          ...structured,
          age: structured.age ? Number(structured.age) : undefined,
          annualIncome: structured.annualIncome ? Number(structured.annualIncome) : undefined,
        },
      };

      if (backendOnline) {
        const res = await api.findSchemes(payload);
        setFinderResults(res);
      } else {
        await new Promise((r) => setTimeout(r, 450));
        const res = localFindSchemes(payload);
        setFinderResults(res);
      }
    } catch {
      const fallback = localFindSchemes({
        query: sanitizedQuery,
        language,
        profile: {
          ...structured,
          age: structured.age ? Number(structured.age) : undefined,
          annualIncome: structured.annualIncome ? Number(structured.annualIncome) : undefined,
        },
      });
      setFinderResults(fallback);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <ModeBanner />

      <div className="card p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-[11px] font-semibold text-primary-dark">
              <Sparkles className="h-3.5 w-3.5" />
              AI Scheme Finder • RAG Discovery
            </span>
            <h1 className="mt-3 font-display text-2xl font-bold text-ink sm:text-3xl">
              {t.finder.title}
            </h1>
            <p className="mt-2 text-sm text-ink-muted">{t.finder.subtitle}</p>
          </div>

          <div className="inline-flex rounded-xl border border-[#D4E0DA] bg-canvas p-1">
            {[
              { code: 'en', label: 'English' },
              { code: 'hi', label: 'हिंदी' },
              { code: 'mr', label: 'मराठी' },
            ].map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => setLanguage(lang.code)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  language === lang.code
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-ink-muted hover:text-primary'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleFind} className="mt-6 space-y-5">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="finder-query" className="label-text mb-0">
                Describe your situation
              </label>
              <button
                type="button"
                onClick={() => setQuery(SAMPLE_PROMPTS[language] || SAMPLE_PROMPTS.en)}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Use sample prompt
              </button>
            </div>
            <textarea
              id="finder-query"
              rows={4}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.finder.placeholder}
              className="input-field resize-y text-sm leading-relaxed"
            />
          </div>

          {/* Optional structured profile fields */}
          <div className="rounded-2xl border border-[#E0EAE5] bg-canvas/70">
            <button
              type="button"
              onClick={() => setShowOptional((prev) => !prev)}
              className="flex w-full items-center justify-between px-4 py-3 text-left"
            >
              <div>
                <span className="text-sm font-semibold text-ink">{t.finder.optionalTitle}</span>
                <p className="text-xs text-ink-subtle">{t.finder.optionalNote}</p>
              </div>
              {showOptional ? (
                <ChevronUp className="h-4 w-4 text-ink-muted" />
              ) : (
                <ChevronDown className="h-4 w-4 text-ink-muted" />
              )}
            </button>

            {showOptional && (
              <div className="grid gap-4 border-t border-[#E0EAE5] p-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="label-text" htmlFor="opt-age">Age</label>
                  <input
                    id="opt-age"
                    type="number"
                    min="0"
                    max="120"
                    value={structured.age}
                    onChange={(e) => handleChange('age', e.target.value)}
                    placeholder="e.g., 21"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text" htmlFor="opt-state">State</label>
                  <select
                    id="opt-state"
                    value={structured.state}
                    onChange={(e) => handleChange('state', e.target.value)}
                    className="input-field"
                  >
                    <option value="">Prefer not to say</option>
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-text" htmlFor="opt-district">District</label>
                  {structured.state === 'Maharashtra' ? (
                    <select
                      id="opt-district"
                      value={structured.district}
                      onChange={(e) => handleChange('district', e.target.value)}
                      className="input-field"
                    >
                      <option value="">Select district (optional)</option>
                      {MAHARASHTRA_DISTRICTS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id="opt-district"
                      type="text"
                      value={structured.district}
                      onChange={(e) => handleChange('district', e.target.value)}
                      placeholder="District (optional)"
                      className="input-field"
                    />
                  )}
                </div>
                <div>
                  <label className="label-text" htmlFor="opt-gender">Gender (optional)</label>
                  <select
                    id="opt-gender"
                    value={structured.gender}
                    onChange={(e) => handleChange('gender', e.target.value)}
                    className="input-field"
                  >
                    <option value="">Prefer not to say</option>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="label-text" htmlFor="opt-occupation">Occupation</label>
                  <select
                    id="opt-occupation"
                    value={structured.occupation}
                    onChange={(e) => handleChange('occupation', e.target.value)}
                    className="input-field"
                  >
                    <option value="">Select occupation</option>
                    <option value="Student">Student</option>
                    <option value="Farmer">Farmer</option>
                    <option value="Self-Employed">Self-Employed / Business</option>
                    <option value="Street Vendor">Street Vendor</option>
                    <option value="Artisan">Artisan / Craftsperson</option>
                    <option value="Unemployed">Unemployed</option>
                    <option value="Salaried">Salaried</option>
                    <option value="Homemaker">Homemaker</option>
                  </select>
                </div>
                <div>
                  <label className="label-text" htmlFor="opt-income">Annual Family Income (₹)</label>
                  <input
                    id="opt-income"
                    type="number"
                    min="0"
                    value={structured.annualIncome}
                    onChange={(e) => handleChange('annualIncome', e.target.value)}
                    placeholder="e.g., 150000"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text" htmlFor="opt-edu">Education Level</label>
                  <select
                    id="opt-edu"
                    value={structured.educationLevel}
                    onChange={(e) => handleChange('educationLevel', e.target.value)}
                    className="input-field"
                  >
                    <option value="">Optional</option>
                    <option value="Below 10th">Below 10th</option>
                    <option value="10th Pass">10th Pass</option>
                    <option value="12th Pass">12th Pass</option>
                    <option value="Diploma">Diploma</option>
                    <option value="Undergraduate">Undergraduate</option>
                    <option value="Postgraduate">Postgraduate</option>
                  </select>
                </div>
                <div>
                  <label className="label-text" htmlFor="opt-res">Residence Area</label>
                  <select
                    id="opt-res"
                    value={structured.residence}
                    onChange={(e) => handleChange('residence', e.target.value)}
                    className="input-field"
                  >
                    <option value="">Optional</option>
                    <option value="Rural">Rural</option>
                    <option value="Urban">Urban</option>
                  </select>
                </div>
                <div>
                  <label className="label-text" htmlFor="opt-social">Social Category (optional)</label>
                  <select
                    id="opt-social"
                    value={structured.socialCategory}
                    onChange={(e) => handleChange('socialCategory', e.target.value)}
                    className="input-field"
                  >
                    <option value="">Prefer not to say</option>
                    <option value="General">General / Open</option>
                    <option value="EWS">EWS</option>
                    <option value="OBC">OBC</option>
                    <option value="SC">SC</option>
                    <option value="ST">ST</option>
                    <option value="NT/VJNT">NT / VJNT</option>
                  </select>
                </div>
                <div>
                  <label className="label-text" htmlFor="opt-dis">Disability Status (optional)</label>
                  <select
                    id="opt-dis"
                    value={structured.disabilityStatus}
                    onChange={(e) => handleChange('disabilityStatus', e.target.value)}
                    className="input-field"
                  >
                    <option value="">Prefer not to say</option>
                    <option value="No">No</option>
                    <option value="Yes">Yes (PwD / Divyang)</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 text-xs text-ink-subtle">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <span>Accidental 12-digit ID numbers are masked automatically before processing.</span>
            </div>
            <button type="submit" disabled={loading} className="btn-primary px-6 py-3">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t.finder.analyzing}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {t.finder.submitBtn}
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Results Section */}
      {!finderResults && !loading && (
        <div className="card flex flex-col items-center justify-center p-10 text-center">
          <Info className="h-8 w-8 text-primary/70" />
          <p className="mt-3 max-w-md text-sm text-ink-muted">{t.finder.emptyHint}</p>
        </div>
      )}

      {finderResults && (
        <section className="space-y-5">
          <div className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-ink">{t.finder.resultsTitle}</h2>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  finderResults.mode === 'live'
                    ? 'bg-secondary text-primary-dark'
                    : 'bg-accent-soft text-amber-900'
                }`}
              >
                {finderResults.mode === 'live' ? t.common.liveAiBadge : t.common.demoModeBadge}
              </span>
            </div>
            <p className="mt-2 text-sm text-ink-muted">{finderResults.summary}</p>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl bg-secondary-soft p-3.5">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-primary-dark">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {t.finder.extractedTitle}
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {Object.entries(finderResults.extractedProfile || {})
                    .filter(([, v]) => v !== '' && v !== undefined && v !== null)
                    .map(([k, v]) => (
                      <span key={k} className="rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-ink shadow-sm">
                        <span className="text-ink-subtle">{k}:</span> {String(v)}
                      </span>
                    ))}
                  {Object.entries(finderResults.extractedProfile || {}).filter(([, v]) => v !== '' && v !== undefined && v !== null).length === 0 && (
                    <span className="text-xs text-ink-subtle">No structured attributes detected yet.</span>
                  )}
                </div>
              </div>

              <div className="rounded-xl bg-accent-soft/60 p-3.5">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-900">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {t.finder.missingTitle}
                </h3>
                {finderResults.missingInformation?.length ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {finderResults.missingInformation.map((m) => (
                      <span key={m} className="rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-amber-950 shadow-sm">
                        {m}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-amber-900">Key profile signals captured.</p>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {finderResults.recommendations.map((rec) => (
              <div key={rec.schemeId} className="flex flex-col">
                <SchemeCard
                  scheme={rec.scheme}
                  status={rec.status}
                  reason={rec.matchReason}
                />
                {rec.missingInformation?.length > 0 && (
                  <p className="mt-1.5 px-2 text-[11px] text-amber-900">
                    <strong>To confirm:</strong> {rec.missingInformation.join(' • ')}
                  </p>
                )}
              </div>
            ))}
          </div>

          <p className="rounded-xl border border-[#DCE6E1] bg-white px-4 py-3 text-center text-xs text-ink-subtle">
            {t.common.disclaimerShort}
          </p>
        </section>
      )}
    </div>
  );
}
