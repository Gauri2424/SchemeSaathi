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
    en: `Analyzed ${VERIFIED_SCHEMES.length} verified Central & Maharashtra government schemes using Demo Mode RAG matching. Results below are preliminary and should be confirmed on the respective official portals.`,
    hi: `डेमो मोड में ${VERIFIED_SCHEMES.length} सत्यापित केंद्र व महाराष्ट्र योजनाओं से मिलान किया गया है। नीचे दिए गए परिणाम प्रारंभिक हैं — अंतिम पुष्टि आधिकारिक पोर्टल पर करें।`,
    mr: `डेमो मोडमध्ये ${VERIFIED_SCHEMES.length} पडताळलेल्या केंद्र व महाराष्ट्र योजनांशी जुळवणी केली आहे. खालील निकाल प्राथमिक आहेत — अंतिम खात्री अधिकृत पोर्टलवर करा.`,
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
      'This is an AI-assisted preliminary assessment. Final eligibility is determined by the concerned government department.',
    checkedAt: new Date().toISOString(),
  };
}

export function localExplainScheme(scheme, language = 'en') {
  if (language === 'hi') {
    return {
      mode: 'demo',
      language,
      text: `**${scheme.name} — सरल भाषा में:**\n\n${scheme.descriptionHi || scheme.description}\n\n• **प्रमुख लाभ:** ${scheme.shortBenefit}\n• **कौन आवेदन कर सकता है:** ${scheme.targetBeneficiaries.join(', ')}\n• **ज़रूरी दस्तावेज़:** ${scheme.requiredDocuments.slice(0, 4).map((d) => d.name).join(', ')}\n• **कहाँ आवेदन करें:** आधिकारिक पोर्टल ${scheme.officialApplicationUrl}\n\n*नोट: यह डेमो मोड में तैयार सरल सारांश है। अंतिम नियम आधिकारिक वेबसाइट पर सत्यापित करें।*`,
    };
  }
  if (language === 'mr') {
    return {
      mode: 'demo',
      language,
      text: `**${scheme.name} — सोप्या भाषेत:**\n\n${scheme.descriptionMr || scheme.description}\n\n• **मुख्य लाभ:** ${scheme.shortBenefit}\n• **कोण अर्ज करू शकतो:** ${scheme.targetBeneficiaries.join(', ')}\n• **महत्त्वाची कागदपत्रे:** ${scheme.requiredDocuments.slice(0, 4).map((d) => d.name).join(', ')}\n• **कुठे अर्ज करावा:** अधिकृत पोर्टल ${scheme.officialApplicationUrl}\n\n*टीप: हा डेमो मोडमधील सोपा सारांश आहे. अंतिम नियम अधिकृत वेबसाइटवर तपासा.*`,
    };
  }
  return {
    mode: 'demo',
    language: 'en',
    text: `**${scheme.name} — Explained Simply:**\n\n${scheme.description}\n\n• **Main Benefit:** ${scheme.shortBenefit}\n• **Who It Helps:** ${scheme.targetBeneficiaries.join(', ')}\n• **Key Documents:** ${scheme.requiredDocuments.slice(0, 4).map((d) => d.name).join(', ')}\n• **Official Portal:** ${scheme.officialApplicationUrl}\n\n*Note: Prepared in Demo Mode from verified guidelines. Always confirm current rules on the official portal.*`,
  };
}

export function localChatRespond(message = '', language = 'en') {
  const text = maskSensitiveNumbers(message).toLowerCase();

  // Specific FAQ: income certificate documents
  if (/(income certificate|आय प्रमाण|उत्पन्नाचा दाखला)/i.test(text)) {
    const replies = {
      en: 'To obtain an **Income Certificate** in Maharashtra (commonly via **Aaple Sarkar** / Setu Kendra / Tehsildar Office), you typically need:\n\n1. Identity proof (Aadhaar Card / Voter ID)\n2. Address proof (Ration Card / Electricity Bill)\n3. Proof of income (Talathi report / Salary slips / Form 16 / Self-declaration affidavit)\n4. Passport-size photograph\n\nOfficial Maharashtra portal: https://aaplesarkar.mahaonline.gov.in\n\n*Confirm exact district checklists on Aaple Sarkar before visiting.*',
      hi: '**आय प्रमाण पत्र** बनवाने के लिए (महाराष्ट्र में **आपले सरकार** / सेतु केंद्र / तहसीलदार कार्यालय के माध्यम से) सामान्यतः ये दस्तावेज़ लगते हैं:\n\n1. पहचान प्रमाण (आधार कार्ड / वोटर आईडी)\n2. पता प्रमाण (राशन कार्ड / बिजली बिल)\n3. आय का प्रमाण (तलाठी रिपोर्ट / वेतन पर्ची / स्व-घोषणा पत्र)\n4. पासपोर्ट आकार का फोटो\n\nआधिकारिक पोर्टल: https://aaplesarkar.mahaonline.gov.in',
      mr: '**उत्पन्नाचा दाखला** काढण्यासाठी (महाराष्ट्रात **आपले सरकार** / सेतू केंद्र / तहसीलदार कार्यालय) साधारणपणे पुढील कागदपत्रे लागतात:\n\n1. ओळखपत्र (आधार कार्ड / मतदान ओळखपत्र)\n2. पत्त्याचा पुरावा (रेशन कार्ड / वीज बिल)\n3. उत्पन्नाचा पुरावा (तलाठी अहवाल / पगार स्लिप / स्वयंघोषणापत्र)\n4. पासपोर्ट फोटो\n\nअधिकृत पोर्टल: https://aaplesarkar.mahaonline.gov.in',
    };
    return { mode: 'demo', reply: replies[language] || replies.en, sources: [{ name: 'Aaple Sarkar Portal', url: 'https://aaplesarkar.mahaonline.gov.in' }] };
  }

  // Otherwise run RAG retrieval across verified schemes
  const { recommendations } = localFindSchemes({ query: message, language });
  const top = recommendations.slice(0, 3);

  const header =
    language === 'hi'
      ? 'सत्यापित डेटाबेस के आधार पर ये योजनाएँ आपके प्रश्न से जुड़ी हैं:'
      : language === 'mr'
        ? 'पडताळलेल्या माहितीच्या आधारे पुढील योजना तुमच्या प्रश्नाशी संबंधित आहेत:'
        : 'Based on our verified Central & Maharashtra scheme knowledge base, here are the most relevant schemes:';

  const footer =
    language === 'hi'
      ? '\n\n*यह डेमो मोड उत्तर है। अंतिम पात्रता और आवेदन हमेशा संबंधित आधिकारिक सरकारी पोर्टल पर सत्यापित करें।*'
      : language === 'mr'
        ? '\n\n*हे डेमो मोडमधील उत्तर आहे. अंतिम पात्रता व अर्ज नेहमी अधिकृत सरकारी पोर्टलवर तपासा.*'
        : '\n\n*Preliminary Demo Mode guidance only — final eligibility is decided by the concerned government department.*';

  const body = top
    .map(
      (r, idx) =>
        `\n\n**${idx + 1}. ${r.scheme.name}** (${r.scheme.governmentLevel})\n• ${r.scheme.shortBenefit}\n• Official link: ${r.scheme.officialApplicationUrl}`
    )
    .join('');

  return {
    mode: 'demo',
    reply: `${header}${body}${footer}`,
    sources: top.map((r) => ({ name: r.scheme.name, url: r.scheme.officialApplicationUrl, schemeId: r.scheme.schemeId })),
  };
}
