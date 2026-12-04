'use client';

import { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDictionaryCorpus } from '../hooks/useDictionaryCorpus';
import { useSavedWords } from '../hooks/useSavedWords';
import { useVisualViewport } from '../hooks/useVisualViewport';
import {
  type AlphaCount,
  type DictionaryStats,
  type IndexedEntry,
  type PosCount,
  type SearchMode,
  filterAndScoreFromList,
  getDailyEntryFromList,
} from '../lib/dictionary-core';
import { AboutTab } from './AboutTab';
import { BottomNav } from './BottomNav';
import { EntryDetailPanel } from './EntryDetailPanel';
import { GuideTab } from './GuideTab';
import { HeroSpotlight } from './HeroSpotlight';
import { QuizTab } from './QuizTab';
import { ResultList } from './ResultList';
import { SavedTab } from './SavedTab';
import { SearchDock } from './SearchDock';
import { SourceAttribution } from './SourceAttribution';
import { type TabKey } from './TabIcons';
import { TopNav } from './TopNav';

const VALID_TABS = new Set<TabKey>(['kamus', 'kuis', 'tersimpan', 'panduan', 'tentang']);
const HASH_TAB_ALIAS: Record<string, TabKey> = {
  kamus: 'kamus',
  leksikon: 'kamus',
  kuis: 'kuis',
  tersimpan: 'tersimpan',
  panduan: 'panduan',
  fonologi: 'panduan',
  tentang: 'tentang',
};
const VALID_MODES = new Set<SearchMode>(['all', 'samawa', 'indo']);
const PAGE_SIZE = 40;

type KamusAppProps = {
  initialEntries: IndexedEntry[];
  stats: DictionaryStats;
  alphaCounts: AlphaCount[];
  posCounts: PosCount[];
};

export function KamusApp({
  initialEntries,
  stats,
  alphaCounts,
  posCounts,
}: KamusAppProps) {
  const { entries, isFullCorpus, getEntryBySlug } = useDictionaryCorpus(initialEntries);
  const { savedIds, toggleSave } = useSavedWords(entries, isFullCorpus, getEntryBySlug);

  const validLetters = useMemo(() => new Set(alphaCounts.map((a) => a.letter)), [alphaCounts]);
  const validPos = useMemo(() => new Set(posCounts.map((p) => p.pos)), [posCounts]);

  const [activeTab, setActiveTab] = useState<TabKey>('kamus');
  const [spotlight, setSpotlight] = useState<{ entry: IndexedEntry; isRandom: boolean }>({
    entry: initialEntries[0],
    isRandom: false,
  });

  const [inputQuery, setInputQuery] = useState('');
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<SearchMode>('all');
  const [letter, setLetter] = useState('');
  const [pos, setPos] = useState('');
  const [shown, setShown] = useState(PAGE_SIZE);
  const [selectedId, setSelectedId] = useState<number>(initialEntries[0]?.id ?? -1);
  const [sheetOpen, setSheetOpen] = useState(false);

  const [searchFocused, setSearchFocused] = useState(false);
  const [charTrayPinned, setCharTrayPinned] = useState(false);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [urlHydrated, setUrlHydrated] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const topbarRef = useRef<HTMLElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const firstCardRef = useRef<HTMLButtonElement>(null);
  const sheetHistoryPushedRef = useRef(false);
  const pendingUrlKataRef = useRef<string | null>(null);

  const kbOpen = useVisualViewport(searchInputRef);

  // Hydrate URL params once on client mount
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      try {
        const params = new URLSearchParams(window.location.search);
        const hashKey = window.location.hash.replace(/^#/, '').toLowerCase();
        const rawTab = (params.get('tab') || '').toLowerCase();
        if (VALID_TABS.has(rawTab as TabKey)) {
          setActiveTab(rawTab as TabKey);
        } else if (HASH_TAB_ALIAS[hashKey]) {
          setActiveTab(HASH_TAB_ALIAS[hashKey]);
        }

        const rawQ = params.get('q');
        if (rawQ) {
          setInputQuery(rawQ);
          setQuery(rawQ);
        }

        const rawMode = params.get('mode') as SearchMode | null;
        if (rawMode && VALID_MODES.has(rawMode)) {
          setMode(rawMode);
        }

        const rawLetter = (params.get('huruf') || '').toUpperCase();
        if (rawLetter && validLetters.has(rawLetter)) {
          setLetter(rawLetter);
        }

        const rawPos = (params.get('pos') || '').toLowerCase();
        if (rawPos && validPos.has(rawPos)) {
          setPos(rawPos);
        }

        const rawKata = params.get('kata');
        if (rawKata) {
          pendingUrlKataRef.current = rawKata;
        }
      } catch {
        // ignore malformed URL params
      } finally {
        setUrlHydrated(true);
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [validLetters, validPos]);

  // Resolve daily spotlight and deferred ?kata= slug once the full 3,105-entry corpus is ready
  useEffect(() => {
    if (!isFullCorpus) return;
    const rafId = window.requestAnimationFrame(() => {
      setSpotlight((prev) =>
        prev.isRandom ? prev : { entry: getDailyEntryFromList(entries), isRandom: false },
      );

      if (pendingUrlKataRef.current) {
        const found = getEntryBySlug(pendingUrlKataRef.current);
        pendingUrlKataRef.current = null;
        if (found) setSelectedId(found.id);
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [isFullCorpus, entries, getEntryBySlug]);

  // Debounce search input
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQuery(inputQuery);
      setShown(PAGE_SIZE);
    }, 130);
    return () => window.clearTimeout(timer);
  }, [inputQuery]);

  const results = useMemo(
    () => filterAndScoreFromList(entries, { query, mode, letter, pos }),
    [entries, query, mode, letter, pos],
  );

  const effectiveSelectedId = useMemo(() => {
    if (results.length === 0) return selectedId;
    return results.some((e) => e.id === selectedId) ? selectedId : results[0].id;
  }, [results, selectedId]);

  const selectedEntry = useMemo(
    () => (effectiveSelectedId >= 0 ? entries[effectiveSelectedId] ?? null : null),
    [entries, effectiveSelectedId],
  );

  // Lock body + root scroll when mobile detail sheet is open
  useEffect(() => {
    if (!sheetOpen) return;
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, [sheetOpen]);

  // Close filter drawer when clicking outside dock
  useEffect(() => {
    if (!filterDrawerOpen) return;
    const onPointerDown = (ev: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(ev.target as Node)) {
        setFilterDrawerOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [filterDrawerOpen]);

  // Sync tab, search filters, and non-default selected word to URL without polluting history
  useEffect(() => {
    if (!urlHydrated || typeof window === 'undefined') return;
    const params = new URLSearchParams();
    if (activeTab !== 'kamus') params.set('tab', activeTab);
    if (query.trim()) params.set('q', query.trim());
    if (mode !== 'all') params.set('mode', mode);
    if (letter) params.set('huruf', letter);
    if (pos) params.set('pos', pos);
    if (
      activeTab === 'kamus' &&
      selectedEntry &&
      results.length > 0 &&
      selectedEntry.id !== results[0].id
    ) {
      params.set('kata', selectedEntry.slug);
    }
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(window.history.state, '', nextUrl);
    }
  }, [urlHydrated, activeTab, query, mode, letter, pos, selectedEntry, results]);

  // Open/close mobile detail sheet with Android/browser Back button support
  const openSheet = useCallback(() => {
    setSheetOpen(true);
    if (typeof window !== 'undefined' && !sheetHistoryPushedRef.current) {
      window.history.pushState(
        { ...(window.history.state ?? {}), kamusSheet: true },
        '',
        window.location.href,
      );
      sheetHistoryPushedRef.current = true;
    }
  }, []);

  const closeSheet = useCallback(() => {
    setSheetOpen(false);
    if (typeof window !== 'undefined' && sheetHistoryPushedRef.current) {
      sheetHistoryPushedRef.current = false;
      if (window.history.state && (window.history.state as { kamusSheet?: boolean }).kamusSheet) {
        window.history.back();
      }
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      if (sheetHistoryPushedRef.current) {
        sheetHistoryPushedRef.current = false;
        setSheetOpen(false);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        closeSheet();
        setFilterDrawerOpen(false);
      } else if (
        ev.key === '/' &&
        activeTab === 'kamus' &&
        document.activeElement !== searchInputRef.current
      ) {
        ev.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activeTab, closeSheet]);

  const switchTab = useCallback(
    (name: TabKey) => {
      setActiveTab(name);
      closeSheet();
      setFilterDrawerOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [closeSheet],
  );

  const handleBrandClick = () => {
    setActiveTab('kamus');
    closeSheet();
    setFilterDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectEntry = useCallback(
    (id: number, openSheetOnMobile: boolean) => {
      if (!entries[id]) return;
      setSelectedId(id);
      if (openSheetOnMobile && typeof window !== 'undefined' && window.innerWidth <= 900) {
        searchInputRef.current?.blur();
        openSheet();
      }
    },
    [entries, openSheet],
  );

  const openEntryFromElsewhere = useCallback(
    (id: number) => {
      setActiveTab('kamus');
      setFilterDrawerOpen(false);
      selectEntry(id, true);
      window.requestAnimationFrame(() => {
        if (typeof window !== 'undefined' && window.innerWidth > 900) {
          dockRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
        }
      });
    },
    [selectEntry],
  );

  const handleShuffleSpotlight = () => {
    if (entries.length <= 1) return;
    let next: IndexedEntry;
    do {
      next = entries[Math.floor(Math.random() * entries.length)];
    } while (next.id === spotlight.entry.id);
    setSpotlight({ entry: next, isRandom: true });
  };

  const handleSearchSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    setQuery(inputQuery);
    setShown(PAGE_SIZE);
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      searchInputRef.current?.blur();
    }
    const immediate = filterAndScoreFromList(entries, {
      query: inputQuery,
      mode,
      letter,
      pos,
    });
    if (immediate.length > 0) {
      selectEntry(immediate[0].id, true);
      if (typeof window !== 'undefined' && window.innerWidth > 900) {
        firstCardRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  };

  const handleClearSearch = () => {
    setInputQuery('');
    setQuery('');
    setShown(PAGE_SIZE);
    searchInputRef.current?.focus();
  };

  const handleInsertChar = (ch: string) => {
    const input = searchInputRef.current;
    if (!input) return;
    input.focus();
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    const nextValue = input.value.slice(0, start) + ch + input.value.slice(end);
    setInputQuery(nextValue);
    window.requestAnimationFrame(() => {
      input.selectionStart = input.selectionEnd = start + ch.length;
    });
  };

  const handleResetFilters = () => {
    setInputQuery('');
    setQuery('');
    setLetter('');
    setPos('');
    setShown(PAGE_SIZE);
  };

  const scrollDockToTop = useCallback(() => {
    const dock = dockRef.current;
    if (!dock || typeof window === 'undefined') return;
    const alignDock = () => {
      const topbarHeight =
        topbarRef.current?.getBoundingClientRect().height ??
        (window.innerWidth <= 700 ? 48 : 58);
      const rect = dock.getBoundingClientRect();
      if (rect.top > topbarHeight + 2) {
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({
          top: window.scrollY + rect.top - topbarHeight,
          behavior: prefersReduced ? 'auto' : 'smooth',
        });
      }
    };
    alignDock();
    if (window.innerWidth <= 700) {
      window.setTimeout(alignDock, 260);
    }
  }, []);

  const resultsAnimKey = `${mode}|${letter}|${pos}|${query}`;
  const resultTitle = query
    ? `Hasil untuk “${query}”`
    : letter
      ? `Huruf ${letter}`
      : 'Semua kata';

  return (
    <div className={`app-shell${kbOpen ? ' kb-open' : ''}`}>
      <TopNav
        topbarRef={topbarRef}
        activeTab={activeTab}
        savedCount={savedIds.length}
        onBrandClick={handleBrandClick}
        onSwitchTab={switchTab}
      />

      <div className="app-content">
        {activeTab === 'kamus' ? (
          <HeroSpotlight
            stats={stats}
            spotlight={spotlight}
            onOpenDetail={openEntryFromElsewhere}
            onShuffle={handleShuffleSpotlight}
          />
        ) : null}

        <div id="pane-kamus" role="tabpanel" className="tab-pane" hidden={activeTab !== 'kamus'}>
          <SearchDock
            dockRef={dockRef}
            searchInputRef={searchInputRef}
            inputQuery={inputQuery}
            query={query}
            mode={mode}
            letter={letter}
            pos={pos}
            alphaCounts={alphaCounts}
            posCounts={posCounts}
            searchFocused={searchFocused}
            charTrayPinned={charTrayPinned}
            filterDrawerOpen={filterDrawerOpen}
            onInputChange={setInputQuery}
            onSearchSubmit={handleSearchSubmit}
            onSearchFocus={() => {
              setSearchFocused(true);
              scrollDockToTop();
            }}
            onSearchClick={scrollDockToTop}
            onSearchBlur={() => setSearchFocused(false)}
            onClearSearch={handleClearSearch}
            onToggleCharTray={() => setCharTrayPinned((prev) => !prev)}
            onInsertChar={handleInsertChar}
            onModeChange={(next) => {
              setMode(next);
              setShown(PAGE_SIZE);
            }}
            onLetterChange={(next) => {
              setLetter(next);
              setShown(PAGE_SIZE);
            }}
            onPosToggle={(next) => {
              setPos((prev) => (prev === next ? '' : next));
              setShown(PAGE_SIZE);
            }}
            onResetFilters={handleResetFilters}
            onToggleFilterDrawer={() => {
              if (typeof window !== 'undefined' && window.innerWidth <= 900) {
                searchInputRef.current?.blur();
              }
              setFilterDrawerOpen((prev) => !prev);
            }}
            onCloseFilterDrawer={() => setFilterDrawerOpen(false)}
          />

          <main className="main">
            <div className="wrap">
              <div key={resultsAnimKey} className="result-head results-stage">
                <h2>{resultTitle}</h2>
                <span className="count">
                  {(isFullCorpus || query.trim() || letter || pos
                    ? results.length
                    : stats.entries
                  ).toLocaleString('id-ID')}{' '}
                  kata
                  {(isFullCorpus ? results.length : stats.entries) > shown
                    ? ` · menampilkan ${Math.min(shown, results.length)}`
                    : ''}
                </span>
              </div>

              <div className="layout">
                <ResultList
                  resultsAnimKey={resultsAnimKey}
                  results={results}
                  shown={shown}
                  mode={mode}
                  query={query}
                  effectiveSelectedId={effectiveSelectedId}
                  firstCardRef={firstCardRef}
                  onSelectEntry={selectEntry}
                  onSelectSuggestion={(term) => {
                    setInputQuery(term);
                    setQuery(term);
                    setMode('all');
                    setLetter('');
                    setPos('');
                    setShown(PAGE_SIZE);
                  }}
                  onLoadMore={() => setShown((prev) => prev + PAGE_SIZE)}
                />

                <EntryDetailPanel
                  entry={selectedEntry}
                  entries={entries}
                  sheetOpen={sheetOpen}
                  isSaved={selectedEntry ? savedIds.includes(selectedEntry.id) : false}
                  onToggleSave={toggleSave}
                  onSelectEntry={selectEntry}
                  onCloseSheet={closeSheet}
                />
              </div>
            </div>
          </main>
        </div>

        <QuizTab
          active={activeTab === 'kuis'}
          entries={entries}
          onOpenDetail={openEntryFromElsewhere}
        />

        <SavedTab
          active={activeTab === 'tersimpan'}
          entries={entries}
          savedIds={savedIds}
          onOpenEntry={openEntryFromElsewhere}
          onRemoveSaved={toggleSave}
          onGoBrowse={() => switchTab('kamus')}
        />

        <GuideTab active={activeTab === 'panduan'} posCounts={posCounts} />

        <AboutTab active={activeTab === 'tentang'} stats={stats} posCounts={posCounts} />
      </div>

      {/* Sticky footer untuk Desktop/Tablet (> 700px); di mobile disembunyikan & tampil di tab Tentang */}
      <footer className="sticky-footer">
        <div className="wrap sticky-footer-inner">
          <SourceAttribution
            textClassName="sticky-footer-text"
            creditClassName="sticky-footer-credit"
          />
        </div>
      </footer>

      <BottomNav activeTab={activeTab} savedCount={savedIds.length} onSwitchTab={switchTab} />
    </div>
  );
}
