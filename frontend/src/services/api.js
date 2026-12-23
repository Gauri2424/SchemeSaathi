const API_BASE = import.meta.env.VITE_API_URL || '/api';

function getToken() {
  try {
    return localStorage.getItem('ss_token') || '';
  } catch {
    return '';
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.message || `Request failed (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return data;
  } finally {
    clearTimeout(timeout);
  }
}

export const api = {
  health: () => request('/health'),

  // Auth
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  getProfile: () => request('/profile'),
  updateProfile: (payload) => request('/profile', { method: 'PUT', body: JSON.stringify(payload) }),
  deleteAccount: () => request('/profile', { method: 'DELETE' }),

  // Schemes
  getSchemes: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'All')
    ).toString();
    return request(`/schemes${qs ? `?${qs}` : ''}`);
  },
  getSchemeById: (id) => request(`/schemes/${encodeURIComponent(id)}`),
  getCategories: () => request('/schemes/categories'),

  // AI & RAG
  findSchemes: (payload) => request('/ai/find-schemes', { method: 'POST', body: JSON.stringify(payload) }),
  checkEligibility: (payload) => request('/ai/check-eligibility', { method: 'POST', body: JSON.stringify(payload) }),
  explainScheme: (payload) => request('/ai/explain-scheme', { method: 'POST', body: JSON.stringify(payload) }),
  chat: (payload) => request('/ai/chat', { method: 'POST', body: JSON.stringify(payload) }),

  // Saved schemes
  getSavedSchemes: () => request('/saved-schemes'),
  saveScheme: (schemeId) => request('/saved-schemes', { method: 'POST', body: JSON.stringify({ schemeId }) }),
  removeSavedScheme: (schemeId) => request(`/saved-schemes/${encodeURIComponent(schemeId)}`, { method: 'DELETE' }),

  // Documents
  getDocuments: (schemeId) => request(`/documents/${encodeURIComponent(schemeId)}`),
  updateDocumentStatus: (docId, payload) =>
    request(`/documents/${encodeURIComponent(docId)}/status`, { method: 'PATCH', body: JSON.stringify(payload) }),

  // Dashboard
  getDashboardStats: () => request('/dashboard/stats'),
};
