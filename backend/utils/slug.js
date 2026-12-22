const slugify = require('slugify');

function baseSlug(text) {
  return (
    slugify(String(text || ''), { lower: true, strict: true, trim: true }) ||
    `item-${Date.now()}`
  );
}

// Produces a slug that is unique for the given model.
async function uniqueSlug(Model, text, excludeId = null) {
  const base = baseSlug(text);
  let slug = base;
  let suffix = 2;

  const query = () => {
    const filter = { slug };
    if (excludeId) filter._id = { $ne: excludeId };
    return Model.exists(filter);
  };

  while (await query()) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }

  return slug;
}

module.exports = { baseSlug, uniqueSlug };
