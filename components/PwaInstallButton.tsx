'use client';

import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __deferredPwaPrompt?: BeforeInstallPromptEvent | null;
  }
}

export function PwaInstallButton() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isIosHint, setIsIosHint] = useState(false);
  const [showIosModal, setShowIosModal] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) {
      setIsStandalone(true);
      return;
    }

    const ua = window.navigator.userAgent || '';
    const ios =
      /iphone|ipad|ipod/i.test(ua) ||
      (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
    if (ios) {
      setIsIosHint(true);
    }

    if (window.__deferredPwaPrompt) {
      setDeferredPrompt(window.__deferredPwaPrompt);
      setIsIosHint(false);
    }

    const onPromptReady = () => {
      if (window.__deferredPwaPrompt) {
        setDeferredPrompt(window.__deferredPwaPrompt);
        setIsIosHint(false);
      }
    };

    const onBeforeInstall = (ev: Event) => {
      ev.preventDefault();
      const promptEv = ev as BeforeInstallPromptEvent;
      window.__deferredPwaPrompt = promptEv;
      setDeferredPrompt(promptEv);
      setIsIosHint(false);
    };

    const onAppInstalled = () => {
      window.__deferredPwaPrompt = null;
      setDeferredPrompt(null);
      setIsIosHint(false);
      setShowIosModal(false);
      setIsStandalone(true);
    };

    window.addEventListener('pwa-prompt-ready', onPromptReady);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('pwa-prompt-ready', onPromptReady);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  if (isStandalone || (!deferredPrompt && !isIosHint)) {
    return null;
  }

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
      }
      return;
    }
    if (isIosHint) {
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
