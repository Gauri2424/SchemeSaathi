import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { VERIFIED_SCHEMES } from '../utils/schemesData';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

const AppDataContext = createContext(null);

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AppDataProvider({ children }) {
  const { isAuthenticated, profile } = useAuth();
  const [schemes, setSchemes] = useState(VERIFIED_SCHEMES);
  const [loadingSchemes, setLoadingSchemes] = useState(false);
  const [backendOnline, setBackendOnline] = useState(false);
  const [aiMode, setAiMode] = useState('demo'); // 'live' | 'demo'
  const [dbConnected, setDbConnected] = useState(false);

  const [savedItems, setSavedItems] = useState(() => readJSON('ss_saved', []));
  const [recentlyViewed, setRecentlyViewed] = useState(() => readJSON('ss_recent', []));
  const [eligibilityChecks, setEligibilityChecks] = useState(() => readJSON('ss_checks', []));
  const [docChecklists, setDocChecklists] = useState(() => readJSON('ss_checklists', {}));
  const [finderResults, setFinderResults] = useState(() => readJSON('ss_finder_results', null));
  const [notifications, setNotifications] = useState([
    {
      id: 'n1',
      title: 'Verify Official Portal Links',
      message: 'Always submit applications only through verified .gov.in or .mahait.org portals.',
      read: false,
      time: 'Today',
    },
    {
      id: 'n2',
      title: 'Keep Documents Ready',
      message: 'Use the My Documents checklist before starting MahaDBT or PM-KISAN registration.',
      read: false,
      time: 'Tip',
    },
  ]);

  // Persist local state
  useEffect(() => {
    try {
      localStorage.setItem('ss_saved', JSON.stringify(savedItems));
    } catch {
      // ignore
    }
  }, [savedItems]);

  useEffect(() => {
    try {
      localStorage.setItem('ss_recent', JSON.stringify(recentlyViewed));
    } catch {
      // ignore
    }
  }, [recentlyViewed]);

  useEffect(() => {
    try {
      localStorage.setItem('ss_checks', JSON.stringify(eligibilityChecks));
    } catch {
      // ignore
    }
  }, [eligibilityChecks]);

  useEffect(() => {
    try {
      localStorage.setItem('ss_checklists', JSON.stringify(docChecklists));
    } catch {
      // ignore
    }
  }, [docChecklists]);

  useEffect(() => {
    try {
      if (finderResults) localStorage.setItem('ss_finder_results', JSON.stringify(finderResults));
    } catch {
      // ignore
    }
  }, [finderResults]);

  // Probe backend health & load live schemes if available
  useEffect(() => {
    let mounted = true;
    setLoadingSchemes(true);

    api
      .health()
      .then((health) => {
        if (!mounted) return;
        setBackendOnline(true);
        setAiMode(health.geminiConfigured ? 'live' : 'demo');
        setDbConnected(Boolean(health.dbConnected));
        return api.getSchemes();
      })
      .then((res) => {
        if (!mounted || !res?.schemes?.length) return;
        setSchemes(res.schemes);
      })
      .catch(() => {
        if (!mounted) return;
        setBackendOnline(false);
        setAiMode('demo');
        setDbConnected(false);
        setSchemes(VERIFIED_SCHEMES);
      })
      .finally(() => {
        if (mounted) setLoadingSchemes(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  // Sync saved schemes when authenticated
  useEffect(() => {
    if (!isAuthenticated || !backendOnline) return;
    api
      .getSavedSchemes()
      .then((res) => {
        if (Array.isArray(res.saved)) {
          setSavedItems(
            res.saved.map((item) => ({
              schemeId: item.schemeId,
              savedAt: item.savedAt || item.createdAt || new Date().toISOString(),
            }))
          );
        }
      })
      .catch(() => {
        // fallback gracefully
      });
  }, [isAuthenticated, backendOnline]);

  const savedIds = useMemo(() => new Set(savedItems.map((i) => i.schemeId)), [savedItems]);

  const isSaved = (schemeId) => savedIds.has(schemeId);

  const toggleSaveScheme = async (schemeId) => {
    const already = savedIds.has(schemeId);
    if (already) {
      setSavedItems((prev) => prev.filter((item) => item.schemeId !== schemeId));
      if (isAuthenticated && backendOnline) {
        api.removeSavedScheme(schemeId).catch(() => {});
      }
    } else {
      const entry = { schemeId, savedAt: new Date().toISOString() };
      setSavedItems((prev) => [entry, ...prev.filter((item) => item.schemeId !== schemeId)]);
      if (isAuthenticated && backendOnline) {
        api.saveScheme(schemeId).catch(() => {});
      }
    }
  };

  const markViewed = (schemeId) => {
    if (profile?.privacy?.saveRecentViews === false) return;
    setRecentlyViewed((prev) => [
      { schemeId, viewedAt: new Date().toISOString() },
      ...prev.filter((x) => x.schemeId !== schemeId),
    ].slice(0, 8));
  };

  const recordEligibilityCheck = (assessment) => {
    setEligibilityChecks((prev) => [
      assessment,
      ...prev.filter((c) => c.schemeId !== assessment.schemeId || c.checkedAt !== assessment.checkedAt),
    ].slice(0, 20));
  };

  const toggleDocumentStatus = async (schemeId, docId) => {
    const current = docChecklists[schemeId]?.[docId] === 'available' ? 'pending' : 'available';
    setDocChecklists((prev) => ({
      ...prev,
      [schemeId]: {
        ...(prev[schemeId] || {}),
        [docId]: current,
      },
    }));

    if (isAuthenticated && backendOnline) {
      api.updateDocumentStatus(docId, { schemeId, status: current }).catch(() => {});
    }
  };

  const getSchemeChecklistStatus = (scheme) => {
    const map = docChecklists[scheme.schemeId] || {};
    const total = (scheme.requiredDocuments || []).length;
    const ready = (scheme.requiredDocuments || []).filter((d) => map[d.id] === 'available').length;
    return { ready, total, map };
  };

  const recommendedSchemes = useMemo(() => {
    if (finderResults?.recommendations?.length) {
      return finderResults.recommendations.map((r) => ({
        scheme: schemes.find((s) => s.schemeId === r.schemeId) || r.scheme,
        reason: r.matchReason,
        status: r.status,
      }));
    }

    // Profile-driven recommendation defaults
    const occ = (profile?.occupation || '').toLowerCase();
    const state = profile?.state || 'Maharashtra';

    return schemes
      .map((s) => {
        let score = 0;
        if (s.governmentLevel === state || s.eligibilityRules?.states?.includes(state)) score += 2;
        if (occ && s.eligibilityRules?.occupations?.some((o) => o.toLowerCase() === occ)) score += 4;
        if (occ === 'student' && s.category === 'Education') score += 3;
        if (occ === 'farmer' && s.category === 'Agriculture') score += 3;
        return { scheme: s, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map(({ scheme }) => ({
        scheme,
        reason:
          profile?.occupation
            ? `Suggested based on your profile (${profile.occupation}, ${profile.state || 'India'}).`
            : 'Popular verified scheme.',
        status: 'More Information Required',
      }));
  }, [schemes, finderResults, profile]);

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearActivity = () => {
    setSavedItems([]);
    setRecentlyViewed([]);
    setEligibilityChecks([]);
    setDocChecklists({});
    setFinderResults(null);
    try {
      localStorage.removeItem('ss_saved');
      localStorage.removeItem('ss_recent');
      localStorage.removeItem('ss_checks');
      localStorage.removeItem('ss_checklists');
      localStorage.removeItem('ss_finder_results');
      localStorage.removeItem('ss_chat_history');
    } catch {
      // ignore
    }
  };

  const stats = useMemo(
    () => ({
      availableSchemes: schemes.length,
      recommendedSchemes: recommendedSchemes.length,
      savedSchemes: savedItems.length,
      completedChecks: eligibilityChecks.length,
    }),
    [schemes.length, recommendedSchemes.length, savedItems.length, eligibilityChecks.length]
  );

  return (
    <AppDataContext.Provider
      value={{
        schemes,
        loadingSchemes,
        backendOnline,
        aiMode,
        dbConnected,
        savedItems,
        savedIds,
        isSaved,
        toggleSaveScheme,
        recentlyViewed,
        markViewed,
        eligibilityChecks,
        recordEligibilityCheck,
        docChecklists,
        toggleDocumentStatus,
        getSchemeChecklistStatus,
        finderResults,
        setFinderResults,
        recommendedSchemes,
        notifications,
        markAllNotificationsRead,
        clearActivity,
        stats,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}
