const { generateWithGemini } = require('./geminiClient');
const { retrieveRelevantSchemes, formatSchemeContext } = require('./ragService');
const {
  buildSchemeFinderSummaryPrompt,
  buildExplainSchemePrompt,
  buildChatPrompt,
} = require('./prompts');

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
    en: `Analyzed ${schemes.length} verified Central & Maharashtra government schemes using Demo Mode RAG matching. Preliminary recommendations are listed below — always confirm final rules on the official portal.`,
    hi: `डेमो मोड में ${schemes.length} सत्यापित केंद्र व महाराष्ट्र योजनाओं का मिलान किया गया है। नीचे प्रारंभिक सुझाव हैं — अंतिम पुष्टि आधिकारिक पोर्टल पर करें।`,
    mr: `डेमो मोडमध्ये ${schemes.length} पडताळलेल्या केंद्र व महाराष्ट्र योजनांशी जुळवणी केली आहे. खालील शिफारसी प्राथमिक आहेत — अंतिम खात्री अधिकृत पोर्टलवर करा.`,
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
      ? `${scheme.name} — सरल भाषा में:\n\n${scheme.descriptionHi || scheme.description}\n\n• प्रमुख लाभ: ${scheme.shortBenefit}\n• मुख्य दस्तावेज़: ${(scheme.requiredDocuments || []).slice(0, 4).map((d) => d.name).join(', ')}\n• आधिकारिक पोर्टल: ${scheme.officialApplicationUrl}\n\n(डेमो मोड सारांश — अंतिम नियम आधिकारिक पोर्टल पर जांचें।)`
      : language === 'mr'
        ? `${scheme.name} — सोप्या भाषेत:\n\n${scheme.descriptionMr || scheme.description}\n\n• मुख्य लाभ: ${scheme.shortBenefit}\n• महत्त्वाची कागदपत्रे: ${(scheme.requiredDocuments || []).slice(0, 4).map((d) => d.name).join(', ')}\n• अधिकृत पोर्टल: ${scheme.officialApplicationUrl}\n\n(डेमो मोड सारांश — अंतिम नियम अधिकृत पोर्टलवर तपासा.)`
        : `${scheme.name} — Explained Simply:\n\n${scheme.description}\n\n• Main Benefit: ${scheme.shortBenefit}\n• Key Documents: ${(scheme.requiredDocuments || []).slice(0, 4).map((d) => d.name).join(', ')}\n• Official Portal: ${scheme.officialApplicationUrl}\n\n(Demo Mode summary — always verify final guidelines on the official portal.)`;

  return { mode: 'demo', language, text: fallback };
}

async function chatWithAI({ schemes, message, history = [], language = 'en' }) {
  const { selected } = retrieveRelevantSchemes(schemes, message, {}, 3);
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

  // Transparent Demo Mode fallback using retrieved verified schemes
  if (/(income certificate|आय प्रमाण|उत्पन्नाचा दाखला)/i.test(message)) {
    const replies = {
      en: 'To obtain an Income Certificate in Maharashtra (via Aaple Sarkar / Setu Kendra / Tehsildar Office), you typically need:\n1. Identity proof (Aadhaar / Voter ID)\n2. Address proof (Ration Card / Electricity Bill)\n3. Income proof (Talathi report / Salary slips / Self-declaration)\n4. Passport-size photo\n\nOfficial portal: https://aaplesarkar.mahaonline.gov.in\n\n(Demo Mode response)',
      hi: 'आय प्रमाण पत्र बनवाने के लिए (आपले सरकार / सेतु केंद्र / तहसीलदार कार्यालय) सामान्यतः आधार कार्ड, पता प्रमाण, आय प्रमाण/स्व-घोषणा और फोटो चाहिए। पोर्टल: https://aaplesarkar.mahaonline.gov.in (डेमो मोड उत्तर)',
      mr: 'उत्पन्नाचा दाखला काढण्यासाठी (आपले सरकार / सेतू केंद्र / तहसीलदार कार्यालय) साधारणपणे ओळखपत्र, पत्त्याचा पुरावा, उत्पन्नाचा पुरावा/स्वयंघोषणापत्र आणि फोटो लागतो. पोर्टल: https://aaplesarkar.mahaonline.gov.in (डेमो मोड उत्तर)',
    };
    return {
      mode: 'demo',
      reply: replies[language] || replies.en,
      sources: [{ name: 'Aaple Sarkar Portal', url: 'https://aaplesarkar.mahaonline.gov.in' }],
    };
  }

  const header =
    language === 'hi'
      ? 'सत्यापित डेटाबेस के आधार पर आपके प्रश्न से संबंधित योजनाएँ:'
      : language === 'mr'
        ? 'पडताळलेल्या माहितीच्या आधारे संबंधित योजना:'
        : 'Based on our verified Central & Maharashtra scheme knowledge base, here are the most relevant schemes:';

  const body = selected
    .map((r, i) => `\n\n${i + 1}. ${r.scheme.name} (${r.scheme.governmentLevel})\n• ${r.scheme.shortBenefit}\n• Official Portal: ${r.scheme.officialApplicationUrl}`)
    .join('');

  const note =
    language === 'hi'
      ? '\n\n(डेमो मोड उत्तर — अंतिम पात्रता आधिकारिक पोर्टल पर जांचें।)'
      : language === 'mr'
        ? '\n\n(डेमो मोड उत्तर — अंतिम पात्रता अधिकृत पोर्टलवर तपासा.)'
        : '\n\n(Demo Mode response — preliminary guidance only; confirm on official portals.)';

  return { mode: 'demo', reply: `${header}${body}${note}`, sources };
}

module.exports = { findSchemesWithAI, explainSchemeWithAI, chatWithAI };
