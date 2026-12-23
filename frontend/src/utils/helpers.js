export const CATEGORY_META = {
  Education: {
    color: '#087F70',
    bg: '#DDF3EB',
    iconName: 'GraduationCap',
    description: {
      en: 'Scholarships & fee waivers for students',
      hi: 'छात्रों के लिए छात्रवृत्ति व शुल्क राहत',
      mr: 'विद्यार्थ्यांसाठी शिष्यवृत्ती व शुल्क सवलत',
    },
  },
  Agriculture: {
    color: '#2F855A',
    bg: '#E6F6EC',
    iconName: 'Sprout',
    description: {
      en: 'Income support & crop insurance for farmers',
      hi: 'किसानों के लिए आय सहायता व फसल बीमा',
      mr: 'शेतकऱ्यांसाठी उत्पन्न सहाय्य व पीक विमा',
    },
  },
  'Women Empowerment': {
    color: '#B83280',
    bg: '#FCEBF3',
    iconName: 'HeartHandshake',
    description: {
      en: 'Financial security for women & girl children',
      hi: 'महिलाओं और बालिकाओं की आर्थिक सुरक्षा',
      mr: 'महिला व मुलींसाठी आर्थिक सुरक्षितता',
    },
  },
  Employment: {
    color: '#C05621',
    bg: '#FEF0E4',
    iconName: 'Briefcase',
    description: {
      en: 'Self-employment subsidies & artisan support',
      hi: 'स्वरोजगार सब्सिडी व कारीगर सहायता',
      mr: 'स्वयंरोजगार अनुदान व कारागीर सहाय्य',
    },
  },
  Healthcare: {
    color: '#2B6CB0',
    bg: '#EBF4FE',
    iconName: 'Stethoscope',
    description: {
      en: 'Cashless hospital & medical insurance',
      hi: 'कैशलेस अस्पताल और स्वास्थ्य बीमा',
      mr: 'कॅशलेस रुग्णालय व आरोग्य विमा',
    },
  },
  Housing: {
    color: '#6B46C1',
    bg: '#F2EDFD',
    iconName: 'Home',
    description: {
      en: 'Pucca home assistance (Urban & Rural)',
      hi: 'शहरी व ग्रामीण पक्के घर की सहायता',
      mr: 'शहरी व ग्रामीण पक्क्या घराचे सहाय्य',
    },
  },
  'Financial Assistance': {
    color: '#B7791F',
    bg: '#FEF6DF',
    iconName: 'Wallet',
    description: {
      en: 'Micro-credit & collateral-free business loans',
      hi: 'माइक्रो-क्रेडिट व बिना गारंटी व्यापार ऋण',
      mr: 'सूक्ष्म कर्ज व तारणमुक्त व्यवसाय कर्ज',
    },
  },
  'Social Welfare': {
    color: '#0F766E',
    bg: '#E0F4F2',
    iconName: 'ShieldCheck',
    description: {
      en: 'Pensions, LPG & vulnerable citizen support',
      hi: 'पेंशन, एलपीजी व कमजोर वर्ग सहायता',
      mr: 'पेन्शन, एलपीजी व दुर्बल घटक सहाय्य',
    },
  },
};

export function formatINR(amount) {
  if (amount === null || amount === undefined || amount === '' || Number.isNaN(Number(amount))) {
    return 'Not specified';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

export function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return String(iso);
  }
}

export function isSafeHttpUrl(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Privacy helper: masks accidental Aadhaar-like 12-digit numbers before sending text anywhere.
 */
export function maskSensitiveNumbers(text = '') {
  return String(text)
    .replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, '[REDACTED-ID]')
    .replace(/\b[A-Z]{5}\d{4}[A-Z]\b/gi, '[REDACTED-PAN]');
}
