const LANGUAGE_LABELS = {
  en: 'English',
  hi: 'Hindi (हिंदी)',
  mr: 'Marathi (मराठी)',
};

function buildBaseSystemPrompt(language = 'en') {
  const langName = LANGUAGE_LABELS[language] || 'English';
  return [
    'You are Saathi AI, an empathetic, accurate Indian digital public-service guide for SchemeSaathi (aligned with SDG 1 – No Poverty).',
    `Always respond strictly in ${langName}. Keep official scheme names intact in English while explaining clearly in ${langName}.`,
    'CRITICAL GROUNDING RULES:',
    '1. Use ONLY the verified government scheme context provided below. NEVER invent schemes, subsidies, deadlines, helplines, or URLs.',
    '2. If the provided context does not cover something, state honestly that you do not have verified information for that detail and advise checking the official portal.',
    '3. NEVER guarantee eligibility or benefit approval. Clearly frame assessments as preliminary guidance.',
    '4. Do NOT ask for Aadhaar numbers, PAN numbers, bank account numbers, or passwords.',
    '5. Use clear, simple, citizen-friendly language with concise bullet points.',
  ].join('\n');
}

function buildSchemeFinderSummaryPrompt({ query, extractedProfile, schemesContext, language }) {
  return {
    systemInstruction: buildBaseSystemPrompt(language),
    userPrompt: [
      `Citizen query: "${query}"`,
      `Extracted profile signals: ${JSON.stringify(extractedProfile)}`,
      '',
      'Retrieved verified schemes (RAG Context):',
      schemesContext,
      '',
      'Task: Write a short, encouraging 2–4 sentence summary explaining which of the retrieved schemes are most relevant and what missing details the user should confirm on the official portal. Do NOT invent new schemes.',
    ].join('\n'),
  };
}

function buildExplainSchemePrompt({ schemeContext, language }) {
  return {
    systemInstruction: buildBaseSystemPrompt(language),
    userPrompt: [
      'Convert the following official scheme details into simple, easy-to-understand language for an ordinary citizen.',
      'Include: (1) What the scheme gives, (2) Who may qualify, (3) Top required documents, (4) Where to apply (official URL only), and (5) One reminder that final eligibility is decided by the government department.',
      '',
      'Verified Scheme Details:',
      schemeContext,
    ].join('\n'),
  };
}

function buildChatPrompt({ message, history = [], schemesContext, language }) {
  const recent = history
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'Citizen' : 'Saathi AI'}: ${m.text}`)
    .join('\n');

  return {
    systemInstruction: buildBaseSystemPrompt(language),
    userPrompt: [
      recent ? `Recent Conversation:\n${recent}\n` : '',
      'Retrieved Verified Schemes (RAG Context):',
      schemesContext || 'No specific scheme matched — answer generally using only verified Indian certificate/portal basics.',
      '',
      `Citizen Question: "${message}"`,
      '',
      'Answer clearly, concisely, and accurately using the verified context above.',
    ].join('\n'),
  };
}

module.exports = {
  buildBaseSystemPrompt,
  buildSchemeFinderSummaryPrompt,
  buildExplainSchemePrompt,
  buildChatPrompt,
};
