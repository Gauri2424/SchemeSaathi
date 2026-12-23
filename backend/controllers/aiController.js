const { getAllSchemes, getSchemeById } = require('../services/schemeRepository');
const { findSchemesWithAI, explainSchemeWithAI, chatWithAI } = require('../services/ai/aiOrchestrator');
const { evaluateEligibility } = require('../services/eligibilityService');
const EligibilityAssessment = require('../models/EligibilityAssessment');
const ChatHistory = require('../models/ChatHistory');
const { isDbConnected } = require('../config/db');
const { cleanString, normalizeLanguage, sanitizeProfile } = require('../utils/sanitize');

async function findSchemes(req, res, next) {
  try {
    const query = cleanString(req.body.query || '', 1500);
    const language = normalizeLanguage(req.body.language);
    const profile = sanitizeProfile(req.body.profile);

    if (!query && Object.keys(profile).length === 0) {
      return res.status(400).json({ message: 'Provide a description or at least one profile field.' });
    }

    const schemes = await getAllSchemes();
    const result = await findSchemesWithAI({ schemes, query, profile, language });
    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

async function checkEligibility(req, res, next) {
  try {
    const schemeId = cleanString(req.body.schemeId || '', 60);
    const answers = req.body.answers && typeof req.body.answers === 'object' ? req.body.answers : {};
    const scheme = await getSchemeById(schemeId);

    if (!scheme) {
      return res.status(404).json({ message: 'Scheme not found.' });
    }

    const assessment = evaluateEligibility(scheme, answers);

    if (isDbConnected()) {
      await EligibilityAssessment.create({
        userId: req.user?.id || null,
        schemeId: assessment.schemeId,
        schemeName: assessment.schemeName,
        status: assessment.status,
        answers,
        satisfied: assessment.satisfied,
        notSatisfied: assessment.notSatisfied,
        missing: assessment.missing,
        explanation: assessment.explanation,
        officialReference: assessment.officialReference,
      }).catch(() => {});
    }

    return res.json(assessment);
  } catch (err) {
    return next(err);
  }
}

async function explainScheme(req, res, next) {
  try {
    const schemeId = cleanString(req.body.schemeId || '', 60);
    const language = normalizeLanguage(req.body.language);
    const scheme = await getSchemeById(schemeId);

    if (!scheme) {
      return res.status(404).json({ message: 'Scheme not found.' });
    }

    const result = await explainSchemeWithAI({ scheme, language });
    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

async function chat(req, res, next) {
  try {
    const message = cleanString(req.body.message || '', 1200);
    const language = normalizeLanguage(req.body.language);
    const history = Array.isArray(req.body.history)
      ? req.body.history.slice(-8).map((m) => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          text: cleanString(m.text || '', 600),
        }))
      : [];

    if (!message) {
      return res.status(400).json({ message: 'Message cannot be empty.' });
    }

    const schemes = await getAllSchemes();
    const result = await chatWithAI({ schemes, message, history, language });

    if (isDbConnected()) {
      const userId = req.user?.id || null;
      await ChatHistory.insertMany([
        { userId, role: 'user', message, language, mode: result.mode },
        { userId, role: 'assistant', message: result.reply, language, mode: result.mode, sources: result.sources },
      ]).catch(() => {});
    }

    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

module.exports = { findSchemes, checkEligibility, explainScheme, chat };
