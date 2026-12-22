import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { promptInstall, useInstallState } from '../pwa/installPrompt';

export default function InstallAppFab() {
  const { canInstall, installed } = useInstallState();
  const [dismissed, setDismissed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sectionInView, setSectionInView] = useState(false);

  useEffect(() => {
    const section = document.getElementById('get-app');
    if (!section || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setSectionInView(entry.isIntersecting),
      { threshold: 0.2 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  if (installed || dismissed || sectionInView) return null;

  const handleClick = async () => {
    if (canInstall) {
      setBusy(true);
      const result = await promptInstall();
      setBusy(false);
      if (result === 'accepted' || result === 'dismissed') return;
    }

    document.getElementById('get-app')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-40 sm:bottom-6 sm:right-6">
      <div className="flex items-center gap-1 rounded-full border border-white/15 bg-brand-navy/95 p-1.5 shadow-2xl shadow-brand-navy/30 backdrop-blur">
        <button
          type="button"
          onClick={handleClick}
          disabled={busy}
          aria-label="Get the Africa New Life app"
          className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-3 text-[11px] font-extrabold uppercase tracking-[0.1em] text-white transition hover:bg-white/10 disabled:opacity-70"
        >
          <img
            src="/icons/icon-192.png"
            alt=""
            className="h-8 w-8 rounded-full ring-2 ring-white/20"
            width="32"
            height="32"
          />
          {busy ? 'Opening…' : 'Get the app'}
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Hide install button"
          className="flex h-8 w-8 items-center justify-center rounded-full text-white/50 transition hover:bg-white/10 hover:text-white"
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
