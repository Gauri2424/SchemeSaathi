import React, { useState } from 'react';
import {
  Sparkles,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAppData } from '../contexts/AppDataContext';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { localFindSchemes } from '../utils/localRagEngine';
import { INDIAN_STATES, MAHARASHTRA_DISTRICTS } from '../utils/schemesData';
import { maskSensitiveNumbers } from '../utils/helpers';
import SchemeCard from '../components/SchemeCard';

const QUICK_EXAMPLES = [
  {
    label: 'Engineering Student',
    text: {
      en: 'I am a 21-year-old engineering student from Maharashtra. My family income is ₹1,50,000 a year and I need a scholarship.',
      hi: 'मैं महाराष्ट्र का 21 वर्षीय इंजीनियरिंग छात्र हूँ। मेरे परिवार की वार्षिक आय ₹1,50,000 है और मुझे छात्रवृत्ति चाहिए।',
      mr: 'मी महाराष्ट्रातील 21 वर्षांचा अभियांत्रिकी विद्यार्थी आहे. कुटुंबाचे वार्षिक उत्पन्न ₹1,50,000 असून मला शिष्यवृत्ती हवी आहे.',
    },
  },
  {
    label: 'Farmer in Maharashtra',
    text: {
      en: 'I am a small farmer in Maharashtra looking for yearly financial support and crop insurance.',
      hi: 'मैं महाराष्ट्र का एक छोटा किसान हूँ और मुझे वार्षिक आर्थिक सहायता व फसल बीमा चाहिए।',
      mr: 'मी महाराष्ट्रातील अल्पभूधारक शेतकरी आहे आणि मला वार्षिक आर्थिक मदत व पीक विमा हवा आहे.',
    },
  },
  {
    label: 'Women Support',
    text: {
      en: 'I am a 32-year-old woman living in Maharashtra with family income below ₹2 lakh looking for monthly support.',
      hi: 'मैं महाराष्ट्र में रहने वाली 32 वर्षीय महिला हूँ। मेरे परिवार की आय ₹2 लाख से कम है।',
      mr: 'मी महाराष्ट्रातील 32 वर्षांची महिला आहे. कुटुंबाचे उत्पन्न ₹2 लाखांपेक्षा कमी आहे.',
    },
  },
  {
    label: 'Small Business Loan',
    text: {
      en: 'I want to start a small shop and need a collateral-free business loan or subsidy.',
      hi: 'मैं एक छोटा व्यवसाय शुरू करना चाहता हूँ और बिना गारंटी ऋण या सब्सिडी की तलाश में हूँ।',
      mr: 'मला छोटा व्यवसाय सुरू करायचा असून तारणमुक्त कर्ज किंवा अनुदानाची गरज आहे.',
    },
  },
  {
    label: 'Health Insurance',
    text: {
      en: 'Our family needs free or cashless hospital treatment coverage.',
      hi: 'हमारे परिवार को अस्पताल में कैशलेस इलाज के लिए स्वास्थ्य बीमा चाहिए।',
      mr: 'आमच्या कुटुंबाला रुग्णालयात कॅशलेस उपचारांसाठी आरोग्य विमा हवा आहे.',
    },
  },
];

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
      setError('Please write a short sentence about yourself or tap one of the quick examples above.');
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
        await new Promise((r) => setTimeout(r, 400));
        setFinderResults(localFindSchemes(payload));
      }
    } catch {
      setFinderResults(
        localFindSchemes({
          query: sanitizedQuery,
          language,
          profile: {
            ...structured,
            age: structured.age ? Number(structured.age) : undefined,
            annualIncome: structured.annualIncome ? Number(structured.annualIncome) : undefined,
          },
        })
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="font-display text-2xl font-bold text-ink sm:text-4xl">
          {t.finder.title}
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base text-ink-muted">
          {t.finder.subtitle}
        </p>
      </div>

      {/* Main Simple Prompt Card */}
      <form onSubmit={handleFind} className="card space-y-6 p-6 sm:p-8">
        {/* Language Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="finder-query" className="text-sm font-semibold text-ink">
            Write in your own words
          </label>
          <div className="inline-flex rounded-full bg-canvas p-1">
            {[
              { code: 'en', label: 'English' },
              { code: 'hi', label: 'हिंदी' },
              { code: 'mr', label: 'मराठी' },
            ].map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => setLanguage(lang.code)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  language === lang.code
                    ? 'bg-primary text-white'
                    : 'text-ink-muted hover:text-primary'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        <textarea
          id="finder-query"
          rows={4}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.finder.placeholder}
          className="input-field resize-y text-base leading-relaxed"
        />

        {/* 1-Tap Friendly Example Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium text-ink-subtle">Try an example:</span>
          {QUICK_EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              type="button"
              onClick={() => setQuery(ex.text[language] || ex.text.en)}
              className="rounded-full bg-secondary-soft px-3.5 py-1.5 text-xs font-medium text-primary-dark transition-colors hover:bg-secondary"
            >
              {ex.label}
            </button>
          ))}
        </div>

        {/* Optional Extra Details (Cleanly Tucked Away) */}
        <div className="rounded-2xl bg-canvas">
          <button
            type="button"
            onClick={() => setShowOptional((prev) => !prev)}
            className="flex w-full items-center justify-between px-5 py-3.5 text-left text-sm font-medium text-ink"
          >
            <span>Add optional details (age, income, state) for better accuracy</span>
            {showOptional ? <ChevronUp className="h-4 w-4 text-ink-muted" /> : <ChevronDown className="h-4 w-4 text-ink-muted" />}
          </button>

          {showOptional && (
            <div className="grid gap-4 border-t border-[#E4ECE8] p-5 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="label-text" htmlFor="opt-age">Age</label>
                <input id="opt-age" type="number" min="0" max="120" value={structured.age} onChange={(e) => handleChange('age', e.target.value)} placeholder="e.g., 21" className="input-field" />
              </div>
              <div>
                <label className="label-text" htmlFor="opt-state">State</label>
                <select id="opt-state" value={structured.state} onChange={(e) => handleChange('state', e.target.value)} className="input-field">
                  <option value="">Any state</option>
                  {INDIAN_STATES.map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              </div>
              <div>
                <label className="label-text" htmlFor="opt-income">Annual Family Income (₹)</label>
                <input id="opt-income" type="number" min="0" value={structured.annualIncome} onChange={(e) => handleChange('annualIncome', e.target.value)} placeholder="e.g., 150000" className="input-field" />
              </div>
              <div>
                <label className="label-text" htmlFor="opt-occ">Occupation</label>
                <select id="opt-occ" value={structured.occupation} onChange={(e) => handleChange('occupation', e.target.value)} className="input-field">
                  <option value="">Optional</option>
                  <option value="Student">Student</option>
                  <option value="Farmer">Farmer</option>
                  <option value="Self-Employed">Self-Employed / Business</option>
                  <option value="Street Vendor">Street Vendor</option>
                  <option value="Artisan">Artisan / Craftsperson</option>
                  <option value="Unemployed">Unemployed</option>
                  <option value="Homemaker">Homemaker</option>
                </select>
              </div>
              <div>
                <label className="label-text" htmlFor="opt-gender">Gender (optional)</label>
                <select id="opt-gender" value={structured.gender} onChange={(e) => handleChange('gender', e.target.value)} className="input-field">
                  <option value="">Prefer not to say</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="label-text" htmlFor="opt-res">Area (optional)</label>
                <select id="opt-res" value={structured.residence} onChange={(e) => handleChange('residence', e.target.value)} className="input-field">
                  <option value="">Optional</option>
                  <option value="Rural">Rural / Village</option>
                  <option value="Urban">Urban / City</option>
                </select>
              </div>
              {structured.state === 'Maharashtra' && (
                <div>
                  <label className="label-text" htmlFor="opt-district">District (optional)</label>
                  <select id="opt-district" value={structured.district} onChange={(e) => handleChange('district', e.target.value)} className="input-field">
                    <option value="">Any district</option>
                    {MAHARASHTRA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="label-text" htmlFor="opt-edu">Education (optional)</label>
                <select id="opt-edu" value={structured.educationLevel} onChange={(e) => handleChange('educationLevel', e.target.value)} className="input-field">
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
                <label className="label-text" htmlFor="opt-social">Category (optional)</label>
                <select id="opt-social" value={structured.socialCategory} onChange={(e) => handleChange('socialCategory', e.target.value)} className="input-field">
                  <option value="">Prefer not to say</option>
                  <option value="General">General / Open</option>
                  <option value="EWS">EWS</option>
                  <option value="OBC">OBC</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                  <option value="NT/VJNT">NT / VJNT</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="flex items-center gap-1.5 text-xs text-ink-subtle">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Never enter Aadhaar or bank numbers.
          </p>
          <button type="submit" disabled={loading} className="btn-primary w-full px-8 py-3.5 text-[15px] sm:w-auto">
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

      {/* Clean, Spacious Results */}
      {finderResults && (
        <section className="space-y-6">
          <div className="card p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-ink">{t.finder.resultsTitle}</h2>
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary-dark">
                {finderResults.recommendations?.length || 0} matches found
              </span>
            </div>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{finderResults.summary}</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {finderResults.recommendations.map((rec) => (
              <SchemeCard
                key={rec.schemeId}
                scheme={rec.scheme}
                status={rec.status}
                reason={rec.matchReason}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
