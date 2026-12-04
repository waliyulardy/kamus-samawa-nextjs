'use client';

import { useState, useSyncExternalStore } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __deferredPwaPrompt?: BeforeInstallPromptEvent | null;
  }
}

type PwaMode = 'none' | 'standalone' | 'prompt' | 'ios';

const PWA_STATE_EVENT = 'pwa-state-change';

function getPwaMode(): PwaMode {
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone) return 'standalone';
  if (window.__deferredPwaPrompt) return 'prompt';

  const ua = window.navigator.userAgent || '';
  const ios =
    /iphone|ipad|ipod/i.test(ua) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
  return ios ? 'ios' : 'none';
}

function subscribePwaMode(onStoreChange: () => void) {
  const onBeforeInstall = (ev: Event) => {
    ev.preventDefault();
    window.__deferredPwaPrompt = ev as BeforeInstallPromptEvent;
    onStoreChange();
  };
  const onAppInstalled = () => {
    window.__deferredPwaPrompt = null;
    onStoreChange();
  };
  window.addEventListener('pwa-prompt-ready', onStoreChange);
  window.addEventListener(PWA_STATE_EVENT, onStoreChange);
  window.addEventListener('beforeinstallprompt', onBeforeInstall);
  window.addEventListener('appinstalled', onAppInstalled);
  return () => {
    window.removeEventListener('pwa-prompt-ready', onStoreChange);
    window.removeEventListener(PWA_STATE_EVENT, onStoreChange);
    window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    window.removeEventListener('appinstalled', onAppInstalled);
  };
}

export function PwaInstallButton() {
  const pwaMode = useSyncExternalStore<PwaMode>(subscribePwaMode, getPwaMode, () => 'none');
  const [showIosModal, setShowIosModal] = useState(false);

  if (pwaMode === 'none' || pwaMode === 'standalone') {
    return null;
  }

  const handleInstallClick = async () => {
    const prompt = window.__deferredPwaPrompt;
    if (prompt) {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === 'accepted') {
        window.__deferredPwaPrompt = null;
        window.dispatchEvent(new Event(PWA_STATE_EVENT));
      }
      return;
    }
    if (pwaMode === 'ios') {
      setShowIosModal(true);
    }
  };

  return (
    <>
      <button
        type="button"
        className="install-btn"
        onClick={handleInstallClick}
        data-tip="Pasang sebagai aplikasi"
        data-tip-align="end"
        aria-label="Pasang aplikasi Kamus Samawa"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        <span className="install-btn-label">Pasang</span>
      </button>

      {showIosModal ? (
        <div
          className="ios-install-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="iosInstallTitle"
          onClick={() => setShowIosModal(false)}
        >
          <div className="ios-install-modal" onClick={(ev) => ev.stopPropagation()}>
            <h3 id="iosInstallTitle">Pasang Kamus Samawa</h3>
            <p>
              Untuk memasang aplikasi ini di layar utama iPhone/iPad (bisa dibuka seperti
              aplikasi &amp; tetap jalan offline):
            </p>
            <ol>
              <li>
                Ketuk tombol <strong>Bagikan (Share)</strong> di bar browser Safari.
              </li>
              <li>
                Gulir ke bawah dan pilih <strong>Tambah ke Layar Utama</strong> (Add to
                Home Screen).
              </li>
            </ol>
            <button
              type="button"
              className="search-go"
              onClick={() => setShowIosModal(false)}
            >
              Mengerti
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
