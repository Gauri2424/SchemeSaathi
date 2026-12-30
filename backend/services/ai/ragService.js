const { maskSensitiveNumbers } = require('../../utils/sanitize');

/**
 * RAG Retrieval & Profile Extraction Service
 * Combines NLP keyword/signal extraction with lexical+semantic tag scoring
 * and deterministic rule filtering over verified government scheme records.
 */

function extractProfileSignals(query = '', structured = {}) {
  const text = maskSensitiveNumbers(query).toLowerCase();
  const extracted = { ...structured };

  if (!extracted.age) {
    const ageMatch = text.match(/(\d{1,2})\s*(?:year|yr|years|yrs|साल|वर्ष|वर्षांचा|वर्षाची|वयाचा)/i);
    if (ageMatch) extracted.age = Number(ageMatch[1]);
  }

  if (extracted.annualIncome === undefined || extracted.annualIncome === null || extracted.annualIncome === '') {
    const lakhMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac|लाख)/i);
    const rsMatch = text.match(/(?:₹|rs\.?|inr|income|आय|उत्पन्न)\s*(?:is|of|around|approx)?\s*([\d,]{4,9})/i);
    if (lakhMatch) extracted.annualIncome = Math.round(Number(lakhMatch[1]) * 100000);
    else if (rsMatch) extracted.annualIncome = Number(rsMatch[1].replace(/,/g, ''));
  }

  if (!extracted.state && /(maharashtra|pune|mumbai|nagpur|nashik|thane|kolhapur|satara|solapur|sambhajinagar|महाराष्ट्र|पुणे|मुंबई|नागपूर|नाशिक)/i.test(text)) {
    extracted.state = 'Maharashtra';
  }

  if (!extracted.gender) {
    if (/(woman|women|female|girl|daughter|widow|mother|wife|lady|महिला|स्त्री|मुलगी|बेटी|विधवा|लड़की)/i.test(text)) {
      extracted.gender = 'Female';
    } else if (/(male|man|boy|son|पुरुष|मुलगा|लड़का)/i.test(text)) {
      extracted.gender = 'Male';
    }
  }

  if (!extracted.occupation) {
    if (/(student|engineering|college|degree|study|scholarship|studying|b\.?tech|b\.?e\.?|छात्र|विद्यार्थी|शिष्यवृत्ती|अभियांत्रिकी)/i.test(text)) {
      extracted.occupation = 'Student';
    } else if (/(farmer|farming|agriculture|crop|kisan|land|किसान|खेती|शेतकरी|शेती)/i.test(text)) {
      extracted.occupation = 'Farmer';
    } else if (/(street vendor|vendor|hawker|stall|thela|रेहड़ी|फेरीवाला)/i.test(text)) {
      extracted.occupation = 'Street Vendor';
    } else if (/(carpenter|blacksmith|potter|tailor|mason|barber|cobbler|artisan|craft|सुतार|कुंभार|शिंपी|कारीगर|विश्वकर्मा)/i.test(text)) {
      extracted.occupation = 'Artisan';
    } else if (/(unemployed|jobless|no job|seeking job|बेरोजगार|बेरोजगारी)/i.test(text)) {
      extracted.occupation = 'Unemployed';
    } else if (/(business|startup|shop|enterprise|self[- ]employed|व्यवसाय|उद्योग|दुकान)/i.test(text)) {
      extracted.occupation = 'Self-Employed';
    }
  }

  if (!extracted.residence) {
    if (/(rural|village|gram|gramin|गाव|ग्रामीण|गांव)/i.test(text)) extracted.residence = 'Rural';
    else if (/(urban|city|town|municipal|शहर|शहरी)/i.test(text)) extracted.residence = 'Urban';
  }

  if (!extracted.educationLevel) {
    if (/(engineering|b\.?tech|b\.?e|degree|undergraduate|college|graduation|अभियांत्रिकी|पदवी)/i.test(text)) {
      extracted.educationLevel = 'Undergraduate';
    } else if (/(postgraduate|m\.?tech|msc|mba|masters)/i.test(text)) {
      extracted.educationLevel = 'Postgraduate';
    } else if (/(diploma|polytechnic)/i.test(text)) {
      extracted.educationLevel = 'Diploma';
    } else if (/(12th|hsc|higher secondary|12वीं|बारावी)/i.test(text)) {
      extracted.educationLevel = '12th Pass';
    }
  }

  const missingInfo = [];
  if (!extracted.state) missingInfo.push('State of residence');
  if (extracted.annualIncome === undefined || extracted.annualIncome === null || extracted.annualIncome === '') {
    missingInfo.push('Annual family income');
  }
  if (!extracted.age) missingInfo.push('Age');
  if (!extracted.occupation) missingInfo.push('Occupation');

  return { extracted, missingInfo };
}

function scoreScheme(scheme, queryText, profile) {
  const q = maskSensitiveNumbers(queryText).toLowerCase();
  const rules = scheme.eligibilityRules || {};
  let score = 0;
  const reasons = [];
  const gaps = [];
  let hardFail = false;

  const matchedTags = (scheme.tags || []).filter((tag) => q.includes(tag.toLowerCase()));
  if (matchedTags.length > 0) {
    score += Math.min(matchedTags.length * 10, 40);
    reasons.push(`Matches keywords in your description (${matchedTags.slice(0, 3).join(', ')}).`);
  }

  if (q.includes(scheme.category.toLowerCase())) {
    score += 18;
    reasons.push(`Relevant to ${scheme.category}.`);
  }

  if (/(housing|house|home|ghar|awas|घर|आवास)/i.test(q) && scheme.category === 'Housing') score += 28;
  if (/(health|hospital|medical|insurance|आरोग्य|स्वास्थ्य)/i.test(q) && scheme.category === 'Healthcare') score += 28;
  if (/(scholarship|education|engineering|college|शिष्यवृत्ती|छात्रवृत्ति)/i.test(q) && scheme.category === 'Education') score += 30;
  if (/(loan|business|startup|कर्ज|ऋण)/i.test(q) && (scheme.category === 'Financial Assistance' || scheme.category === 'Employment')) score += 24;

  // State rule
  if (rules.states && !rules.states.includes('All')) {
    if (profile.state) {
      if (rules.states.includes(profile.state)) {
        score += 22;
        reasons.push(`Available to residents of ${profile.state}.`);
      } else {
        hardFail = true;
        score -= 35;
        gaps.push(`Restricted to ${rules.states.join(', ')} residents.`);
      }
    } else {
      gaps.push(`Confirm residency in ${rules.states.join(', ')}.`);
    }
  } else {
    score += 4;
  }

  // Gender rule
  if (rules.genders && !rules.genders.includes('All')) {
    if (profile.gender) {
      if (rules.genders.includes(profile.gender)) {
        score += 18;
        reasons.push(`Targeted for ${profile.gender} beneficiaries.`);
      } else {
        hardFail = true;
        score -= 30;
        gaps.push(`Targeted for ${rules.genders.join(', ')} beneficiaries.`);
      }
    } else {
      gaps.push(`Confirm gender eligibility (${rules.genders.join(', ')}).`);
    }
  }

  // Occupation rule
  if (rules.occupations && !rules.occupations.includes('All')) {
    if (profile.occupation) {
      if (rules.occupations.includes(profile.occupation)) {
        score += 26;
        reasons.push(`Designed for ${profile.occupation} applicants.`);
      } else {
        score -= 10;
        gaps.push(`Primarily for: ${rules.occupations.join(', ')}.`);
      }
    } else {
      gaps.push(`Confirm occupation (${rules.occupations.join(', ')}).`);
    }
  }

  // Income rule
  if (rules.maxIncome !== null && rules.maxIncome !== undefined) {
    if (profile.annualIncome !== undefined && profile.annualIncome !== null && profile.annualIncome !== '') {
      const inc = Number(profile.annualIncome);
      if (inc <= rules.maxIncome) {
        score += 20;
        reasons.push(`Annual income (₹${inc.toLocaleString('en-IN')}) is within the ₹${Number(rules.maxIncome).toLocaleString('en-IN')} guideline.`);
      } else {
        hardFail = true;
        score -= 25;
        gaps.push(`Annual income (₹${inc.toLocaleString('en-IN')}) exceeds ₹${Number(rules.maxIncome).toLocaleString('en-IN')}.`);
      }
    } else {
      gaps.push(`Confirm annual family income (ceiling: ₹${Number(rules.maxIncome).toLocaleString('en-IN')}).`);
    }
  }

  // Age rule
  if (rules.minAge !== null || rules.maxAge !== null) {
    if (profile.age !== undefined && profile.age !== null) {
      const age = Number(profile.age);
      const minOk = rules.minAge === null || age >= rules.minAge;
      const maxOk = rules.maxAge === null || age <= rules.maxAge;
      if (minOk && maxOk) {
        score += 12;
        reasons.push(`Age (${age}) fits the scheme range.`);
      } else {
        hardFail = true;
        score -= 25;
        gaps.push(`Age (${age}) is outside the guideline range (${rules.minAge ?? 0}–${rules.maxAge ?? 'no upper limit'}).`);
      }
    } else {
      gaps.push('Confirm age.');
    }
  }

  // Residence rule
  if (rules.residence && !rules.residence.includes('All')) {
    if (profile.residence) {
      if (rules.residence.includes(profile.residence)) {
        score += 14;
        reasons.push(`Applicable to ${profile.residence} areas.`);
      } else {
        hardFail = true;
        score -= 22;
        gaps.push(`Restricted to ${rules.residence.join('/')} areas.`);
      }
    } else {
      gaps.push(`Confirm ${rules.residence.join('/')} residency.`);
    }
  }

  let status = 'More Information Required';
  if (hardFail) status = 'Likely Not Eligible';
  else if (gaps.length === 0 && score >= 25) status = 'Likely Eligible';

  const matchReason =
    reasons.length > 0
      ? reasons.join(' ')
      : `Included because ${scheme.category} schemes may relate to your request; confirm full criteria on the official portal.`;

  return { scheme, score, status, matchReason, missingInformation: gaps };
}

function detectChatIntent(message = '') {
  const cleaned = maskSensitiveNumbers(message)
    .toLowerCase()
    .replace(/[!.,?।:;'"()[\]{}]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return 'greeting';

  // If message mentions any clear scheme/benefit keyword, always treat as scheme query
  const hasSchemeSignal =
    /(scheme|yojana|yojna|scholarship|farmer|farming|kisan|crop|student|college|engineering|women|woman|girl|daughter|widow|ladki|sukanya|health|hospital|medical|ayushman|mjpjay|house|housing|home|pmay|awas|loan|mudra|business|startup|vendor|svanidhi|artisan|vishwakarma|cmegp|pension|niradhar|disabled|divyang|lpg|gas|ujjwala|certificate|document|income|domicile|apply|eligib|mahadbt|nsp|ration|योजना|शिष्यवृत्ती|छात्रवृत्ति|शेतकरी|किसान|महिला|मुलगी|आरोग्य|स्वास्थ्य|घरकुल|आवास|कर्ज|ऋण|लोन|पेंशन|उज्ज्वला|दाखला|प्रमाणपत्र|अर्ज|आवेदन)/i.test(
      cleaned
    );

  if (hasSchemeSignal) return 'scheme_query';

  if (/^(hi+|hlo+|hey+|heyy+|hello+|namaste|namaskar|hii+ there|hey there|hi there|good\s+(morning|afternoon|evening)|gm|नमस्ते|नमस्कार|हॅलो|हेलो|राम राम|प्रणाम)(\s+(saathi|sir|friend|bot|bro|team))?$/i.test(cleaned)) {
    return 'greeting';
  }

  if (/^(how are you|how r u|kaise ho|kasa ahes|kashi ahes|whats up|what's up|sup)$/i.test(cleaned)) {
    return 'greeting';
  }

  if (/^(thanks|thank\s*you|thank\s*u|ty|thx|ok|okay|okk+|great|nice|cool|awesome|got it|understood|helpful|धन्यवाद|शुक्रिया|आभार|छान|अच्छा|ठीक आहे|ठीक है)$/i.test(cleaned)) {
    return 'thanks';
  }

  if (/^(bye|goodbye|see you|good night|gn|take care|बाय|अलविदा)$/i.test(cleaned)) {
    return 'bye';
  }

  if (/^(who are you|what is this|what can you do|help|help me|how to use|tu kon ahes|tum kaun ho|मदत|मदद|सहायता)$/i.test(cleaned)) {
    return 'help';
  }

  return 'scheme_query';
}

function retrieveRelevantSchemes(schemes, query, profile = {}, limit = 6, options = {}) {
  const { allowFallback = true } = options;
  const { extracted, missingInfo } = extractProfileSignals(query, profile);
  const scored = schemes
    .map((s) => scoreScheme(s, query, extracted))
    .filter((item) => item.score > 12)
    .sort((a, b) => b.score - a.score);

  const selected = (
    scored.length > 0
      ? scored
      : allowFallback
        ? schemes.slice(0, 4).map((s) => scoreScheme(s, query, extracted))
        : []
  ).slice(0, limit);

  return { extracted, missingInfo, selected, matchedCount: scored.length };
}

function formatSchemeContext(scheme) {
  return [
    `ID: ${scheme.schemeId}`,
    `Name: ${scheme.name}`,
    `Level: ${scheme.governmentLevel} | Category: ${scheme.category}`,
    `Department: ${scheme.department}`,
    `Benefit: ${scheme.shortBenefit}`,
    `Description: ${scheme.description}`,
    `Eligibility: ${(scheme.eligibilityRules?.criteriaList || []).join('; ')}`,
    `Documents: ${(scheme.requiredDocuments || []).map((d) => d.name).join(', ')}`,
    `Official Application URL: ${scheme.officialApplicationUrl}`,
    `Limitations: ${(scheme.limitations || []).join('; ')}`,
  ].join('\n');
}

module.exports = {
  detectChatIntent,
  extractProfileSignals,
  retrieveRelevantSchemes,
  formatSchemeContext,
};
