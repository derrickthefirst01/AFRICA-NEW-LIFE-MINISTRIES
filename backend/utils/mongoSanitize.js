// Removes MongoDB operator keys from user-controlled objects (NoSQL injection guard).
function sanitize(value) {
  if (Array.isArray(value)) return value.map(sanitize);

  if (value && typeof value === 'object' && value.constructor === Object) {
    const clean = {};
    for (const [key, item] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.')) continue;
      clean[key] = sanitize(item);
    }
    return clean;
  }

  return value;
}

function mongoSanitize(req, _res, next) {
  if (req.body) req.body = sanitize(req.body);
  if (req.params) req.params = sanitize(req.params);
  if (req.query) req.query = sanitize(req.query);
  next();
}

module.exports = mongoSanitize;
