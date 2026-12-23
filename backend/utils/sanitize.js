/**
 * Privacy & Security Sanitization Helpers
 * Redacts accidental Aadhaar numbers, PAN cards, or long numeric IDs before AI calls.
 */

function maskSensitiveNumbers(input = '') {
  if (typeof input !== 'string') return '';
  return input
    .replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, '[REDACTED-ID]')
    .replace(/\b[A-Z]{5}\d{4}[A-Z]\b/gi, '[REDACTED-PAN]')
    .replace(/\b\d{9,18}\b/g, '[REDACTED-NUMBER]');
}

function cleanString(value, maxLen = 1500) {
  if (typeof value !== 'string') return '';
  return maskSensitiveNumbers(value.trim()).slice(0, maxLen);
}

function normalizeLanguage(lang) {
  if (lang === 'hi' || lang === 'mr' || lang === 'en') return lang;
  return 'en';
}

function sanitizeProfile(profile = {}) {
  if (!profile || typeof profile !== 'object') return {};
  const allowed = [
    'age', 'state', 'district', 'gender', 'occupation',
    'annualIncome', 'educationLevel', 'socialCategory',
    'residence', 'disabilityStatus',
  ];
  const out = {};
  for (const key of allowed) {
    const val = profile[key];
    if (val === undefined || val === null || val === '') continue;
    if (key === 'age' || key === 'annualIncome') {
      const num = Number(val);
      if (Number.isFinite(num) && num >= 0) out[key] = num;
    } else {
      out[key] = cleanString(String(val), 80);
    }
  }
  return out;
}

module.exports = {
  maskSensitiveNumbers,
  cleanString,
  normalizeLanguage,
  sanitizeProfile,
};
