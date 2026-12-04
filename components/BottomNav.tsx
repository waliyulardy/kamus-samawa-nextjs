'use client';

import { TabIcon, type TabKey } from './TabIcons';

type BottomNavProps = {
  activeTab: TabKey;
  savedCount: number;
  onSwitchTab: (tab: TabKey) => void;
};

export function BottomNav({ activeTab, savedCount, onSwitchTab }: BottomNavProps) {
  return (
    <nav className="bottom-nav" role="tablist" aria-label="Navigasi utama mobile">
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
        <span>Kuis</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-controls="pane-tersimpan"
        aria-selected={activeTab === 'tersimpan' ? 'true' : 'false'}
        onClick={() => onSwitchTab('tersimpan')}
      >
        <span className="bottom-nav-icwrap">
          <TabIcon tab="tersimpan" />
          {savedCount > 0 ? <span className="bottom-nav-badge">{savedCount}</span> : null}
        </span>
        <span>Tersimpan</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-controls="pane-panduan"
        aria-selected={activeTab === 'panduan' ? 'true' : 'false'}
        onClick={() => onSwitchTab('panduan')}
      >
        <TabIcon tab="panduan" />
        <span>Fonologi</span>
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
  );
}
