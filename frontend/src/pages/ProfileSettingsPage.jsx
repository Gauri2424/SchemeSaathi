import React, { useState } from 'react';
import { UserCircle2, Globe, Bell, ShieldCheck, Trash2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useAppData } from '../contexts/AppDataContext';
import { INDIAN_STATES, MAHARASHTRA_DISTRICTS } from '../utils/schemesData';

export default function ProfileSettingsPage() {
  const { profile, updateProfile, resetProfile, isAuthenticated } = useAuth();
  const { t, language, setLanguage, languages } = useLanguage();
  const { clearActivity, backendOnline, dbConnected } = useAppData();

  const [form, setForm] = useState({
    name: profile.name || '',
    state: profile.state || 'Maharashtra',
    district: profile.district || '',
    ageRange: profile.ageRange || '18-25',
    occupation: profile.occupation || 'Student',
    educationLevel: profile.educationLevel || 'Undergraduate',
  });
  const [savedNotice, setSavedNotice] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    await updateProfile({ ...form, preferredLanguage: language });
    setSavedNotice(t.profile.savedSuccess);
    setTimeout(() => setSavedNotice(''), 3000);
  };

  const handleClearActivity = () => {
    clearActivity();
    setSavedNotice('Saved activity, recent views, checks, and chat history cleared.');
    setTimeout(() => setSavedNotice(''), 3000);
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'This will delete your local profile data and (if signed in) your account on the backend. Continue?'
    );
    if (!confirmed) return;
    clearActivity();
    await resetProfile();
    setForm({
      name: 'Citizen Guest',
      state: 'Maharashtra',
      district: 'Pune',
      ageRange: '18-25',
      occupation: 'Student',
      educationLevel: 'Undergraduate',
    });
    setSavedNotice('Account / local data has been reset.');
    setTimeout(() => setSavedNotice(''), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">{t.profile.title}</h1>
        <p className="mt-1 text-sm text-ink-muted">{t.profile.subtitle}</p>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
          <CheckCircle2 className="h-4 w-4" />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Profile Form */}
        <form onSubmit={handleSave} className="card space-y-5 p-6 lg:col-span-7">
          <div className="flex items-center gap-3 border-b border-[#E5EDE9] pb-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary text-primary">
              <UserCircle2 className="h-6 w-6" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-ink">Citizen Profile</h2>
              <p className="text-xs text-ink-subtle">
                {isAuthenticated ? 'Signed in (syncs with MongoDB)' : 'Guest Demo Mode (stored locally in your browser)'}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text" htmlFor="prof-name">Name</label>
              <input
                id="prof-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text" htmlFor="prof-age">Age Range</label>
              <select
                id="prof-age"
                value={form.ageRange}
                onChange={(e) => setForm((p) => ({ ...p, ageRange: e.target.value }))}
                className="input-field"
              >
                <option value="Under 18">Under 18</option>
                <option value="18-25">18–25</option>
                <option value="26-40">26–40</option>
                <option value="41-60">41–60</option>
                <option value="61-69">61–69</option>
                <option value="70+">70+</option>
              </select>
            </div>

            <div>
              <label className="label-text" htmlFor="prof-state">State</label>
              <select
                id="prof-state"
                value={form.state}
                onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
                className="input-field"
              >
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text" htmlFor="prof-dist">District</label>
              {form.state === 'Maharashtra' ? (
                <select
                  id="prof-dist"
                  value={form.district}
                  onChange={(e) => setForm((p) => ({ ...p, district: e.target.value }))}
                  className="input-field"
                >
                  <option value="">Select district</option>
                  {MAHARASHTRA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              ) : (
                <input
                  id="prof-dist"
                  type="text"
                  value={form.district}
                  onChange={(e) => setForm((p) => ({ ...p, district: e.target.value }))}
                  className="input-field"
                />
              )}
            </div>

            <div>
              <label className="label-text" htmlFor="prof-occ">Occupation</label>
              <select
                id="prof-occ"
                value={form.occupation}
                onChange={(e) => setForm((p) => ({ ...p, occupation: e.target.value }))}
                className="input-field"
              >
                <option value="Student">Student</option>
                <option value="Farmer">Farmer</option>
                <option value="Self-Employed">Self-Employed</option>
                <option value="Street Vendor">Street Vendor</option>
                <option value="Artisan">Artisan / Craftsperson</option>
                <option value="Unemployed">Unemployed</option>
                <option value="Salaried">Salaried</option>
                <option value="Homemaker">Homemaker</option>
              </select>
            </div>

            <div>
              <label className="label-text" htmlFor="prof-edu">Education Level</label>
              <select
                id="prof-edu"
                value={form.educationLevel}
                onChange={(e) => setForm((p) => ({ ...p, educationLevel: e.target.value }))}
                className="input-field"
              >
                <option value="Below 10th">Below 10th</option>
                <option value="10th Pass">10th Pass</option>
                <option value="12th Pass">12th Pass</option>
                <option value="Diploma">Diploma</option>
                <option value="Undergraduate">Undergraduate</option>
                <option value="Postgraduate">Postgraduate</option>
              </select>
            </div>
          </div>

          <button type="submit" className="btn-primary">
            {t.common.saveChanges}
          </button>
        </form>

        {/* Preferences & Privacy */}
        <div className="space-y-4 lg:col-span-5">
          {/* Language */}
          <div className="card p-5">
            <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-ink">
              <Globe className="h-4 w-4 text-primary" />
              Preferred Language
            </h3>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => {
                    setLanguage(lang.code);
                    updateProfile({ preferredLanguage: lang.code });
                  }}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    language === lang.code
                      ? 'border-primary bg-primary text-white'
                      : 'border-[#D4E0DA] bg-canvas text-ink-muted hover:border-primary'
                  }`}
                >
                  {lang.native}
                </button>
              ))}
            </div>
          </div>

          {/* Notifications */}
          <div className="card p-5 space-y-3">
            <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-ink">
              <Bell className="h-4 w-4 text-primary" />
              Notification Preferences
            </h3>
            {[
              { key: 'schemeAlerts', label: 'New scheme awareness alerts' },
              { key: 'deadlineReminders', label: 'Official portal window reminders' },
              { key: 'documentTips', label: 'Document checklist tips' },
            ].map((item) => (
              <label key={item.key} className="flex cursor-pointer items-center justify-between text-xs text-ink-muted">
                <span>{item.label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(profile.notifications?.[item.key])}
                  onChange={(e) =>
                    updateProfile({
                      notifications: { [item.key]: e.target.checked },
                    })
                  }
                  className="h-4 w-4 rounded border-[#CFDCD5] text-primary focus:ring-primary"
                />
              </label>
            ))}
          </div>

          {/* Privacy & System Status */}
          <div className="card p-5 space-y-3">
            <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-ink">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Privacy & System Status
            </h3>
            <label className="flex cursor-pointer items-center justify-between text-xs text-ink-muted">
              <span>Track recently viewed schemes</span>
              <input
                type="checkbox"
                checked={profile.privacy?.saveRecentViews !== false}
                onChange={(e) =>
                  updateProfile({ privacy: { saveRecentViews: e.target.checked } })
                }
                className="h-4 w-4 rounded border-[#CFDCD5] text-primary focus:ring-primary"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between text-xs text-ink-muted">
              <span>Mask accidental 12-digit ID numbers</span>
              <input
                type="checkbox"
                checked={profile.privacy?.anonymizeAiQueries !== false}
                onChange={(e) =>
                  updateProfile({ privacy: { anonymizeAiQueries: e.target.checked } })
                }
                className="h-4 w-4 rounded border-[#CFDCD5] text-primary focus:ring-primary"
              />
            </label>
            <div className="rounded-xl bg-canvas p-3 text-[11px] text-ink-muted">
              <p><strong>Backend API:</strong> {backendOnline ? 'Connected' : 'Offline (Local Demo Mode)'}</p>
              <p className="mt-0.5"><strong>MongoDB:</strong> {dbConnected ? 'Connected' : 'Not Connected (In-Memory / Browser)'}</p>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="card border-rose-200 p-5 space-y-3">
            <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-rose-800">
              <AlertTriangle className="h-4 w-4" />
              Data Controls
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleClearActivity}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-accent-soft px-3.5 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-200/60"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t.profile.clearActivity}
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t.profile.deleteAccount}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
