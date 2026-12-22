const Setting = require('../models/Setting');
const defaultSettings = require('./defaultSettings');

// Returns the site settings document, creating it with safe defaults when needed.
async function ensureSettings() {
  let settings = await Setting.findOne({ key: 'site' });
  if (settings) return settings;

  try {
    settings = await Setting.create(defaultSettings());
  } catch (err) {
    if (err.code === 11000) return Setting.findOne({ key: 'site' });
    throw err;
  }

  return settings;
}

module.exports = ensureSettings;
