import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

const DEFAULT_PROFILE = {
  name: 'Citizen Guest',
  email: '',
  preferredLanguage: 'en',
  state: 'Maharashtra',
  district: 'Pune',
  ageRange: '18-25',
  occupation: 'Student',
  educationLevel: 'Undergraduate',
  notifications: {
    schemeAlerts: true,
    deadlineReminders: true,
    documentTips: true,
  },
  privacy: {
    saveRecentViews: true,
    anonymizeAiQueries: true,
  },
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem('ss_token') || '';
    } catch {
      return '';
    }
  });
  const [profile, setProfile] = useState(() => {
    try {
      const stored = localStorage.getItem('ss_profile');
      return stored ? { ...DEFAULT_PROFILE, ...JSON.parse(stored) } : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('ss_profile', JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  useEffect(() => {
    if (!token) return;
    api
      .getProfile()
      .then((res) => {
        if (res.user) {
          setUser(res.user);
          setProfile((prev) => ({
            ...prev,
            name: res.user.name || prev.name,
            email: res.user.email || prev.email,
            state: res.user.state || prev.state,
            district: res.user.district || prev.district,
            ageRange: res.user.ageRange || prev.ageRange,
            occupation: res.user.occupation || prev.occupation,
            educationLevel: res.user.educationLevel || prev.educationLevel,
            preferredLanguage: res.user.preferredLanguage || prev.preferredLanguage,
          }));
        }
      })
      .catch(() => {
        // Token expired or backend offline; keep local demo profile gracefully
      });
  }, [token]);

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    localStorage.setItem('ss_token', res.token);
    setToken(res.token);
    setUser(res.user);
    setProfile((prev) => ({ ...prev, ...res.user }));
    setAuthModalOpen(false);
    return res;
  };

  const register = async (payload) => {
    const res = await api.register(payload);
    localStorage.setItem('ss_token', res.token);
    setToken(res.token);
    setUser(res.user);
    setProfile((prev) => ({ ...prev, ...res.user }));
    setAuthModalOpen(false);
    return res;
  };

  const logout = () => {
    try {
      localStorage.removeItem('ss_token');
    } catch {
      // ignore
    }
    setToken('');
    setUser(null);
  };

  const updateProfile = async (updates) => {
    setProfile((prev) => ({
      ...prev,
      ...updates,
      notifications: updates.notifications
        ? { ...prev.notifications, ...updates.notifications }
        : prev.notifications,
      privacy: updates.privacy ? { ...prev.privacy, ...updates.privacy } : prev.privacy,
    }));
    if (token) {
      try {
        await api.updateProfile(updates);
      } catch {
        // Keep local updates even if backend unavailable
      }
    }
  };

  const resetProfile = async () => {
    if (token) {
      try {
        await api.deleteAccount();
      } catch {
        // ignore if offline
      }
    }
    logout();
    setProfile(DEFAULT_PROFILE);
    try {
      localStorage.removeItem('ss_profile');
    } catch {
      // ignore
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        profile,
        authModalOpen,
        setAuthModalOpen,
        login,
        register,
        logout,
        updateProfile,
        resetProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
