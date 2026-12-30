const { generateWithGemini } = require('./geminiClient');
const { detectChatIntent, retrieveRelevantSchemes, formatSchemeContext } = require('./ragService');
const {
  buildSchemeFinderSummaryPrompt,
  buildExplainSchemePrompt,
  buildChatPrompt,
} = require('./prompts');

const CONVERSATIONAL_REPLIES = {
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

async function findSchemesWithAI({ schemes, query, profile, language = 'en' }) {
  const { extracted, missingInfo, selected } = retrieveRelevantSchemes(schemes, query, profile, 6);
  const schemesContext = selected.map((r) => formatSchemeContext(r.scheme)).join('\n\n---\n\n');

  const prompt = buildSchemeFinderSummaryPrompt({
    query,
    extractedProfile: extracted,
    schemesContext,
    language,
  });

  const aiSummary = await generateWithGemini({ ...prompt, maxOutputTokens: 320 });

  const fallbackSummaries = {
    en: `Checked ${schemes.length} verified Central & Maharashtra government schemes. Preliminary matches are listed below — always confirm final rules on the official portal.`,
    hi: `${schemes.length} सत्यापित केंद्र व महाराष्ट्र योजनाओं का मिलान किया गया है। नीचे प्रारंभिक सुझाव हैं — अंतिम पुष्टि आधिकारिक पोर्टल पर करें।`,
    mr: `${schemes.length} पडताळलेल्या केंद्र व महाराष्ट्र योजनांशी जुळवणी केली आहे. खालील शिफारसी प्राथमिक आहेत — अंतिम खात्री अधिकृत पोर्टलवर करा.`,
  };

  return {
    mode: aiSummary ? 'live' : 'demo',
    language,
    summary: aiSummary || fallbackSummaries[language] || fallbackSummaries.en,
    extractedProfile: extracted,
    missingInformation: missingInfo,
    recommendations: selected.map((r) => ({
      schemeId: r.scheme.schemeId,
      scheme: r.scheme,
      status: r.status,
      matchReason: r.matchReason,
      missingInformation: r.missingInformation,
    })),
  };
}

async function explainSchemeWithAI({ scheme, language = 'en' }) {
  const prompt = buildExplainSchemePrompt({
    schemeContext: formatSchemeContext(scheme),
    language,
  });

  const aiText = await generateWithGemini({ ...prompt, maxOutputTokens: 500 });

  if (aiText) {
    return { mode: 'live', language, text: aiText };
  }

  const fallback =
    language === 'hi'
      ? `${scheme.name} — सरल भाषा में:\n\n${scheme.descriptionHi || scheme.description}\n\n• प्रमुख लाभ: ${scheme.shortBenefit}\n• मुख्य दस्तावेज़: ${(scheme.requiredDocuments || []).slice(0, 4).map((d) => d.name).join(', ')}\n• आधिकारिक पोर्टल: ${scheme.officialApplicationUrl}\n\n(अंतिम नियम आधिकारिक पोर्टल पर जांचें।)`
      : language === 'mr'
        ? `${scheme.name} — सोप्या भाषेत:\n\n${scheme.descriptionMr || scheme.description}\n\n• मुख्य लाभ: ${scheme.shortBenefit}\n• महत्त्वाची कागदपत्रे: ${(scheme.requiredDocuments || []).slice(0, 4).map((d) => d.name).join(', ')}\n• अधिकृत पोर्टल: ${scheme.officialApplicationUrl}\n\n(अंतिम नियम अधिकृत पोर्टलवर तपासा.)`
        : `${scheme.name} — Explained Simply:\n\n${scheme.description}\n\n• Main Benefit: ${scheme.shortBenefit}\n• Key Documents: ${(scheme.requiredDocuments || []).slice(0, 4).map((d) => d.name).join(', ')}\n• Official Portal: ${scheme.officialApplicationUrl}\n\n(Always verify final guidelines on the official portal.)`;

  return { mode: 'demo', language, text: fallback };
}

async function chatWithAI({ schemes, message, history = [], language = 'en' }) {
  // 1. Intent routing: handle greetings, thanks, bye, and help WITHOUT dumping schemes!
  const intent = detectChatIntent(message);
  if (intent !== 'scheme_query') {
    const reply = CONVERSATIONAL_REPLIES[intent]?.[language] || CONVERSATIONAL_REPLIES[intent]?.en || CONVERSATIONAL_REPLIES.greeting.en;
    return { mode: 'live', reply, sources: [] };
  }

  // 2. Specific certificate FAQ (income / domicile)
  if (/(income certificate|आय प्रमाण|उत्पन्नाचा दाखला)/i.test(message)) {
    const replies = {
      en: 'To obtain an **Income Certificate** in Maharashtra (via Aaple Sarkar / Setu Kendra / Tehsildar Office), you typically need:\n• Identity proof (Aadhaar / Voter ID)\n• Address proof (Ration Card / Electricity Bill)\n• Income proof (Talathi report / Salary slips / Form 16 / Self-declaration)\n• Passport-size photo\n\nOfficial portal: https://aaplesarkar.mahaonline.gov.in',
      hi: '**आय प्रमाण पत्र** बनवाने के लिए (आपले सरकार / सेतु केंद्र / तहसीलदार कार्यालय) सामान्यतः आधार कार्ड, पता प्रमाण, आय प्रमाण/स्व-घोषणा और पासपोर्ट फोटो चाहिए।\n\nआधिकारिक पोर्टल: https://aaplesarkar.mahaonline.gov.in',
      mr: '**उत्पन्नाचा दाखला** काढण्यासाठी (आपले सरकार / सेतू केंद्र / तहसीलदार कार्यालय) साधारणपणे ओळखपत्र, पत्त्याचा पुरावा, उत्पन्नाचा पुरावा/स्वयंघोषणापत्र आणि पासपोर्ट फोटो लागतो.\n\nअधिकृत पोर्टल: https://aaplesarkar.mahaonline.gov.in',
    };
    return {
      mode: 'demo',
      reply: replies[language] || replies.en,
      sources: [{ name: 'Aaple Sarkar Portal', url: 'https://aaplesarkar.mahaonline.gov.in' }],
    };
  }

  if (/(domicile certificate|निवास प्रमाण|अधिवास|डोमिसाईल)/i.test(message)) {
    const replies = {
      en: 'To obtain a **Domicile Certificate** in Maharashtra (via Aaple Sarkar / Setu Kendra), you typically need:\n• Identity & age proof (Birth Certificate / School Leaving Certificate / Aadhaar)\n• Residence proof (Ration Card / Electricity Bill / Tax receipt for required years)\n• Self-declaration & passport-size photo\n\nOfficial portal: https://aaplesarkar.mahaonline.gov.in',
      hi: '**निवास / डोमिसाइल प्रमाण पत्र** के लिए (महाराष्ट्र में आपले सरकार / सेतु केंद्र) सामान्यतः जन्म/स्कूल छोड़ने का प्रमाण पत्र, पहचान पत्र, निवास प्रमाण (राशन कार्ड / बिजली बिल), स्व-घोषणा और फोटो लगता है।\n\nआधिकारिक पोर्टल: https://aaplesarkar.mahaonline.gov.in',
      mr: '**अधिवास (डोमिसाईल) दाखल्या**साठी (आपले सरकार / सेतू केंद्र) साधारणपणे जन्म दाखला/शाळा सोडल्याचा दाखला, ओळखपत्र, रहिवाशी पुरावा (रेशन कार्ड / वीज बिल), स्वयंघोषणापत्र आणि फोटो लागतो.\n\nअधिकृत पोर्टल: https://aaplesarkar.mahaonline.gov.in',
    };
    return {
      mode: 'demo',
      reply: replies[language] || replies.en,
      sources: [{ name: 'Aaple Sarkar Portal', url: 'https://aaplesarkar.mahaonline.gov.in' }],
    };
  }

  // 3. Retrieval with score threshold gate (allowFallback: false — NEVER attach random schemes!)
  const { selected } = retrieveRelevantSchemes(schemes, message, {}, 3, { allowFallback: false });
  const schemesContext = selected.map((r) => formatSchemeContext(r.scheme)).join('\n\n---\n\n');

  const prompt = buildChatPrompt({ message, history, schemesContext, language });
  const aiReply = await generateWithGemini({ ...prompt, maxOutputTokens: 650 });

  const sources = selected.map((r) => ({
    name: r.scheme.name,
    url: r.scheme.officialApplicationUrl,
    schemeId: r.scheme.schemeId,
  }));

  if (aiReply) {
    return { mode: 'live', reply: aiReply, sources };
  }

  // 4. Clean fallback when nothing matched or Gemini is unreachable
  if (selected.length === 0) {
    return {
      mode: 'demo',
      reply: CONVERSATIONAL_REPLIES.clarify[language] || CONVERSATIONAL_REPLIES.clarify.en,
      sources: [],
    };
  }

  const header =
    language === 'hi'
      ? 'आपके प्रश्न से संबंधित प्रमुख योजनाएँ:'
      : language === 'mr'
        ? 'तुमच्या प्रश्नाशी संबंधित प्रमुख योजना:'
        : 'Here are the most relevant government schemes for your question:';

  const body = selected
    .map((r, i) => `\n\n**${i + 1}. ${r.scheme.name}** (${r.scheme.governmentLevel})\n• ${r.scheme.shortBenefit}\n• Official Portal: ${r.scheme.officialApplicationUrl}`)
    .join('');

  const note =
    language === 'hi'
      ? '\n\n(प्रारंभिक जानकारी — अंतिम पात्रता आधिकारिक पोर्टल पर जांचें।)'
      : language === 'mr'
        ? '\n\n(प्राथमिक माहिती — अंतिम पात्रता अधिकृत पोर्टलवर तपासा.)'
        : '\n\n(Preliminary guidance only — confirm final rules on official portals.)';

  return { mode: 'demo', reply: `${header}${body}${note}`, sources };
}

module.exports = { findSchemesWithAI, explainSchemeWithAI, chatWithAI };
