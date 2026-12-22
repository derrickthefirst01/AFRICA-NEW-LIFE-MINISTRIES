import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  MonitorSmartphone,
  MoreVertical,
  Share,
  Smartphone,
} from 'lucide-react';
import { promptInstall, useInstallState } from '../pwa/installPrompt';

const GUIDES = {
  ios: {
    icon: Share,
    title: 'Add it from Safari',
    steps: [
      <>
        Open this website in <strong>Safari</strong>.
      </>,
      <>
        Tap the <strong>Share</strong> button in the toolbar.
      </>,
      <>
        Choose <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
      </>,
    ],
    note: 'Safari is required on iPhone and iPad. If this link opened in another app, choose “Open in Safari” first.',
  },
  android: {
    icon: MoreVertical,
    title: 'Add it from your browser menu',
    steps: [
      <>
        Open this website in <strong>Chrome</strong> or <strong>Edge</strong>.
      </>,
      <>
        Tap the <strong>three-dot menu</strong>.
      </>,
      <>
        Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>, then confirm.
      </>,
    ],
    note: 'If the link opened inside WhatsApp or Facebook, choose “Open in browser” first.',
  },
  desktop: {
    icon: MonitorSmartphone,
    title: 'Install it from your browser',
    steps: [
      <>
        Open this website in <strong>Chrome</strong> or <strong>Edge</strong>.
      </>,
      <>
        Click the <strong>install icon</strong> in the address bar.
      </>,
      <>
        Confirm <strong>Install</strong> — it opens like an app from your desktop.
      </>,
    ],
    note: 'On a phone, the same option is called “Add to Home screen”.',
  },
};

function Benefit({ children }) {
  return (
    <li className="flex items-start gap-2.5">
      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-brand-gold" aria-hidden="true" />
      <span>{children}</span>
    </li>
  );
}

export default function InstallAppSection() {
  const { canInstall, installed, platform } = useInstallState();
  const [status, setStatus] = useState('idle');
  const stepsRef = useRef(null);

  if (installed && status !== 'accepted') return null;

  const guide = GUIDES[platform] || GUIDES.desktop;
  const GuideIcon = guide.icon;
  const insecure = typeof window !== 'undefined' && !window.isSecureContext;

  const handleAction = async () => {
    if (!canInstall) {
      stepsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setStatus('busy');
    const result = await promptInstall();
    setStatus(result === 'accepted' ? 'accepted' : result === 'dismissed' ? 'dismissed' : 'idle');
  };

  return (
    <section
      id="get-app"
      aria-labelledby="get-app-heading"
      className="section scroll-mt-24 bg-brand-cream"
    >
      <div className="container-x">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-navy px-6 py-10 text-white shadow-card sm:px-10 lg:px-12 lg:py-12">
          <div className="surface-pattern absolute inset-0 opacity-30" aria-hidden="true" />
          <div
            className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-green/25 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <div className="flex items-center gap-4">
                <img
                  src="/icons/icon-192.png"
                  alt="Africa New Life Ministries app icon"
                  className="h-16 w-16 rounded-2xl shadow-lg"
                  width="64"
                  height="64"
                />
                <span className="rounded-full border border-brand-gold/40 bg-brand-gold/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-gold">
                  No app store needed
                </span>
              </div>

              <h2
                id="get-app-heading"
                className="mt-6 font-display text-3xl font-semibold leading-tight text-white sm:text-4xl"
              >
                Get the Africa New Life app
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-7 text-white/60">
                Add the Bugesera Branch to your home screen. It opens full screen like an app and
                keeps the ministry close, even when your connection is weak.
              </p>

              <ul className="mt-6 space-y-2.5 text-sm leading-6 text-white/70">
                <Benefit>Full-screen access from your home screen, without a browser bar.</Benefit>
                <Benefit>One-tap access to programs, news, and the giving page.</Benefit>
                <Benefit>Pages you have already visited stay available offline.</Benefit>
              </ul>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                {canInstall ? (
                  <button
                    type="button"
                    onClick={handleAction}
                    disabled={status === 'busy'}
                    className="btn btn-primary"
                  >
                    <Download size={15} aria-hidden="true" />
                    {status === 'busy' ? 'Opening…' : 'Install app'}
                  </button>
                ) : (
                  <button type="button" onClick={handleAction} className="btn btn-outline">
                    <Smartphone size={15} aria-hidden="true" />
                    How to install
                  </button>
                )}
                <span className="text-xs text-white/40">
                  Free · Android, iPhone, and desktop
                </span>
              </div>

              {status === 'accepted' && (
                <p className="mt-4 flex items-start gap-2 text-sm leading-6 text-brand-gold">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
                  Installed. Open the ANLM icon from your home screen or app list.
                </p>
              )}
              {status === 'dismissed' && (
                <p className="mt-4 text-sm leading-6 text-white/60">
                  The install prompt was closed. Use the steps beside this message to add it
                  manually.
                </p>
              )}
            </div>

            <div ref={stepsRef} className="rounded-3xl bg-white p-6 text-ink shadow-2xl sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-greenLight text-brand-green">
                  <GuideIcon size={20} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-extrabold text-brand-navy">{guide.title}</p>
                  <p className="text-xs text-ink/50">Three steps — no app store needed.</p>
                </div>
              </div>

              <ol className="mt-5 space-y-3 text-sm text-ink/70">
                {guide.steps.map((step, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-greenLight text-[11px] font-extrabold text-brand-green">
                      {index + 1}
                    </span>
                    <span className="leading-6">{step}</span>
                  </li>
                ))}
              </ol>

              <p className="mt-4 border-t border-brand-navy/5 pt-4 text-xs leading-5 text-ink/45">
                {guide.note}
              </p>

              {insecure && (
                <p className="mt-3 rounded-xl bg-brand-cream px-3 py-2 text-xs leading-5 text-brand-red">
                  Installation requires a secure HTTPS connection. Open the live site on your phone
                  to install the app.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
