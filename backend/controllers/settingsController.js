const ensureSettings = require('../utils/ensureSettings');
const asyncHandler = require('../utils/asyncHandler');

const STRING_FIELDS = ['organizationName', 'branchName', 'logo', 'email', 'phone', 'address'];
const SOCIAL_FIELDS = ['facebook', 'instagram', 'youtube', 'linkedin'];
const HOMEPAGE_FIELDS = [
  'headline',
  'subheadline',
  'ctaPrimaryLabel',
  'ctaPrimaryLink',
  'ctaSecondaryLabel',
  'ctaSecondaryLink',
];
const FOOTER_FIELDS = ['description', 'newsletterText', 'copyright'];
const ABOUT_FIELDS = ['whoWeAre', 'history', 'vision', 'mission', 'community', 'story'];
const GIVING_FIELDS = ['intro', 'bankName', 'accountName', 'accountNumber', 'mobileMoney', 'note'];

function cleanString(value, max = 8000) {
  return String(value ?? '').trim().slice(0, max);
}

const getSettings = asyncHandler(async (_req, res) => {
  const settings = await ensureSettings();
  res.json({ settings });
});

const updateSettings = asyncHandler(async (req, res) => {
  const settings = await ensureSettings();
  const body = req.body || {};

  for (const field of STRING_FIELDS) {
    if (body[field] !== undefined) settings[field] = cleanString(body[field], 500);
  }

  if (body.social) {
    for (const field of SOCIAL_FIELDS) {
      if (body.social[field] !== undefined) settings.social[field] = cleanString(body.social[field], 500);
    }
  }

  if (body.homepage) {
    for (const field of HOMEPAGE_FIELDS) {
      if (body.homepage[field] !== undefined) {
        settings.homepage[field] = cleanString(body.homepage[field], 2000);
      }
    }

    if (Array.isArray(body.homepage.heroImages)) {
      settings.homepage.heroImages = body.homepage.heroImages
        .map((url) => cleanString(url, 1000))
        .filter(Boolean)
        .slice(0, 6);
    }
  }

  if (body.footer) {
    for (const field of FOOTER_FIELDS) {
      if (body.footer[field] !== undefined) {
        settings.footer[field] = cleanString(body.footer[field], 2000);
      }
    }
  }

  if (body.about) {
    for (const field of ABOUT_FIELDS) {
      if (body.about[field] !== undefined) settings.about[field] = cleanString(body.about[field], 8000);
    }

    if (Array.isArray(body.about.values)) {
      settings.about.values = body.about.values
        .map((value) => ({
          title: cleanString(value.title, 160),
          description: cleanString(value.description, 500),
        }))
        .filter((value) => value.title || value.description)
        .slice(0, 10);
    }

    if (Array.isArray(body.about.leadership)) {
      settings.about.leadership = body.about.leadership
        .map((leader) => ({
          name: cleanString(leader.name, 160),
          role: cleanString(leader.role, 160),
          bio: cleanString(leader.bio, 1000),
          photo: cleanString(leader.photo, 1000),
        }))
        .filter((leader) => leader.name)
        .slice(0, 20);
    }
  }

  if (body.giving) {
    for (const field of GIVING_FIELDS) {
      if (body.giving[field] !== undefined) settings.giving[field] = cleanString(body.giving[field], 3000);
    }
  }

  await settings.save();
  res.json({ message: 'Website settings saved.', settings });
});

module.exports = { getSettings, updateSettings };
