import { VERIFIED_SCHEMES } from './schemesData';
import { formatINR, maskSensitiveNumbers } from './helpers';

/**
 * Local Deterministic RAG Engine (Demo Mode Fallback)
 *
 * Strictly uses ONLY verified schemes from VERIFIED_SCHEMES.
 * Never invents schemes, deadlines, or official URLs.
 * Always tagged as mode: 'demo' so the UI transparently informs the user.
 */

export function extractProfileSignals(query = '', structured = {}) {
  const text = maskSensitiveNumbers(query).toLowerCase();
  const extracted = { ...structured };

  if (!extracted.age) {
    const ageMatch = text.match(/(\d{1,2})\s*(?:year|yr|years|yrs|साल|वर्ष|वर्षांचा|वर्षाची|वयाचा)/i);
    if (ageMatch) extracted.age = Number(ageMatch[1]);
  }

  if (!extracted.annualIncome) {
    const lakhMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac|लाख)/i);
    const rsMatch = text.match(/(?:₹|rs\.?|inr|income|आय|उत्पन्न)\s*(?:is|of|around|approx)?\s*([\d,]{4,9})/i);
    if (lakhMatch) {
      extracted.annualIncome = Math.round(Number(lakhMatch[1]) * 100000);
    } else if (rsMatch) {
      extracted.annualIncome = Number(rsMatch[1].replace(/,/g, ''));
    }
  }

  if (!extracted.state) {
    if (/(maharashtra|pune|mumbai|nagpur|nashik|thane|aurangabad|sambhajinagar|kolhapur|satara|solapur|महाराष्ट्र|पुणे|मुंबई|नागपूर|नाशिक)/i.test(text)) {
      extracted.state = 'Maharashtra';
    }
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
  if (extracted.annualIncome === undefined || extracted.annualIncome === '' || extracted.annualIncome === null) {
    missingInfo.push('Annual family income');
  }
  if (!extracted.age) missingInfo.push('Age');
  if (!extracted.occupation) missingInfo.push('Occupation');

  return { extracted, missingInfo };
}

function scoreAndAssessScheme(scheme, queryText, profile) {
  const q = maskSensitiveNumbers(queryText).toLowerCase();
  const rules = scheme.eligibilityRules || {};
  let score = 0;
  const reasons = [];
  const gaps = [];
  let hardFail = false;

  // Keyword / semantic tag matching
  const matchedTags = (scheme.tags || []).filter((tag) => q.includes(tag.toLowerCase()));
  if (matchedTags.length > 0) {
    score += Math.min(matchedTags.length * 10, 40);
    reasons.push(`Matches keywords in your description (${matchedTags.slice(0, 3).join(', ')}).`);
  }

  // Category & name boost
  if (q.includes(scheme.category.toLowerCase())) {
    score += 18;
    reasons.push(`Relevant to your interest in ${scheme.category}.`);
  }
  if (q.includes('housing') || q.includes('house') || q.includes('home') || q.includes('घर') || q.includes('आवास')) {
    if (scheme.category === 'Housing') score += 28;
  }
  if (q.includes('health') || q.includes('hospital') || q.includes('medical') || q.includes('आरोग्य') || q.includes('स्वास्थ्य')) {
    if (scheme.category === 'Healthcare') score += 28;
  }
  if (q.includes('scholarship') || q.includes('education') || q.includes('engineering') || q.includes('शिष्यवृत्ती') || q.includes('छात्रवृत्ति')) {
    if (scheme.category === 'Education') score += 30;
  }
  if (q.includes('loan') || q.includes('business') || q.includes('startup') || q.includes('कर्ज') || q.includes('ऋण')) {
    if (scheme.category === 'Financial Assistance' || scheme.category === 'Employment') score += 24;
  }

  // State rule check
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

  // Gender rule check
  if (rules.genders && !rules.genders.includes('All')) {
    if (profile.gender) {
      if (rules.genders.includes(profile.gender)) {
        score += 18;
        reasons.push(`Targeted for ${profile.gender} beneficiaries.`);
      } else {
        hardFail = true;
        score -= 30;
        gaps.push(`Intended for ${rules.genders.join(', ')} beneficiaries.`);
      }
    } else {
      gaps.push(`Confirm gender eligibility (${rules.genders.join(', ')}).`);
    }
  }

  // Occupation rule check
  if (rules.occupations && !rules.occupations.includes('All')) {
    if (profile.occupation) {
      if (rules.occupations.includes(profile.occupation)) {
        score += 26;
        reasons.push(`Designed for ${profile.occupation} applicants.`);
      } else {
        score -= 10;
        gaps.push(`Primarily intended for: ${rules.occupations.join(', ')}.`);
      }
    } else {
      gaps.push(`Confirm occupation (${rules.occupations.join(', ')}).`);
    }
  }

  // Income rule check
  if (rules.maxIncome !== null && rules.maxIncome !== undefined) {
    if (profile.annualIncome !== undefined && profile.annualIncome !== '' && profile.annualIncome !== null) {
      const inc = Number(profile.annualIncome);
      if (inc <= rules.maxIncome) {
        score += 20;
        reasons.push(`Annual income (${formatINR(inc)}) is within the ₹${Number(rules.maxIncome).toLocaleString('en-IN')} guideline.`);
      } else {
        hardFail = true;
        score -= 25;
        gaps.push(`Annual income (${formatINR(inc)}) exceeds the ${formatINR(rules.maxIncome)} threshold.`);
      }
    } else {
      gaps.push(`Annual family income must be verified (guideline ceiling: ${formatINR(rules.maxIncome)}).`);
    }
  }

  // Age rule check
  if (rules.minAge !== null || rules.maxAge !== null) {
    if (profile.age) {
      const age = Number(profile.age);
      const minOk = rules.minAge === null || age >= rules.minAge;
      const maxOk = rules.maxAge === null || age <= rules.maxAge;
      if (minOk && maxOk) {
        score += 12;
        reasons.push(`Age (${age}) fits the scheme age range.`);
      } else {
        hardFail = true;
        score -= 25;
        gaps.push(`Age (${age}) is outside the typical range (${rules.minAge ?? 0}–${rules.maxAge ?? 'no upper limit'}).`);
      }
    } else {
      gaps.push('Age confirmation is recommended.');
    }
  }

  // Residence rule check
  if (rules.residence && !rules.residence.includes('All')) {
    if (profile.residence) {
      if (rules.residence.includes(profile.residence)) {
        score += 14;
        reasons.push(`Applicable for ${profile.residence} areas.`);
      } else {
        hardFail = true;
        score -= 22;
        gaps.push(`Restricted to ${rules.residence} areas.`);
      }
    } else {
      gaps.push(`Confirm ${rules.residence.join('/')} area residency.`);
    }
  }

  // Special status label
  let status = 'More Information Required';
  if (hardFail) status = 'Likely Not Eligible';
  else if (gaps.length === 0 && score >= 25) status = 'Likely Eligible';
  else if (gaps.length === 1 && reasons.length >= 2 && score >= 40) status = 'More Information Required';

  // Ensure explanation always exists
  const explanation =
    reasons.length > 0
      ? reasons.join(' ')
      : `Included because ${scheme.category} schemes may relate to your query; verify full criteria on the official portal.`;

  return {
    scheme,
    score,
    status,
    matchReason: explanation,
    missingInformation: gaps,
  };
}

export function localFindSchemes({ query = '', profile = {}, language = 'en' }) {
  const { extracted, missingInfo } = extractProfileSignals(query, profile);
  const scored = VERIFIED_SCHEMES.map((scheme) => scoreAndAssessScheme(scheme, query, extracted))
    .filter((item) => item.score > 12 || (query.trim().length === 0 && item.score > 0))
    .sort((a, b) => b.score - a.score);

  const results = (scored.length > 0 ? scored : VERIFIED_SCHEMES.slice(0, 4).map((s) => scoreAndAssessScheme(s, query, extracted))).slice(0, 6);

  const summaryByLang = {
    en: `Checked ${VERIFIED_SCHEMES.length} verified Central & Maharashtra government schemes. Results below are preliminary — please confirm final rules on the official portal.`,
    hi: `${VERIFIED_SCHEMES.length} सत्यापित केंद्र व महाराष्ट्र योजनाओं से मिलान किया गया है। नीचे दिए गए परिणाम प्रारंभिक हैं — अंतिम पुष्टि आधिकारिक पोर्टल पर करें।`,
    mr: `${VERIFIED_SCHEMES.length} पडताळलेल्या केंद्र व महाराष्ट्र योजनांशी जुळवणी केली आहे. खालील निकाल प्राथमिक आहेत — अंतिम खात्री अधिकृत पोर्टलवर करा.`,
  };

  return {
    mode: 'demo',
    language,
    summary: summaryByLang[language] || summaryByLang.en,
    extractedProfile: extracted,
    missingInformation: missingInfo,
    recommendations: results.map((r) => ({
      schemeId: r.scheme.schemeId,
      scheme: r.scheme,
      status: r.status,
      matchReason: r.matchReason,
      missingInformation: r.missingInformation,
    })),
  };
}

export function localCheckEligibility(scheme, answers = {}) {
  const satisfied = [];
  const notSatisfied = [];
  const missing = [];

  for (const q of scheme.eligibilityQuestions || []) {
    const val = answers[q.id];
    if (val === undefined || val === '' || val === null) {
      missing.push(q.label);
      continue;
    }

    if (q.type === 'boolean') {
      const boolVal = val === true || val === 'yes' || val === 'true';
      const expected = q.expectFalse ? false : true;
      if (boolVal === expected) {
        satisfied.push(q.label);
      } else {
        notSatisfied.push(q.label);
      }
    } else if (q.type === 'number') {
      const num = Number(val);
      const minOk = q.min === undefined || num >= q.min;
      const maxOk = q.max === undefined || num <= q.max;
      if (minOk && maxOk) {
        satisfied.push(`${q.label} (entered: ${num.toLocaleString('en-IN')})`);
      } else {
        notSatisfied.push(
          `${q.label} (entered: ${num.toLocaleString('en-IN')}; guideline: ${q.min ?? 0}–${q.max !== undefined ? q.max.toLocaleString('en-IN') : 'no upper limit'})`
        );
      }
    }
  }

  let status = 'More Information Required';
  let explanation = '';

  if (notSatisfied.length > 0) {
    status = 'Likely Not Eligible';
    explanation = `Based on your responses, ${notSatisfied.length} key guideline condition(s) appear unmet. Please double-check official exceptions and latest Government Resolutions on ${scheme.officialSourceUrl}.`;
  } else if (missing.length > 0) {
    status = 'More Information Required';
    explanation = `You meet ${satisfied.length} checked condition(s), but ${missing.length} question(s) still need answers before completing a preliminary assessment.`;
  } else {
    status = 'Likely Eligible';
    explanation = `All ${satisfied.length} preliminary guideline checks were satisfied based on your inputs. Proceed to prepare documents and verify final eligibility on the official portal.`;
  }

  return {
    mode: 'demo',
    schemeId: scheme.schemeId,
    schemeName: scheme.name,
    status,
    satisfied,
    notSatisfied,
    missing,
    explanation,
    officialReference: scheme.officialSourceUrl,
    disclaimer:
      'This is a preliminary check only. Final eligibility is determined by the concerned government department.',
    checkedAt: new Date().toISOString(),
  };
}

export function localExplainScheme(scheme, language = 'en') {
  if (language === 'hi') {
    return {
      mode: 'demo',
      language,
      text: `**${scheme.name} — सरल भाषा में:**\n\n${scheme.descriptionHi || scheme.description}\n\n• **प्रमुख लाभ:** ${scheme.shortBenefit}\n• **कौन आवेदन कर सकता है:** ${scheme.targetBeneficiaries.join(', ')}\n• **ज़रूरी दस्तावेज़:** ${scheme.requiredDocuments.slice(0, 4).map((d) => d.name).join(', ')}\n• **कहाँ आवेदन करें:** आधिकारिक पोर्टल ${scheme.officialApplicationUrl}\n\n*नोट: अंतिम नियम और पात्रता संबंधित आधिकारिक वेबसाइट पर जांचें।*`,
    };
  }
  if (language === 'mr') {
    return {
      mode: 'demo',
      language,
      text: `**${scheme.name} — सोप्या भाषेत:**\n\n${scheme.descriptionMr || scheme.description}\n\n• **मुख्य लाभ:** ${scheme.shortBenefit}\n• **कोण अर्ज करू शकतो:** ${scheme.targetBeneficiaries.join(', ')}\n• **महत्त्वाची कागदपत्रे:** ${scheme.requiredDocuments.slice(0, 4).map((d) => d.name).join(', ')}\n• **कुठे अर्ज करावा:** अधिकृत पोर्टल ${scheme.officialApplicationUrl}\n\n*टीप: अंतिम नियम व पात्रता अधिकृत वेबसाइटवर तपासा.*`,
    };
  }
  return {
    mode: 'demo',
    language: 'en',
    text: `**${scheme.name} — Explained Simply:**\n\n${scheme.description}\n\n• **Main Benefit:** ${scheme.shortBenefit}\n• **Who It Helps:** ${scheme.targetBeneficiaries.join(', ')}\n• **Key Documents:** ${scheme.requiredDocuments.slice(0, 4).map((d) => d.name).join(', ')}\n• **Official Portal:** ${scheme.officialApplicationUrl}\n\n*Note: Always confirm current rules and eligibility on the official portal.*`,
  };
}

function detectLocalIntent(message = '') {
  const cleaned = maskSensitiveNumbers(message)
    .toLowerCase()
    .replace(/[!.,?।:;'"()[\]{}]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return 'greeting';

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

const LOCAL_REPLIES = {
  greeting: {
    en: 'Hello! I am Saathi. I can help you find Central and Maharashtra government schemes, check documents, and guide you on how to apply.\n\nTell me a little about what you need — for example: scholarships, farmer support, women’s schemes, housing, health cover, or business loans.',
    hi: 'नमस्ते! मैं Saathi हूँ। मैं केंद्र और महाराष्ट्र सरकार की योजनाएँ खोजने, दस्तावेज़ जानने और आवेदन प्रक्रिया समझने में आपकी मदद कर सकता हूँ।\n\nबताएं आपको किस बारे में मदद चाहिए — छात्रवृत्ति, किसान सहायता, महिला योजनाएँ, आवास, स्वास्थ्य बीमा या व्यवसाय ऋण?',
    mr: 'नमस्कार! मी Saathi आहे. केंद्र व महाराष्ट्र शासनाच्या योजना शोधणे, कागदपत्रे समजणे आणि अर्ज प्रक्रियेत मी तुमची मदत करू शकतो.\n\nतुम्हाला कशाबद्दल माहिती हवी आहे — शिष्यवृत्ती, शेतकरी मदत, महिला योजना, घरकुल, आरोग्य विमा की व्यवसाय कर्ज?',
  },
  thanks: {
    en: 'You are very welcome! Let me know if you want to check another scheme, eligibility details, or required documents.',
    hi: 'आपका बहुत स्वागत है! किसी और योजना, पात्रता या दस्तावेज़ों के बारे में पूछना हो तो ज़रूर बताएं।',
    mr: 'तुमचे खूप स्वागत आहे! दुसऱ्या कोणत्याही योजनेबद्दल, पात्रतेबद्दल किंवा कागदपत्रांबद्दल विचारायचे असल्यास नक्की सांगा.',
  },
  bye: {
    en: 'Goodbye! Whenever you apply, always use official government portals only. Feel free to come back anytime.',
    hi: 'अलविदा! आवेदन करते समय हमेशा केवल आधिकारिक सरकारी पोर्टल का उपयोग करें। कभी भी फिर से पूछें।',
    mr: 'पुन्हा भेटूया! अर्ज करताना नेहमी केवळ अधिकृत सरकारी पोर्टलच वापरा. कधीही पुन्हा विचारा.',
  },
  help: {
    en: 'I can help you with:\n• **Finding schemes** (e.g., "scholarships for engineering students in Maharashtra")\n• **Documents needed** (e.g., "documents for income certificate")\n• **How to apply** with official portal links\n\nJust type your question in English, हिंदी, or मराठी!',
    hi: 'मैं आपकी इन बातों में मदद कर सकता हूँ:\n• **योजनाएँ खोजना** (जैसे: "छात्रों के लिए छात्रवृत्ति")\n• **ज़रूरी दस्तावेज़** (जैसे: "आय प्रमाण पत्र के दस्तावेज़")\n• **आवेदन प्रक्रिया** और आधिकारिक पोर्टल लिंक\n\nअपना सवाल हिंदी, अंग्रेज़ी या मराठी में लिखें!',
    mr: 'मी तुम्हाला यात मदत करू शकतो:\n• **योजना शोधणे** (उदा.: "अभियांत्रिकी विद्यार्थ्यांसाठी शिष्यवृत्ती")\n• **आवश्यक कागदपत्रे** (उदा.: "उत्पन्नाच्या दाखल्याची कागदपत्रे")\n• **अर्ज प्रक्रिया** आणि अधिकृत पोर्टल लिंक\n\nतुमचा प्रश्न मराठी, हिंदी किंवा इंग्रजीत लिहा!',
  },
  clarify: {
    en: 'I did not find an exact scheme match for that message yet. Could you tell me a bit more — for example, are you looking for **education scholarships**, **farmer support**, **women’s schemes**, **housing**, **healthcare**, or **business/employment loans**?',
    hi: 'मुझे इस संदेश से जुड़ी कोई सटीक योजना नहीं मिली। थोड़ा और बताएं — क्या आप **छात्रवृत्ति**, **किसान सहायता**, **महिला योजनाएँ**, **आवास**, **स्वास्थ्य बीमा** या **व्यवसाय ऋण** के बारे में जानना चाहते हैं?',
    mr: 'या संदेशाशी जुळणारी अचूक योजना अजून सापडली नाही. थोडे अधिक सांगा — तुम्हाला **शिष्यवृत्ती**, **शेतकरी मदत**, **महिला योजना**, **घरकुल**, **आरोग्य विमा** की **व्यवसाय कर्जा**बद्दल माहिती हवी आहे?',
  },
};

export function localChatRespond(message = '', language = 'en') {
  const intent = detectLocalIntent(message);
  if (intent !== 'scheme_query') {
    return {
      mode: 'demo',
      reply: LOCAL_REPLIES[intent]?.[language] || LOCAL_REPLIES[intent]?.en || LOCAL_REPLIES.greeting.en,
      sources: [],
    };
  }

  const text = maskSensitiveNumbers(message).toLowerCase();

  // Specific FAQ: income / domicile certificate documents
  if (/(income certificate|आय प्रमाण|उत्पन्नाचा दाखला)/i.test(text)) {
    const replies = {
      en: 'To obtain an **Income Certificate** in Maharashtra (via **Aaple Sarkar** / Setu Kendra / Tehsildar Office), you typically need:\n\n• Identity proof (Aadhaar Card / Voter ID)\n• Address proof (Ration Card / Electricity Bill)\n• Proof of income (Talathi report / Salary slips / Form 16 / Self-declaration)\n• Passport-size photograph\n\nOfficial portal: https://aaplesarkar.mahaonline.gov.in',
      hi: '**आय प्रमाण पत्र** बनवाने के लिए (महाराष्ट्र में **आपले सरकार** / सेतु केंद्र / तहसीलदार कार्यालय) सामान्यतः ये दस्तावेज़ लगते हैं:\n\n• पहचान प्रमाण (आधार कार्ड / वोटर आईडी)\n• पता प्रमाण (राशन कार्ड / बिजली बिल)\n• आय का प्रमाण (तलाठी रिपोर्ट / वेतन पर्ची / स्व-घोषणा पत्र)\n• पासपोर्ट आकार का फोटो\n\nआधिकारिक पोर्टल: https://aaplesarkar.mahaonline.gov.in',
      mr: '**उत्पन्नाचा दाखला** काढण्यासाठी (महाराष्ट्रात **आपले सरकार** / सेतू केंद्र / तहसीलदार कार्यालय) साधारणपणे पुढील कागदपत्रे लागतात:\n\n• ओळखपत्र (आधार कार्ड / मतदान ओळखपत्र)\n• पत्त्याचा पुरावा (रेशन कार्ड / वीज बिल)\n• उत्पन्नाचा पुरावा (तलाठी अहवाल / पगार स्लिप / स्वयंघोषणापत्र)\n• पासपोर्ट फोटो\n\nअधिकृत पोर्टल: https://aaplesarkar.mahaonline.gov.in',
    };
    return { mode: 'demo', reply: replies[language] || replies.en, sources: [{ name: 'Aaple Sarkar Portal', url: 'https://aaplesarkar.mahaonline.gov.in' }] };
  }

  if (/(domicile certificate|निवास प्रमाण|अधिवास|डोमिसाईल)/i.test(text)) {
    const replies = {
      en: 'To obtain a **Domicile Certificate** in Maharashtra (via **Aaple Sarkar** / Setu Kendra), you typically need:\n\n• Identity & age proof (Birth Certificate / School Leaving Certificate / Aadhaar)\n• Residence proof (Ration Card / Electricity Bill / Tax receipt)\n• Self-declaration & passport-size photo\n\nOfficial portal: https://aaplesarkar.mahaonline.gov.in',
      hi: '**निवास / डोमिसाइल प्रमाण पत्र** के लिए (महाराष्ट्र में आपले सरकार / सेतु केंद्र) सामान्यतः जन्म/स्कूल छोड़ने का प्रमाण पत्र, पहचान पत्र, निवास प्रमाण (राशन कार्ड / बिजली बिल), स्व-घोषणा और फोटो लगता है।\n\nआधिकारिक पोर्टल: https://aaplesarkar.mahaonline.gov.in',
      mr: '**अधिवास (डोमिसाईल) दाखल्या**साठी (आपले सरकार / सेतू केंद्र) साधारणपणे जन्म दाखला/शाळा सोडल्याचा दाखला, ओळखपत्र, रहिवाशी पुरावा (रेशन कार्ड / वीज बिल), स्वयंघोषणापत्र आणि फोटो लागतो.\n\nअधिकृत पोर्टल: https://aaplesarkar.mahaonline.gov.in',
    };
    return { mode: 'demo', reply: replies[language] || replies.en, sources: [{ name: 'Aaple Sarkar Portal', url: 'https://aaplesarkar.mahaonline.gov.in' }] };
  }

  // Strict threshold retrieval (no blind fallback dumping first 4 schemes!)
  const { extracted } = extractProfileSignals(message, {});
  const scored = VERIFIED_SCHEMES.map((scheme) => scoreAndAssessScheme(scheme, message, extracted))
    .filter((item) => item.score > 12)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (scored.length === 0) {
    return {
      mode: 'demo',
      reply: LOCAL_REPLIES.clarify[language] || LOCAL_REPLIES.clarify.en,
      sources: [],
    };
  }

  const header =
    language === 'hi'
      ? 'आपके प्रश्न से जुड़ी कुछ प्रमुख योजनाएँ:'
      : language === 'mr'
        ? 'तुमच्या प्रश्नाशी संबंधित काही प्रमुख योजना:'
        : 'Here are the most relevant government schemes for your question:';

  const footer =
    language === 'hi'
      ? '\n\n*यह प्रारंभिक जानकारी है — अंतिम पात्रता हमेशा संबंधित आधिकारिक सरकारी पोर्टल पर जांचें।*'
      : language === 'mr'
        ? '\n\n*ही प्राथमिक माहिती आहे — अंतिम पात्रता नेहमी अधिकृत सरकारी पोर्टलवर तपासा.*'
        : '\n\n*Preliminary guidance only — final eligibility is decided by the concerned government department.*';

  const body = scored
    .map(
      (r, idx) =>
        `\n\n**${idx + 1}. ${r.scheme.name}** (${r.scheme.governmentLevel})\n• ${r.scheme.shortBenefit}\n• Official link: ${r.scheme.officialApplicationUrl}`
    )
    .join('');

  return {
    mode: 'demo',
    reply: `${header}${body}${footer}`,
    sources: scored.map((r) => ({ name: r.scheme.name, url: r.scheme.officialApplicationUrl, schemeId: r.scheme.schemeId })),
  };
}
