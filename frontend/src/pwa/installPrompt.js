import { useEffect, useState } from 'react';

let deferredPrompt = null;
let installedThisSession = false;
const listeners = new Set();

function notify() {
  listeners.forEach((listener) => listener());
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    notify();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    installedThisSession = true;
    notify();
  });
}

export function isStandalone() {
  if (typeof window === 'undefined') return false;
  const displayStandalone = ['standalone', 'fullscreen', 'minimal-ui'].some((mode) =>
    window.matchMedia?.(`(display-mode: ${mode})`)?.matches,
  );
  return displayStandalone || window.navigator.standalone === true;
}

export function getPlatform() {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  const iPadOs = /macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
  if (/iphone|ipad|ipod/i.test(ua) || iPadOs) return 'ios';
  if (/android/i.test(ua)) return 'android';
  return 'desktop';
}

export function getInstallState() {
  return {
    canInstall: Boolean(deferredPrompt),
    installed: installedThisSession || isStandalone(),
    platform: getPlatform(),
  };
}

export async function promptInstall() {
  if (!deferredPrompt) return 'unavailable';
  const prompt = deferredPrompt;
  deferredPrompt = null;
  notify();

  try {
    await prompt.prompt();
    const choice = await prompt.userChoice;

    if (choice.outcome === 'accepted') {
      installedThisSession = true;
      notify();
    }

    return choice.outcome;
  } catch {
    return 'unavailable';
  }
}

export function useInstallState() {
  const [state, setState] = useState(getInstallState);

  useEffect(() => {
    const update = () => setState(getInstallState());
    listeners.add(update);

    const displayMode = window.matchMedia?.('(display-mode: standalone)');
    displayMode?.addEventListener?.('change', update);
    update();

    return () => {
      listeners.delete(update);
      displayMode?.removeEventListener?.('change', update);
    };
  }, []);

  return state;
}
