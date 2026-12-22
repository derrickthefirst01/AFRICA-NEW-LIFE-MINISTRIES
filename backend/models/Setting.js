const mongoose = require('mongoose');

const socialSchema = new mongoose.Schema(
  {
    facebook: { type: String, trim: true, default: '' },
    instagram: { type: String, trim: true, default: '' },
    youtube: { type: String, trim: true, default: '' },
    linkedin: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const homepageSchema = new mongoose.Schema(
  {
    headline: { type: String, trim: true, default: '' },
    subheadline: { type: String, trim: true, default: '' },
    heroImages: { type: [String], default: [] },
    ctaPrimaryLabel: { type: String, trim: true, default: '' },
    ctaPrimaryLink: { type: String, trim: true, default: '' },
    ctaSecondaryLabel: { type: String, trim: true, default: '' },
    ctaSecondaryLink: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const footerSchema = new mongoose.Schema(
  {
    description: { type: String, trim: true, default: '' },
    newsletterText: { type: String, trim: true, default: '' },
    copyright: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const valueSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const leaderSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: '' },
    role: { type: String, trim: true, default: '' },
    bio: { type: String, trim: true, default: '' },
    photo: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const aboutSchema = new mongoose.Schema(
  {
    whoWeAre: { type: String, trim: true, default: '' },
    history: { type: String, trim: true, default: '' },
    vision: { type: String, trim: true, default: '' },
    mission: { type: String, trim: true, default: '' },
    community: { type: String, trim: true, default: '' },
    story: { type: String, trim: true, default: '' },
    values: { type: [valueSchema], default: [] },
    leadership: { type: [leaderSchema], default: [] },
  },
  { _id: false }
);

const givingSchema = new mongoose.Schema(
  {
    intro: { type: String, trim: true, default: '' },
    bankName: { type: String, trim: true, default: '' },
    accountName: { type: String, trim: true, default: '' },
    accountNumber: { type: String, trim: true, default: '' },
    mobileMoney: { type: String, trim: true, default: '' },
    note: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const settingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'site',
      unique: true,
      immutable: true,
    },
    organizationName: { type: String, trim: true, default: 'Africa New Life Ministries' },
    branchName: { type: String, trim: true, default: 'Bugesera Branch' },
    logo: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    address: { type: String, trim: true, default: '' },
    social: { type: socialSchema, default: () => ({}) },
    homepage: { type: homepageSchema, default: () => ({}) },
    footer: { type: footerSchema, default: () => ({}) },
    about: { type: aboutSchema, default: () => ({}) },
    giving: { type: givingSchema, default: () => ({}) },
  },
  { timestamps: true, minimize: false }
);

settingSchema.statics.getSite = async function getSite() {
  return this.findOne({ key: 'site' });
};

module.exports = mongoose.model('Setting', settingSchema);
