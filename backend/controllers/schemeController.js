const { getAllSchemes, getSchemeById } = require('../services/schemeRepository');
const { cleanString } = require('../utils/sanitize');

async function listSchemes(req, res, next) {
  try {
    const schemes = await getAllSchemes();
    const q = cleanString(req.query.q || '', 120).toLowerCase();
    const level = cleanString(req.query.level || '', 40);
    const category = cleanString(req.query.category || '', 60);

    const filtered = schemes.filter((s) => {
      if (level && level !== 'All' && s.governmentLevel !== level) return false;
      if (category && category !== 'All' && s.category !== category) return false;
      if (!q) return true;
      const hay = [
        s.name,
        s.category,
        s.department,
        s.description,
        s.shortBenefit,
        ...(s.targetBeneficiaries || []),
        ...(s.tags || []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    return res.json({ count: filtered.length, schemes: filtered });
  } catch (err) {
    return next(err);
  }
}

async function getCategories(_req, res, next) {
  try {
    const schemes = await getAllSchemes();
    const counts = {};
    for (const s of schemes) {
      counts[s.category] = (counts[s.category] || 0) + 1;
    }
    const categories = Object.entries(counts).map(([name, count]) => ({ name, count }));
    return res.json({ categories });
  } catch (err) {
    return next(err);
  }
}

async function getScheme(req, res, next) {
  try {
    const scheme = await getSchemeById(cleanString(req.params.id, 60));
    if (!scheme) {
      return res.status(404).json({ message: 'Scheme not found.' });
    }
    return res.json({ scheme });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listSchemes, getCategories, getScheme };
