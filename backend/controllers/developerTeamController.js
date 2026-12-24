const DeveloperTeam = require('../models/DeveloperTeam');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const DEFAULT_MEMBERS = [
  { name: 'Derrick', role: 'Founder · Full-Stack Developer', bio: 'A technology enthusiast and full-stack developer passionate about building complete digital solutions, from beautiful frontend interfaces to powerful backend systems.', skills: ['Frontend development', 'Backend development', 'Database design', 'API development'], phone: '+250 723 142 765', email: 'derrickkwizera771@gmail.com' },
  { name: 'Ndatimana Dodoce', role: 'Full-Stack Developer', bio: 'Focused on visual communication, creative concepts, attractive designs and professional digital branding.', skills: ['Visual communication', 'Creative concepts', 'Branding', 'Digital design'], phone: '+250 739 121 880', email: 'dodocendatimana@gmail.com' },
  { name: 'Gentille', role: 'Full-Stack Developer', bio: 'Focused on creative design, visual presentation, branding and attractive digital experiences.', skills: ['Creative design', 'Visual presentation', 'Branding', 'Digital experiences'], phone: '+250 721 805 904', email: 'jeangentilleishimwe@gmail.com' },
];

async function getOrCreate() {
  let team = await DeveloperTeam.findOne({ key: 'developer-team' });
  if (!team) {
    try {
      team = await DeveloperTeam.create({ key: 'developer-team', members: DEFAULT_MEMBERS });
    } catch (error) {
      if (error.code !== 11000) throw error;
      team = await DeveloperTeam.findOne({ key: 'developer-team' });
    }
  }
  return team;
}

const getPublicTeam = asyncHandler(async (_req, res) => {
  const team = await getOrCreate();
  if (!team.published || team.deleted) throw new ApiError(404, 'Developer Team page is not available.');
  res.json({ team });
});

const getAdminTeam = asyncHandler(async (_req, res) => {
  const team = await getOrCreate();
  res.json({ team });
});

const updateTeam = asyncHandler(async (req, res) => {
  const team = await getOrCreate();
  const body = req.body || {};
  if (body.title !== undefined) team.title = String(body.title).trim().slice(0, 120);
  if (body.intro !== undefined) team.intro = String(body.intro).trim().slice(0, 1000);
  if (body.contactHeading !== undefined) team.contactHeading = String(body.contactHeading).trim().slice(0, 120);
  if (body.members !== undefined) {
    if (!Array.isArray(body.members) || body.members.length > 20) throw new ApiError(400, 'Provide a valid list of up to 20 team members.');
    team.members = body.members.map((member) => ({
      name: String(member.name || '').trim().slice(0, 160),
      role: String(member.role || '').trim().slice(0, 160),
      bio: String(member.bio || '').trim().slice(0, 2000),
      skills: Array.isArray(member.skills) ? member.skills.map((skill) => String(skill).trim().slice(0, 80)).filter(Boolean).slice(0, 20) : [],
      photo: String(member.photo || '').trim().slice(0, 1000),
      email: String(member.email || '').trim().slice(0, 200),
      phone: String(member.phone || '').trim().slice(0, 80),
    })).filter((member) => member.name);
  }
  await team.save();
  res.json({ message: 'Developer Team details saved.', team });
});

const publishTeam = asyncHandler(async (req, res) => {
  const team = await getOrCreate();
  if (team.deleted) throw new ApiError(400, 'Restore the page before publishing it.');
  team.published = Boolean(req.body.published);
  await team.save();
  res.json({ message: team.published ? 'Developer Team page published.' : 'Developer Team page hidden.', team });
});

const restoreTeam = asyncHandler(async (_req, res) => {
  const team = await getOrCreate();
  team.deleted = false;
  team.published = false;
  await team.save();
  res.json({ message: 'Developer Team page restored as a draft.', team });
});

const permanentlyDeleteTeam = asyncHandler(async (_req, res) => {
  const team = await getOrCreate();
  team.published = false;
  team.deleted = true;
  await team.save();
  res.json({ message: 'Developer Team page permanently removed from public view.', team });
});

module.exports = { getPublicTeam, getAdminTeam, updateTeam, publishTeam, restoreTeam, permanentlyDeleteTeam };
