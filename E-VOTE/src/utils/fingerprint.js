const crypto = require('crypto');

/**
 * Normalizes a fingerprint template string for consistent hashing/comparison.
 * IoT devices should send a stable base64-encoded minutiae template.
 */
const normalizeTemplate = (template) => {
  if (!template || typeof template !== 'string') {
    return '';
  }
  return template.trim().replace(/\s+/g, '');
};

/**
 * Creates a SHA-256 hash of the fingerprint template for storage.
 * Raw biometric data is never stored — only the hash.
 */
const hashFingerprint = (template) => {
  const normalized = normalizeTemplate(template);
  if (!normalized) {
    throw new Error('Invalid fingerprint template');
  }

  return crypto.createHash('sha256').update(normalized).digest('hex');
};

/**
 * Computes similarity score between two fingerprint templates.
 * Uses character-level Jaccard similarity on normalized templates.
 * Production IoT systems should replace this with hardware SDK match scores.
 */
const computeSimilarity = (templateA, templateB) => {
  const a = normalizeTemplate(templateA);
  const b = normalizeTemplate(templateB);

  if (!a || !b) return 0;
  if (a === b) return 1;

  const setA = new Set(a.split(''));
  const setB = new Set(b.split(''));

  let intersection = 0;
  for (const char of setA) {
    if (setB.has(char)) intersection += 1;
  }

  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
};

const getMatchThreshold = () => {
  const threshold = parseFloat(process.env.FINGERPRINT_MATCH_THRESHOLD || '0.85');
  return Number.isFinite(threshold) ? threshold : 0.85;
};

/**
 * Verifies a live scan against a stored fingerprint hash.
 * Re-hashes the live template and also checks similarity for tolerance.
 */
const verifyFingerprint = (liveTemplate, storedHash, referenceTemplate = null) => {
  const liveHash = hashFingerprint(liveTemplate);

  if (liveHash === storedHash) {
    return { matched: true, score: 1 };
  }

  if (referenceTemplate) {
    const score = computeSimilarity(liveTemplate, referenceTemplate);
    const matched = score >= getMatchThreshold();
    return { matched, score };
  }

  return { matched: false, score: 0 };
};

module.exports = {
  normalizeTemplate,
  hashFingerprint,
  computeSimilarity,
  verifyFingerprint,
  getMatchThreshold,
};
