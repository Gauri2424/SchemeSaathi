/**
 * Deterministic rule-based eligibility assessment engine.
 * Never fabricates confidence scores or guarantees approval.
 */
function evaluateEligibility(scheme, answers = {}) {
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
      if (boolVal === expected) satisfied.push(q.label);
      else notSatisfied.push(q.label);
    } else if (q.type === 'number') {
      const num = Number(val);
      if (!Number.isFinite(num)) {
        missing.push(q.label);
        continue;
      }
      const minOk = q.min === undefined || num >= q.min;
      const maxOk = q.max === undefined || num <= q.max;
      if (minOk && maxOk) {
        satisfied.push(`${q.label} (entered: ${num.toLocaleString('en-IN')})`);
      } else {
        notSatisfied.push(
          `${q.label} (entered: ${num.toLocaleString('en-IN')}; guideline: ${q.min ?? 0}–${
            q.max !== undefined ? q.max.toLocaleString('en-IN') : 'no upper limit'
          })`
        );
      }
    }
  }

  let status = 'More Information Required';
  let explanation = '';

  if (notSatisfied.length > 0) {
    status = 'Likely Not Eligible';
    explanation = `Based on your answers, ${notSatisfied.length} key guideline condition(s) appear unmet. Please verify official exceptions on ${scheme.officialSourceUrl}.`;
  } else if (missing.length > 0) {
    status = 'More Information Required';
    explanation = `You satisfy ${satisfied.length} checked condition(s), but ${missing.length} question(s) still require confirmation.`;
  } else {
    status = 'Likely Eligible';
    explanation = `All ${satisfied.length} preliminary checks were satisfied based on your inputs. Proceed to prepare documents and verify final eligibility on the official portal.`;
  }

  return {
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

module.exports = { evaluateEligibility };
