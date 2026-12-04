'use client';

import { type FormEvent, type Ref } from 'react';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import {
  type AlphaCount,
  type PosCount,
  type SearchMode,
  posShort,
} from '../lib/dictionary-core';

const SPECIAL_CHARS = [
  { ch: 'é', title: 'Sisipkan é' },
  { ch: 'ě', title: 'Sisipkan ě' },
  { ch: 'ó', title: 'Sisipkan ó' },
  { ch: "'", title: "Sisipkan tanda petik (bunyi hamzah, seperti pada do')" },
];

type SearchDockProps = {
  dockRef: Ref<HTMLDivElement>;
  searchInputRef: Ref<HTMLInputElement>;
  inputQuery: string;
  query: string;
  mode: SearchMode;
  letter: string;
  pos: string;
  alphaCounts: AlphaCount[];
  posCounts: PosCount[];
  searchFocused: boolean;
  charTrayPinned: boolean;
  filterDrawerOpen: boolean;
  onInputChange: (val: string) => void;
  onSearchSubmit: (ev: FormEvent) => void;
  onSearchFocus: () => void;
  onSearchClick: () => void;
  onSearchBlur: () => void;
  onClearSearch: () => void;
  onToggleCharTray: () => void;
  onInsertChar: (ch: string) => void;
  onModeChange: (next: SearchMode) => void;
  onLetterChange: (next: string) => void;
  onPosToggle: (next: string) => void;
  onResetFilters: () => void;
  onToggleFilterDrawer: () => void;
  onCloseFilterDrawer: () => void;
};

export function SearchDock({
  dockRef,
  searchInputRef,
  inputQuery,
  query,
  mode,
  letter,
  pos,
  alphaCounts,
  posCounts,
  searchFocused,
  charTrayPinned,
  filterDrawerOpen,
  onInputChange,
  onSearchSubmit,
  onSearchFocus,
  onSearchClick,
  onSearchBlur,
  onClearSearch,
  onToggleCharTray,
  onInsertChar,
  onModeChange,
  onLetterChange,
  onPosToggle,
  onResetFilters,
  onToggleFilterDrawer,
  onCloseFilterDrawer,
}: SearchDockProps) {
  const activeFilterCount = (letter ? 1 : 0) + (pos ? 1 : 0);
  const showCharTray = searchFocused || charTrayPinned;
  const charTrayPresence = useAnimatedPresence(showCharTray, 200);
  const filterDrawerPresence = useAnimatedPresence(filterDrawerOpen, 220);
  const showFilterChipStrip = activeFilterCount > 0 || Boolean(query);

  return (
    <div className="dock" ref={dockRef}>
      <div className="wrap">
        <div className="dock-main">
          <form className="searchbox" role="search" onSubmit={onSearchSubmit}>
            <svg
              className="search-ic"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.8-3.8" />
            </svg>
            <label className="sr-only" htmlFor="q">
              Cari kata
            </label>
            <input
              ref={searchInputRef}
              id="q"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={inputQuery}
              onFocus={onSearchFocus}
              onClick={onSearchClick}
              onBlur={onSearchBlur}
              onChange={(ev) => onInputChange(ev.target.value)}
              placeholder='Cari kata… "makan", "tau", "balé" (/ untuk fokus)'
            />
            <button
              type="button"
              className={`char-toggle${showCharTray ? ' active' : ''}`}
              aria-pressed={charTrayPinned ? 'true' : 'false'}
              data-tip="Karakter khusus (é, ě, ó, ')"
              data-tip-align="end"
              aria-label="Tampilkan karakter khusus Samawa"
              onMouseDown={(ev) => ev.preventDefault()}
              onClick={onToggleCharTray}
            >
              é·ě
            </button>
            <button
              type="button"
              className={`clear-btn${inputQuery ? ' show' : ''}`}
              onMouseDown={(ev) => ev.preventDefault()}
              onClick={onClearSearch}
              data-tip="Hapus pencarian"
              data-tip-align="end"
              aria-label="Hapus pencarian"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              >
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
            <button type="submit" className="search-go">
              Cari
            </button>
          </form>

          <div className="dock-controls">
            <div className="seg" role="group" aria-label="Arah pencarian">
              <button
                type="button"
                aria-pressed={mode === 'all' ? 'true' : 'false'}
                onClick={() => onModeChange('all')}
              >
                Semua
              </button>
              <button
                type="button"
                aria-pressed={mode === 'samawa' ? 'true' : 'false'}
                onClick={() => onModeChange('samawa')}
              >
                <span className="dir-full">Samawa → Indonesia</span>
                <span className="dir-short">Samawa → ID</span>
              </button>
              <button
                type="button"
                aria-pressed={mode === 'indo' ? 'true' : 'false'}
                onClick={() => onModeChange('indo')}
              >
                <span className="dir-full">Indonesia → Samawa</span>
                <span className="dir-short">ID → Samawa</span>
              </button>
            </div>

            <button
              type="button"
              className={`filter-trigger${activeFilterCount > 0 ? ' has-active' : ''}`}
              aria-expanded={filterDrawerOpen ? 'true' : 'false'}
              data-tip="Filter abjad & kelas kata"
              data-tip-align="end"
              onClick={onToggleFilterDrawer}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              <span>Filter</span>
              {activeFilterCount > 0 ? (
                <span className="filter-count">{activeFilterCount}</span>
              ) : null}
            </button>
          </div>
        </div>

        {charTrayPresence.mounted ? (
          <div
            className={`charrow-wrap${charTrayPresence.active ? ' is-open' : ' is-closing'}${charTrayPresence.settled ? ' is-settled' : ''}`}
          >
            <div className="charrow-inner">
              <div className="charrow" aria-label="Karakter khusus Samawa">
                <span>Karakter khusus:</span>
                {SPECIAL_CHARS.map((item) => (
                  <button
                    key={item.ch}
                    type="button"
                    data-tip={item.title}
                    data-tip-pos="top"
                    aria-label={item.title}
                    onMouseDown={(ev) => ev.preventDefault()}
                    onClick={() => onInsertChar(item.ch)}
                  >
                    {item.ch}
                  </button>
                ))}
                <span className="charrow-note">pencarian tidak peka aksen (balé = bale)</span>
              </div>
            </div>
          </div>
        ) : null}

        {showFilterChipStrip ? (
          <div className="dock-chips" aria-label="Filter aktif">
            {query ? (
              <button
                type="button"
                className="chip"
                onClick={onClearSearch}
                data-tip="Hapus kata pencarian"
                data-tip-pos="top"
              >
                <span>Cari: “{query}”</span>
                <span aria-hidden="true">×</span>
              </button>
            ) : null}
            {letter ? (
              <button
                type="button"
                className="chip"
                onClick={() => onLetterChange('')}
                data-tip="Hapus filter huruf"
                data-tip-pos="top"
              >
                <span>Huruf: {letter}</span>
                <span aria-hidden="true">×</span>
              </button>
            ) : null}
            {pos ? (
              <button
                type="button"
                className="chip"
                onClick={() => onPosToggle(pos)}
                data-tip="Hapus filter kelas kata"
                data-tip-pos="top"
              >
                <span>
                  {pos} · {posShort(pos)}
                </span>
                <span aria-hidden="true">×</span>
              </button>
            ) : null}
            <button type="button" className="chip-reset" onClick={onResetFilters}>
              Atur ulang
            </button>
          </div>
        ) : null}

        {filterDrawerPresence.mounted ? (
          <div
            className={`filter-drawer-wrap${filterDrawerPresence.active ? ' is-open' : ' is-closing'}`}
          >
            <div className="filter-drawer-inner">
              <div className="filter-drawer" aria-label="Panel filter cepat">
                <div className="filter-drawer-head">
                  <strong>Filter Abjad &amp; Kelas Kata</strong>
                  <button
                    type="button"
                    className="filter-drawer-close"
                    onClick={onCloseFilterDrawer}
                  >
                    Selesai
                  </button>
                </div>

                <p className="filter-label">Jelajah abjad</p>
                <div className="alpha">
                  <button
                    type="button"
                    aria-pressed={letter === '' ? 'true' : 'false'}
                    onClick={() => onLetterChange('')}
                  >
                    Semua
                  </button>
                  {alphaCounts.map(({ letter: L, count }) => (
                    <button
                      key={L}
                      type="button"
                      aria-pressed={letter === L ? 'true' : 'false'}
                      onClick={() => onLetterChange(L)}
                    >
                      {L}
                      <small>{count}</small>
                    </button>
                  ))}
                </div>

                <div className="posrow" aria-label="Filter kelas kata">
                  {posCounts.map(({ pos: p, count }) => (
                    <button
                      key={p}
                      type="button"
                      aria-pressed={pos === p ? 'true' : 'false'}
                      onClick={() => onPosToggle(p)}
                    >
                      <b>{p}</b>
                      {posShort(p)} · {count.toLocaleString('id-ID')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
