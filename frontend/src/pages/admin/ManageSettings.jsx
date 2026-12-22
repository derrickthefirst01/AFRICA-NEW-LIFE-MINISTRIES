import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  FileText,
  HeartHandshake,
  Home,
  ImagePlus,
  Info,
  Loader2,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import ImageField from '../../components/admin/ImageField';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { useToast } from '../../context/ToastContext';
import api, { apiError, mediaUrl } from '../../services/api';

const TABS = [
  { id: 'branch', label: 'Branch details', icon: Building2 },
  { id: 'homepage', label: 'Homepage', icon: Home },
  { id: 'about', label: 'About content', icon: Info },
  { id: 'giving', label: 'Giving', icon: HeartHandshake },
  { id: 'footer', label: 'Footer', icon: FileText },
];

const SOCIAL_FIELDS = [
  { key: 'facebook', label: 'Facebook URL' },
  { key: 'instagram', label: 'Instagram URL' },
  { key: 'youtube', label: 'YouTube URL' },
  { key: 'linkedin', label: 'LinkedIn URL' },
];

const MAX_HERO_IMAGES = 6;
const MAX_VALUES = 10;
const MAX_LEADERS = 20;

function buildPayload(draft) {
  return {
    organizationName: draft.organizationName,
    branchName: draft.branchName,
    logo: draft.logo,
    email: draft.email,
    phone: draft.phone,
    address: draft.address,
    social: {
      facebook: draft.social?.facebook || '',
      instagram: draft.social?.instagram || '',
      youtube: draft.social?.youtube || '',
      linkedin: draft.social?.linkedin || '',
    },
    homepage: {
      headline: draft.homepage?.headline || '',
      subheadline: draft.homepage?.subheadline || '',
      heroImages: (draft.homepage?.heroImages || []).map((url) => url.trim()).filter(Boolean),
      ctaPrimaryLabel: draft.homepage?.ctaPrimaryLabel || '',
      ctaPrimaryLink: draft.homepage?.ctaPrimaryLink || '',
      ctaSecondaryLabel: draft.homepage?.ctaSecondaryLabel || '',
      ctaSecondaryLink: draft.homepage?.ctaSecondaryLink || '',
    },
    footer: {
      description: draft.footer?.description || '',
      newsletterText: draft.footer?.newsletterText || '',
      copyright: draft.footer?.copyright || '',
    },
    about: {
      whoWeAre: draft.about?.whoWeAre || '',
      history: draft.about?.history || '',
      vision: draft.about?.vision || '',
      mission: draft.about?.mission || '',
      community: draft.about?.community || '',
      story: draft.about?.story || '',
      values: (draft.about?.values || []).filter((value) => value.title?.trim() || value.description?.trim()),
      leadership: (draft.about?.leadership || []).filter((leader) => leader.name?.trim()),
    },
    giving: {
      intro: draft.giving?.intro || '',
      bankName: draft.giving?.bankName || '',
      accountName: draft.giving?.accountName || '',
      accountNumber: draft.giving?.accountNumber || '',
      mobileMoney: draft.giving?.mobileMoney || '',
      note: draft.giving?.note || '',
    },
  };
}

export default function ManageSettings() {
  const { settings, refresh } = useSiteSettings();
  const toast = useToast();
  const [draft, setDraft] = useState(settings);
  const [activeTab, setActiveTab] = useState('branch');
  const [heroUpload, setHeroUpload] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  function setTop(key, value) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function setSection(section, key, value) {
    setDraft((prev) => ({ ...prev, [section]: { ...prev[section], [key]: value } }));
  }

  function setListItem(section, listKey, index, key, value) {
    setDraft((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [listKey]: prev[section][listKey].map((item, i) => (i === index ? { ...item, [key]: value } : item)),
      },
    }));
  }

  function addListItem(section, listKey, item, max, message) {
    setDraft((prev) => {
      const list = prev[section][listKey] || [];
      if (list.length >= max) {
        toast.error(message);
        return prev;
      }
      return { ...prev, [section]: { ...prev[section], [listKey]: [...list, item] } };
    });
  }

  function removeListItem(section, listKey, index) {
    setDraft((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [listKey]: prev[section][listKey].filter((_, i) => i !== index),
      },
    }));
  }

  function addHeroImage() {
    const url = heroUpload.trim();
    if (!url) {
      toast.error('Upload an image or paste an image path first.');
      return;
    }
    const images = draft.homepage?.heroImages || [];
    if (images.length >= MAX_HERO_IMAGES) {
      toast.error(`The slideshow can hold up to ${MAX_HERO_IMAGES} images.`);
      return;
    }
    setSection('homepage', 'heroImages', [...images, url]);
    setHeroUpload('');
  }

  function removeHeroImage(index) {
    setSection(
      'homepage',
      'heroImages',
      (draft.homepage?.heroImages || []).filter((_, i) => i !== index)
    );
  }

  function moveHeroImage(index, direction) {
    const images = [...(draft.homepage?.heroImages || [])];
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    [images[index], images[target]] = [images[target], images[index]];
    setSection('homepage', 'heroImages', images);
  }

  function validate() {
    if (!draft.branchName?.trim()) return 'Branch name is required.';
    const email = draft.email?.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return 'Enter a valid contact email address, or leave the field blank.';
    }
    for (const { key, label } of SOCIAL_FIELDS) {
      const value = draft.social?.[key]?.trim();
      if (value && !/^https?:\/\/\S+$/i.test(value)) {
        return `${label} must be a full URL starting with http:// or https://.`;
      }
    }
    const heroImages = draft.homepage?.heroImages || [];
    if (heroImages.length > MAX_HERO_IMAGES) {
      return `Remove slideshow images until no more than ${MAX_HERO_IMAGES} remain.`;
    }
    return '';
  }

  async function handleSave() {
    const problem = validate();
    if (problem) {
      setFormError(problem);
      toast.error(problem);
      return;
    }

    setFormError('');
    setSaving(true);
    try {
      await api.put('/settings', buildPayload(draft));
      await refresh();
      toast.success('Website settings saved.');
    } catch (error) {
      const message = apiError(error, 'The settings could not be saved.');
      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  const heroImages = draft.homepage?.heroImages || [];
  const values = draft.about?.values || [];
  const leaders = draft.about?.leadership || [];

  return (
    <>
      <AdminPageHeader
        eyebrow="Configuration"
        title="Website settings"
        description="Manage the branch identity, homepage hero, about content, giving details, and footer. Changes appear on the public website immediately."
      >
        <button type="button" onClick={handleSave} disabled={saving} className="admin-btn-primary">
          {saving ? (
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <Save size={16} aria-hidden="true" />
          )}
          {saving ? 'Saving…' : 'Save settings'}
        </button>
      </AdminPageHeader>

      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-brand-gold/30 bg-brand-gold/[0.08] p-4">
        <ShieldCheck size={20} className="mt-0.5 shrink-0 text-amber-600" aria-hidden="true" />
        <p className="text-xs leading-6 text-slate-600">
          <span className="font-bold text-brand-navy">Publish only verified information.</span> Leave
          contact, leadership, and giving fields blank until the branch has confirmed the details —
          the public website hides anything that is left empty rather than showing placeholder
          information.
        </p>
      </div>

      {formError && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-brand-red/20 bg-brand-red/[0.05] px-4 py-3 text-sm font-semibold text-brand-red">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          {formError}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav className="admin-card h-fit p-2 lg:sticky lg:top-24" aria-label="Settings sections">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-bold transition ${
                  active
                    ? 'bg-brand-greenLight text-brand-green'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-brand-navy'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={16} aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="space-y-6">
          {activeTab === 'branch' && (
            <>
              <section className="admin-card p-5 sm:p-6">
                <h2 className="font-display text-lg font-semibold text-brand-navy">Branch identity</h2>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  The organization and branch names appear across the public website.
                </p>
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="admin-label" htmlFor="settings-org">
                      Organization name
                    </label>
                    <input
                      id="settings-org"
                      type="text"
                      className="admin-input"
                      value={draft.organizationName || ''}
                      onChange={(event) => setTop('organizationName', event.target.value)}
                      maxLength={200}
                    />
                  </div>
                  <div>
                    <label className="admin-label" htmlFor="settings-branch">
                      Branch name *
                    </label>
                    <input
                      id="settings-branch"
                      type="text"
                      className="admin-input"
                      value={draft.branchName || ''}
                      onChange={(event) => setTop('branchName', event.target.value)}
                      maxLength={200}
                      required
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="admin-label" htmlFor="settings-logo">
                      Logo path
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        id="settings-logo"
                        type="text"
                        className="admin-input flex-1"
                        value={draft.logo || ''}
                        onChange={(event) => setTop('logo', event.target.value)}
                        placeholder="/logo/anlm-logo.svg"
                        maxLength={500}
                      />
                      {draft.logo && (
                        <img
                          src={mediaUrl(draft.logo)}
                          alt="Logo preview"
                          className="h-12 w-12 rounded-lg border border-slate-200 bg-white object-contain p-1"
                        />
                      )}
                    </div>
                    <p className="mt-1.5 text-xs text-slate-400">
                      Use the official logo path. Uploads go to the gallery folder, so a path under
                      <span className="font-mono"> /logo/ </span>
                      or
                      <span className="font-mono"> /images/ </span>
                      is recommended.
                    </p>
                  </div>
                </div>
              </section>

              <section className="admin-card p-5 sm:p-6">
                <h2 className="font-display text-lg font-semibold text-brand-navy">Contact details</h2>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  These details appear in the top bar, footer, and contact page. Leave a field blank
                  if it has not been verified.
                </p>
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="admin-label" htmlFor="settings-address">
                      Street address
                    </label>
                    <input
                      id="settings-address"
                      type="text"
                      className="admin-input"
                      value={draft.address || ''}
                      onChange={(event) => setTop('address', event.target.value)}
                      maxLength={500}
                    />
                  </div>
                  <div>
                    <label className="admin-label" htmlFor="settings-email">
                      Public email
                    </label>
                    <input
                      id="settings-email"
                      type="email"
                      className="admin-input"
                      value={draft.email || ''}
                      onChange={(event) => setTop('email', event.target.value)}
                      placeholder="Leave blank until confirmed"
                    />
                  </div>
                  <div>
                    <label className="admin-label" htmlFor="settings-phone">
                      Public phone
                    </label>
                    <input
                      id="settings-phone"
                      type="tel"
                      className="admin-input"
                      value={draft.phone || ''}
                      onChange={(event) => setTop('phone', event.target.value)}
                      placeholder="Leave blank until confirmed"
                      maxLength={80}
                    />
                  </div>
                </div>

                <h3 className="mt-6 text-xs font-extrabold uppercase tracking-[0.14em] text-slate-400">
                  Social channels
                </h3>
                <div className="mt-3 grid gap-5 sm:grid-cols-2">
                  {SOCIAL_FIELDS.map(({ key, label }) => (
                    <div key={key}>
                      <label className="admin-label" htmlFor={`settings-social-${key}`}>
                        {label}
                      </label>
                      <input
                        id={`settings-social-${key}`}
                        type="url"
                        className="admin-input"
                        value={draft.social?.[key] || ''}
                        onChange={(event) => setSection('social', key, event.target.value)}
                        placeholder="https://…"
                      />
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {activeTab === 'homepage' && (
            <>
              <section className="admin-card p-5 sm:p-6">
                <h2 className="font-display text-lg font-semibold text-brand-navy">Hero message</h2>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  The headline is shown in capital letters on the homepage hero. Keep the
                  subheadline to one or two sentences.
                </p>
                <div className="mt-5 space-y-5">
                  <div>
                    <label className="admin-label" htmlFor="settings-headline">
                      Headline
                    </label>
                    <input
                      id="settings-headline"
                      type="text"
                      className="admin-input"
                      value={draft.homepage?.headline || ''}
                      onChange={(event) => setSection('homepage', 'headline', event.target.value)}
                      maxLength={200}
                    />
                  </div>
                  <div>
                    <label className="admin-label" htmlFor="settings-subheadline">
                      Subheadline
                    </label>
                    <textarea
                      id="settings-subheadline"
                      rows={3}
                      className="admin-input"
                      value={draft.homepage?.subheadline || ''}
                      onChange={(event) => setSection('homepage', 'subheadline', event.target.value)}
                      maxLength={2000}
                    />
                  </div>
                </div>
              </section>

              <section className="admin-card p-5 sm:p-6">
                <h2 className="font-display text-lg font-semibold text-brand-navy">Hero slideshow</h2>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Up to {MAX_HERO_IMAGES} images, shown in this order. Use authentic photos of the
                  branch and community.
                </p>

                {heroImages.length > 0 ? (
                  <ol className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {heroImages.map((url, index) => (
                      <li
                        key={`${url}-${index}`}
                        className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                      >
                        <div className="relative aspect-[16/9] bg-white">
                          <img
                            src={mediaUrl(url)}
                            alt={`Slideshow image ${index + 1}`}
                            className="h-full w-full object-cover"
                          />
                          <span className="absolute left-2 top-2 rounded-full bg-brand-navy/80 px-2 py-0.5 text-[10px] font-bold text-white">
                            {index + 1}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-1 p-2">
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => moveHeroImage(index, -1)}
                              disabled={index === 0}
                              className="admin-btn-ghost !px-2 !py-1.5 text-[10px] disabled:opacity-40"
                            >
                              Up
                            </button>
                            <button
                              type="button"
                              onClick={() => moveHeroImage(index, 1)}
                              disabled={index === heroImages.length - 1}
                              className="admin-btn-ghost !px-2 !py-1.5 text-[10px] disabled:opacity-40"
                            >
                              Down
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeHeroImage(index)}
                            className="admin-btn-danger !px-2 !py-1.5"
                            title="Remove image"
                          >
                            <Trash2 size={13} aria-hidden="true" />
                            <span className="sr-only">Remove image {index + 1}</span>
                          </button>
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <div className="mt-4 flex items-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-400">
                    <ImagePlus size={20} aria-hidden="true" />
                    No slideshow images yet. The homepage falls back to the default hero photo.
                  </div>
                )}

                <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.12em] text-slate-400">
                    Add a slideshow image
                  </p>
                  <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                    <ImageField
                      value={heroUpload}
                      onChange={setHeroUpload}
                      label="Image"
                      hint="Upload a photo or paste a path, then add it to the slideshow."
                    />
                    <button
                      type="button"
                      onClick={addHeroImage}
                      disabled={!heroUpload || heroImages.length >= MAX_HERO_IMAGES}
                      className="admin-btn-primary mb-6"
                    >
                      <Plus size={15} aria-hidden="true" />
                      Add to slideshow
                    </button>
                  </div>
                </div>
              </section>

              <section className="admin-card p-5 sm:p-6">
                <h2 className="font-display text-lg font-semibold text-brand-navy">Hero buttons</h2>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Buttons link to internal pages such as
                  <span className="font-mono"> /our-ministry </span>
                  and
                  <span className="font-mono"> /give</span>.
                </p>
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="admin-label" htmlFor="settings-cta1-label">
                      Primary button label
                    </label>
                    <input
                      id="settings-cta1-label"
                      type="text"
                      className="admin-input"
                      value={draft.homepage?.ctaPrimaryLabel || ''}
                      onChange={(event) => setSection('homepage', 'ctaPrimaryLabel', event.target.value)}
                      maxLength={2000}
                    />
                  </div>
                  <div>
                    <label className="admin-label" htmlFor="settings-cta1-link">
                      Primary button link
                    </label>
                    <input
                      id="settings-cta1-link"
                      type="text"
                      className="admin-input"
                      value={draft.homepage?.ctaPrimaryLink || ''}
                      onChange={(event) => setSection('homepage', 'ctaPrimaryLink', event.target.value)}
                      placeholder="/our-ministry"
                      maxLength={2000}
                    />
                  </div>
                  <div>
                    <label className="admin-label" htmlFor="settings-cta2-label">
                      Secondary button label
                    </label>
                    <input
                      id="settings-cta2-label"
                      type="text"
                      className="admin-input"
                      value={draft.homepage?.ctaSecondaryLabel || ''}
                      onChange={(event) => setSection('homepage', 'ctaSecondaryLabel', event.target.value)}
                      maxLength={2000}
                    />
                  </div>
                  <div>
                    <label className="admin-label" htmlFor="settings-cta2-link">
                      Secondary button link
                    </label>
                    <input
                      id="settings-cta2-link"
                      type="text"
                      className="admin-input"
                      value={draft.homepage?.ctaSecondaryLink || ''}
                      onChange={(event) => setSection('homepage', 'ctaSecondaryLink', event.target.value)}
                      placeholder="/give"
                      maxLength={2000}
                    />
                  </div>
                </div>
              </section>
            </>
          )}

          {activeTab === 'about' && (
            <>
              <section className="admin-card p-5 sm:p-6">
                <h2 className="font-display text-lg font-semibold text-brand-navy">About the branch</h2>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  These sections appear on the About page. Leave a field blank to hide that section.
                </p>
                <div className="mt-5 space-y-5">
                  {[
                    { key: 'whoWeAre', label: 'Who we are', rows: 4 },
                    { key: 'history', label: 'Branch history', rows: 4 },
                    { key: 'vision', label: 'Vision', rows: 3 },
                    { key: 'mission', label: 'Mission', rows: 3 },
                    { key: 'community', label: 'The community we serve', rows: 4 },
                    { key: 'story', label: 'Our story', rows: 5 },
                  ].map(({ key, label, rows }) => (
                    <div key={key}>
                      <label className="admin-label" htmlFor={`settings-about-${key}`}>
                        {label}
                      </label>
                      <textarea
                        id={`settings-about-${key}`}
                        rows={rows}
                        className="admin-input"
                        value={draft.about?.[key] || ''}
                        onChange={(event) => setSection('about', key, event.target.value)}
                        maxLength={8000}
                      />
                    </div>
                  ))}
                </div>
              </section>

              <section className="admin-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-brand-navy">Core values</h2>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Up to {MAX_VALUES} values. The section is hidden publicly when empty.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      addListItem(
                        'about',
                        'values',
                        { title: '', description: '' },
                        MAX_VALUES,
                        `You can add up to ${MAX_VALUES} values.`
                      )
                    }
                    disabled={values.length >= MAX_VALUES}
                    className="admin-btn-ghost"
                  >
                    <Plus size={15} aria-hidden="true" />
                    Add value
                  </button>
                </div>

                {values.length === 0 ? (
                  <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-5 text-xs text-slate-400">
                    No values added.
                  </p>
                ) : (
                  <ol className="mt-4 space-y-3">
                    {values.map((value, index) => (
                      <li
                        key={index}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                      >
                        <div className="flex items-start gap-3">
                          <span className="mt-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <div className="flex-1 space-y-3">
                            <input
                              type="text"
                              className="admin-input"
                              placeholder="Value title"
                              value={value.title || ''}
                              onChange={(event) =>
                                setListItem('about', 'values', index, 'title', event.target.value)
                              }
                              maxLength={160}
                              aria-label={`Value ${index + 1} title`}
                            />
                            <textarea
                              rows={2}
                              className="admin-input"
                              placeholder="Short description"
                              value={value.description || ''}
                              onChange={(event) =>
                                setListItem('about', 'values', index, 'description', event.target.value)
                              }
                              maxLength={500}
                              aria-label={`Value ${index + 1} description`}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => removeListItem('about', 'values', index)}
                            className="admin-btn-danger !px-2.5 !py-2"
                            title="Remove value"
                          >
                            <Trash2 size={14} aria-hidden="true" />
                            <span className="sr-only">Remove value {index + 1}</span>
                          </button>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </section>

              <section className="admin-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-brand-navy">
                      Branch leadership
                    </h2>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Add only staff members whose names, roles, and photos the branch has approved
                      for publication. Leave this empty if leadership details are not confirmed.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      addListItem(
                        'about',
                        'leadership',
                        { name: '', role: '', bio: '', photo: '' },
                        MAX_LEADERS,
                        `You can add up to ${MAX_LEADERS} leaders.`
                      )
                    }
                    disabled={leaders.length >= MAX_LEADERS}
                    className="admin-btn-ghost"
                  >
                    <Plus size={15} aria-hidden="true" />
                    Add leader
                  </button>
                </div>

                {leaders.length === 0 ? (
                  <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-5 text-xs text-slate-400">
                    No leadership profiles. The leadership section is hidden publicly.
                  </p>
                ) : (
                  <ol className="mt-4 space-y-3">
                    {leaders.map((leader, index) => (
                      <li key={index} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <div className="flex items-start gap-3">
                          <span className="mt-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <div className="flex-1 space-y-3">
                            <div className="grid gap-3 sm:grid-cols-2">
                              <input
                                type="text"
                                className="admin-input"
                                placeholder="Full name"
                                value={leader.name || ''}
                                onChange={(event) =>
                                  setListItem('about', 'leadership', index, 'name', event.target.value)
                                }
                                maxLength={160}
                                aria-label={`Leader ${index + 1} name`}
                              />
                              <input
                                type="text"
                                className="admin-input"
                                placeholder="Role or title"
                                value={leader.role || ''}
                                onChange={(event) =>
                                  setListItem('about', 'leadership', index, 'role', event.target.value)
                                }
                                maxLength={160}
                                aria-label={`Leader ${index + 1} role`}
                              />
                            </div>
                            <textarea
                              rows={2}
                              className="admin-input"
                              placeholder="Short biography"
                              value={leader.bio || ''}
                              onChange={(event) =>
                                setListItem('about', 'leadership', index, 'bio', event.target.value)
                              }
                              maxLength={1000}
                              aria-label={`Leader ${index + 1} biography`}
                            />
                            <div className="flex items-center gap-3">
                              {leader.photo && (
                                <img
                                  src={mediaUrl(leader.photo)}
                                  alt=""
                                  className="h-12 w-12 rounded-full border border-slate-200 object-cover"
                                />
                              )}
                              <input
                                type="text"
                                className="admin-input flex-1"
                                placeholder="Photo path (optional)"
                                value={leader.photo || ''}
                                onChange={(event) =>
                                  setListItem('about', 'leadership', index, 'photo', event.target.value)
                                }
                                maxLength={1000}
                                aria-label={`Leader ${index + 1} photo path`}
                              />
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeListItem('about', 'leadership', index)}
                            className="admin-btn-danger !px-2.5 !py-2"
                            title="Remove leader"
                          >
                            <Trash2 size={14} aria-hidden="true" />
                            <span className="sr-only">Remove leader {index + 1}</span>
                          </button>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            </>
          )}

          {activeTab === 'giving' && (
            <section className="admin-card p-5 sm:p-6">
              <h2 className="font-display text-lg font-semibold text-brand-navy">Giving information</h2>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Bank and mobile-money details are shown only when filled in. Leave them blank until
                the branch has confirmed official accounts — the Give page will direct visitors to
                contact the office instead.
              </p>

              <div className="mt-5 space-y-5">
                <div>
                  <label className="admin-label" htmlFor="settings-giving-intro">
                    Giving introduction
                  </label>
                  <textarea
                    id="settings-giving-intro"
                    rows={4}
                    className="admin-input"
                    value={draft.giving?.intro || ''}
                    onChange={(event) => setSection('giving', 'intro', event.target.value)}
                    maxLength={3000}
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="admin-label" htmlFor="settings-giving-bank">
                      Bank name
                    </label>
                    <input
                      id="settings-giving-bank"
                      type="text"
                      className="admin-input"
                      value={draft.giving?.bankName || ''}
                      onChange={(event) => setSection('giving', 'bankName', event.target.value)}
                      maxLength={3000}
                    />
                  </div>
                  <div>
                    <label className="admin-label" htmlFor="settings-giving-account-name">
                      Account name
                    </label>
                    <input
                      id="settings-giving-account-name"
                      type="text"
                      className="admin-input"
                      value={draft.giving?.accountName || ''}
                      onChange={(event) => setSection('giving', 'accountName', event.target.value)}
                      maxLength={3000}
                    />
                  </div>
                  <div>
                    <label className="admin-label" htmlFor="settings-giving-account-number">
                      Account number
                    </label>
                    <input
                      id="settings-giving-account-number"
                      type="text"
                      className="admin-input"
                      value={draft.giving?.accountNumber || ''}
                      onChange={(event) => setSection('giving', 'accountNumber', event.target.value)}
                      maxLength={3000}
                    />
                  </div>
                  <div>
                    <label className="admin-label" htmlFor="settings-giving-mobile">
                      Mobile money details
                    </label>
                    <input
                      id="settings-giving-mobile"
                      type="text"
                      className="admin-input"
                      value={draft.giving?.mobileMoney || ''}
                      onChange={(event) => setSection('giving', 'mobileMoney', event.target.value)}
                      placeholder="e.g. MTN MoMo number and registered name"
                      maxLength={3000}
                    />
                  </div>
                </div>

                <div>
                  <label className="admin-label" htmlFor="settings-giving-note">
                    Stewardship note
                  </label>
                  <textarea
                    id="settings-giving-note"
                    rows={3}
                    className="admin-input"
                    value={draft.giving?.note || ''}
                    onChange={(event) => setSection('giving', 'note', event.target.value)}
                    maxLength={3000}
                  />
                </div>
              </div>
            </section>
          )}

          {activeTab === 'footer' && (
            <section className="admin-card p-5 sm:p-6">
              <h2 className="font-display text-lg font-semibold text-brand-navy">Footer content</h2>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                The footer appears on every public page. Contact and social links are pulled from the
                Branch details tab.
              </p>
              <div className="mt-5 space-y-5">
                <div>
                  <label className="admin-label" htmlFor="settings-footer-description">
                    Branch description
                  </label>
                  <textarea
                    id="settings-footer-description"
                    rows={3}
                    className="admin-input"
                    value={draft.footer?.description || ''}
                    onChange={(event) => setSection('footer', 'description', event.target.value)}
                    maxLength={2000}
                  />
                </div>
                <div>
                  <label className="admin-label" htmlFor="settings-footer-newsletter">
                    Newsletter invitation
                  </label>
                  <textarea
                    id="settings-footer-newsletter"
                    rows={2}
                    className="admin-input"
                    value={draft.footer?.newsletterText || ''}
                    onChange={(event) => setSection('footer', 'newsletterText', event.target.value)}
                    maxLength={2000}
                  />
                </div>
                <div>
                  <label className="admin-label" htmlFor="settings-footer-copyright">
                    Copyright line
                  </label>
                  <input
                    id="settings-footer-copyright"
                    type="text"
                    className="admin-input"
                    value={draft.footer?.copyright || ''}
                    onChange={(event) => setSection('footer', 'copyright', event.target.value)}
                    placeholder="Leave blank to use the default copyright line."
                    maxLength={2000}
                  />
                </div>
              </div>
            </section>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4">
            <p className="text-xs text-slate-400">
              Changes go live as soon as they are saved.
            </p>
            <button type="button" onClick={handleSave} disabled={saving} className="admin-btn-primary">
              {saving ? (
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
              ) : (
                <Save size={16} aria-hidden="true" />
              )}
              {saving ? 'Saving…' : 'Save settings'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
