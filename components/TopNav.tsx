'use client';

import { type Ref } from 'react';
import { PwaInstallButton } from './PwaInstallButton';
import { TabIcon, type TabKey } from './TabIcons';
import { ThemeToggle } from './ThemeToggle';

type TopNavProps = {
  topbarRef: Ref<HTMLElement>;
  activeTab: TabKey;
  savedCount: number;
  onBrandClick: () => void;
  onSwitchTab: (tab: TabKey) => void;
};

export function TopNav({
  topbarRef,
  activeTab,
  savedCount,
  onBrandClick,
  onSwitchTab,
}: TopNavProps) {
  return (
    <header className="topbar" ref={topbarRef}>
      <div className="wrap topbar-inner">
        <button
          type="button"
          className="topbar-brand"
          onClick={onBrandClick}
          data-tip="Kembali ke beranda"
          data-tip-align="start"
        >
          <svg className="topbar-logo" viewBox="0 0 64 64" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#9a3412" />
            <rect
              x="6"
              y="6"
              width="52"
              height="52"
              rx="12"
              fill="none"
              stroke="#fdf0e7"
              strokeOpacity="0.25"
              strokeWidth="2"
            />
            <path
              d="M31.01 46.08 Q28.13 46.08 26.43 44.96 Q24.74 43.84 22.62 41.54 L15.65 33.86 Q15.20 33.34 14.85 32.58 Q14.50 31.81 14.50 31.55 Q14.50 30.59 16.16 29.06 L24.42 21.63 Q26.66 19.58 28.83 18.75 Q31.01 17.92 32.99 17.92 Q36.32 17.92 38.53 19.74 Q40.74 21.57 42.72 23.81 L47.78 29.70 Q48.54 30.59 49.02 31.26 Q49.50 31.94 49.50 32.45 Q49.50 33.41 47.78 34.94 L40.93 41.22 Q38.37 43.52 36.10 44.80 Q33.82 46.08 31.01 46.08 Z M30.69 40.32 Q31.97 40.32 33.41 39.62 Q34.85 38.91 35.62 38.27 L43.04 31.55 Q39.71 27.58 37.60 25.63 Q35.49 23.68 33.44 23.68 Q31.71 23.68 30.43 24.38 Q29.15 25.09 27.87 26.24 L20.90 32.45 L25.63 37.82 Q26.53 38.85 28.10 39.58 Q29.66 40.32 30.69 40.32 Z"
              fill="#f7f5f0"
            />
          </svg>
          <span>
            Kamus <em>Samawa</em>
          </span>
        </button>

        <nav className="topbar-tabs" role="tablist" aria-label="Bagian kamus">
          <button
            type="button"
            role="tab"
            aria-controls="pane-kamus"
            aria-selected={activeTab === 'kamus' ? 'true' : 'false'}
            onClick={() => onSwitchTab('kamus')}
          >
            <TabIcon tab="kamus" />
            <span>Leksikon</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-controls="pane-kuis"
            aria-selected={activeTab === 'kuis' ? 'true' : 'false'}
            onClick={() => onSwitchTab('kuis')}
          >
            <TabIcon tab="kuis" />
            <span>
              <span className="tab-quiz-long">Flashcard </span>Kuis
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-controls="pane-tersimpan"
            aria-selected={activeTab === 'tersimpan' ? 'true' : 'false'}
            onClick={() => onSwitchTab('tersimpan')}
          >
            <TabIcon tab="tersimpan" />
            <span>Tersimpan</span>
            <span className="tab-badge">{savedCount}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-controls="pane-panduan"
            aria-selected={activeTab === 'panduan' ? 'true' : 'false'}
            onClick={() => onSwitchTab('panduan')}
          >
            <TabIcon tab="panduan" />
            <span>
              <span className="tab-long">Tata </span>Fonologi
              <span className="tab-long-dialect"> &amp; Dialek</span>
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-controls="pane-tentang"
            aria-selected={activeTab === 'tentang' ? 'true' : 'false'}
            onClick={() => onSwitchTab('tentang')}
          >
            <TabIcon tab="tentang" />
            <span>Tentang</span>
          </button>
        </nav>

        <div className="topbar-right">
          <PwaInstallButton />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
