function pick(source, keys) {
  const result = {};
  for (const key of keys) {
    if (source && source[key] !== undefined) result[key] = source[key];
  }
  return result;
}

function parseIntSafe(value, fallback, min, max) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) return fallback;
  return Math.min(Math.max(parsed, min), max);
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { pick, parseIntSafe, escapeRegex };
