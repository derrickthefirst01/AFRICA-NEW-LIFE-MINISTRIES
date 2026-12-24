const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  name: { type: String, trim: true, required: true, maxlength: 160 },
  role: { type: String, trim: true, default: '', maxlength: 160 },
  bio: { type: String, trim: true, default: '', maxlength: 2000 },
  skills: { type: [String], default: [] },
  photo: { type: String, trim: true, default: '', maxlength: 1000 },
  email: { type: String, trim: true, default: '', maxlength: 200 },
  phone: { type: String, trim: true, default: '', maxlength: 80 },
}, { _id: true });

const developerTeamSchema = new mongoose.Schema({
  key: { type: String, default: 'developer-team', unique: true, immutable: true },
  title: { type: String, trim: true, default: 'Developer Team' },
  intro: { type: String, trim: true, default: 'Meet the team behind this website.' },
  contactHeading: { type: String, trim: true, default: 'Get in Touch' },
  published: { type: Boolean, default: false },
  deleted: { type: Boolean, default: false },
  members: { type: [memberSchema], default: [] },
}, { timestamps: true, minimize: false });

module.exports = mongoose.model('DeveloperTeam', developerTeamSchema);
