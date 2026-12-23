import React, { useState } from 'react';
import { X, AlertCircle, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useAppData } from '../contexts/AppDataContext';
import Logo from '../components/Logo';

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, login, register } = useAuth();
  const { backendOnline } = useAppData();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [state, setState] = useState('Maharashtra');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!authModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ name, email, password, state });
      }
    } catch (err) {
      setError(
        backendOnline
          ? err.message || 'Authentication failed.'
          : 'Backend server is offline. You can continue using SchemeSaathi in full Guest Demo Mode without signing in.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[1px]">
      <div className="relative w-full max-w-md rounded-2xl border border-[#DCE6E1] bg-white p-6 shadow-card-hover">
        <button
          type="button"
          onClick={() => setAuthModalOpen(false)}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-ink-subtle hover:bg-slate-100"
        >
          <X className="h-4 w-4" />
        </button>

        <Logo />

        <h2 className="mt-4 font-display text-xl font-bold text-ink">
          {mode === 'login' ? 'Sign in to SchemeSaathi' : 'Create your Citizen Account'}
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Optional sign-in syncs saved schemes and checklists with MongoDB when the backend server is running.
        </p>

        {!backendOnline && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-accent-soft px-3 py-2.5 text-xs text-amber-950">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>Backend API is not detected right now. Guest Demo Mode keeps all your progress locally in your browser.</span>
          </div>
        )}

        {error && (
          <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="label-text" htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Priya Deshmukh"
                className="input-field"
              />
            </div>
          )}

          <div>
            <label className="label-text" htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="input-field"
            />
          </div>

          <div>
            <label className="label-text" htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="input-field"
            />
          </div>

          {mode === 'register' && (
            <div>
              <label className="label-text" htmlFor="auth-state">State</label>
              <input
                id="auth-state"
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="input-field"
              />
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
            <Lock className="h-4 w-4" />
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-4 text-center text-xs text-ink-muted">
          {mode === 'login' ? (
            <>
              New to SchemeSaathi?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className="font-semibold text-primary hover:underline"
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className="font-semibold text-primary hover:underline"
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
