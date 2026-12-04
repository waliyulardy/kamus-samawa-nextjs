'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDictionaryCorpus } from '../hooks/useDictionaryCorpus';
import {
  type AlphaCount,
  type DictionaryStats,
  type IndexedEntry,
  type PosCount,
  type SearchMode,
  filterAndScoreFromList,
  getDailyEntryFromList,
  posShort,
} from '../lib/dictionary-core';
import { AboutTab } from './AboutTab';
import { EntryDetailPanel } from './EntryDetailPanel';
import { GuideTab } from './GuideTab';
import { HighlightedText } from './HighlightedText';
import { PwaInstallButton } from './PwaInstallButton';
import { QuizTab } from './QuizTab';
import { SavedTab } from './SavedTab';
import { SourceAttribution } from './SourceAttribution';
import { ThemeToggle } from './ThemeToggle';

type TabKey = 'kamus' | 'kuis' | 'tersimpan' | 'panduan' | 'tentang';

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
// Saved words are persisted by slug (stable across data corrections/reordering).
// The legacy key stored array indexes and is migrated once on load.
const SAVED_STORAGE_KEY = 'kamus-samawa-saved-v2';
const LEGACY_SAVED_STORAGE_KEY = 'kamus-samawa-saved';
const SPECIAL_CHARS = [
  { ch: 'é', title: 'Sisipkan é' },
  { ch: 'ě', title: 'Sisipkan ě' },
  { ch: 'ó', title: 'Sisipkan ó' },
  { ch: "'", title: "Sisipkan tanda petik (bunyi hamzah, seperti pada do')" },
];
const EMPTY_SUGGESTIONS = ['makan', 'rumah', 'orang', 'pergi', 'air', 'anak'];

/** Keeps a collapsible panel mounted through its smooth CSS open/close transitions. */
function useAnimatedPresence(open: boolean, exitMs = 210) {
  const [rendered, setRendered] = useState(open);
  const [active, setActive] = useState(open);
  const [settled, setSettled] = useState(open);

  if (open && !rendered) {
    setRendered(true);
  }

  useEffect(() => {
    if (open) {
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        setActive(false);
        setSettled(false);
        raf2 = window.requestAnimationFrame(() => setActive(true));
      });
      const settleTimer = window.setTimeout(() => setSettled(true), 240);
      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
        window.clearTimeout(settleTimer);
      };
    }
    if (!rendered) return;
    const exitTimer = window.setTimeout(() => setRendered(false), exitMs);
    return () => window.clearTimeout(exitTimer);
  }, [open, rendered, exitMs]);

  return { mounted: rendered, active: open && active, settled: open && settled };
}

type KamusAppProps = {
  initialEntries: IndexedEntry[];
  stats: DictionaryStats;
  alphaCounts: AlphaCount[];
  posCounts: PosCount[];
};

function TabIcon({ tab }: { tab: TabKey }) {
  if (tab === 'kamus') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.8-3.8" />
      </svg>
    );
  }
  if (tab === 'kuis') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M3 9h18" />
        <path d="M8 15h5" />
      </svg>
    );
  }
  if (tab === 'tersimpan') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      </svg>
    );
  }
  if (tab === 'panduan') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z" />
        <path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}

export function KamusApp({
  initialEntries,
  stats,
  alphaCounts,
  posCounts,
}: KamusAppProps) {
  const { entries, isFullCorpus, getEntryBySlug } = useDictionaryCorpus(initialEntries);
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
  const [kbOpen, setKbOpen] = useState(false);

  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [savedLoaded, setSavedLoaded] = useState(false);
  const [urlHydrated, setUrlHydrated] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const topbarRef = useRef<HTMLElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const firstCardRef = useRef<HTMLButtonElement>(null);
  const sheetHistoryPushedRef = useRef(false);
  const pendingUrlKataRef = useRef<string | null>(null);

  // Hydrate URL params once on client mount (without waiting for full JSON fetch)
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

  // Once the full 3,105-entry corpus is loaded, resolve daily spotlight, ?kata= slug, and saved words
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

      if (!savedLoaded) {
        try {
          const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
          if (raw) {
            const parsed: unknown = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              const ids = parsed
                .map((slug) => (typeof slug === 'string' ? getEntryBySlug(slug)?.id : undefined))
                .filter((id): id is number => typeof id === 'number');
              setSavedIds([...new Set(ids)]);
            }
          } else {
            const legacyRaw = window.localStorage.getItem(LEGACY_SAVED_STORAGE_KEY);
            if (legacyRaw) {
              const parsed: unknown = JSON.parse(legacyRaw);
              if (Array.isArray(parsed)) {
                const ids = parsed.filter(
                  (id): id is number =>
                    typeof id === 'number' && Number.isInteger(id) && Boolean(entries[id]),
                );
                setSavedIds([...new Set(ids)]);
              }
              window.localStorage.removeItem(LEGACY_SAVED_STORAGE_KEY);
            }
          }
        } catch {
          // ignore storage errors
        } finally {
          setSavedLoaded(true);
        }
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [isFullCorpus, entries, getEntryBySlug, savedLoaded]);

  useEffect(() => {
    if (!savedLoaded || !isFullCorpus) return;
    try {
      const slugs = savedIds
        .map((id) => entries[id]?.slug)
        .filter((slug): slug is string => Boolean(slug));
      window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(slugs));
    } catch {
      // ignore storage errors
    }
  }, [savedIds, savedLoaded, isFullCorpus, entries]);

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

  // Track mobile virtual keyboard state & live visualViewport height (--vvh)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const root = document.documentElement;
    let lastWidth = window.innerWidth;
    let maxHeight = window.visualViewport?.height ?? window.innerHeight;
    let wasShrunk = false;

    const updateViewport = () => {
      const vvHeight = window.visualViewport?.height ?? window.innerHeight;
      const vw = window.innerWidth;

      if (Math.abs(vw - lastWidth) > 40) {
        lastWidth = vw;
        maxHeight = vvHeight;
        wasShrunk = false;
      } else {
        maxHeight = Math.max(maxHeight, vvHeight, window.innerHeight);
      }

      root.style.setProperty('--vvh', `${Math.round(vvHeight)}px`);
      const isNarrow = vw <= 700;
      const shrunkByKb = isNarrow && maxHeight - vvHeight > 110;

      if (wasShrunk && !shrunkByKb && document.activeElement === searchInputRef.current) {
        searchInputRef.current?.blur();
      }
      wasShrunk = shrunkByKb;
      setKbOpen(shrunkByKb);
    };

    const onOrientationChange = () => {
      window.setTimeout(() => {
        maxHeight = window.visualViewport?.height ?? window.innerHeight;
        lastWidth = window.innerWidth;
        wasShrunk = false;
        updateViewport();
      }, 200);
    };

    updateViewport();
    const vv = window.visualViewport;
    vv?.addEventListener('resize', updateViewport);
    window.addEventListener('resize', updateViewport);
    window.addEventListener('orientationchange', onOrientationChange);
    return () => {
      vv?.removeEventListener('resize', updateViewport);
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('orientationchange', onOrientationChange);
      root.style.removeProperty('--vvh');
    };
  }, []);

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

  const toggleSave = useCallback((id: number) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }, []);

  const handleShuffleSpotlight = () => {
    if (entries.length <= 1) return;
    let next: IndexedEntry;
    do {
      next = entries[Math.floor(Math.random() * entries.length)];
    } while (next.id === spotlight.entry.id);
    setSpotlight({ entry: next, isRandom: true });
  };

  const handleSearchSubmit = (ev: React.FormEvent) => {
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

  const activeFilterCount = (letter ? 1 : 0) + (pos ? 1 : 0);
  const showCharTray = searchFocused || charTrayPinned;
  const charTrayPresence = useAnimatedPresence(showCharTray, 200);
  const filterDrawerPresence = useAnimatedPresence(filterDrawerOpen, 220);
  const showFilterChipStrip = activeFilterCount > 0 || Boolean(query);
  const resultsAnimKey = `${mode}|${letter}|${pos}|${query}`;

  const resultTitle = query
    ? `Hasil untuk “${query}”`
    : letter
      ? `Huruf ${letter}`
      : 'Semua kata';

  const visibleSlice = results.slice(0, shown);

  const renderFilterControls = () => (
    <>
      <p className="filter-label">Jelajah abjad</p>
      <div className="alpha">
        <button
          type="button"
          aria-pressed={letter === '' ? 'true' : 'false'}
          onClick={() => {
            setLetter('');
            setShown(PAGE_SIZE);
          }}
        >
          Semua
        </button>
        {alphaCounts.map(({ letter: L, count }) => (
          <button
            key={L}
            type="button"
            aria-pressed={letter === L ? 'true' : 'false'}
            onClick={() => {
              setLetter(L);
              setShown(PAGE_SIZE);
            }}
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
            onClick={() => {
              setPos((prev) => (prev === p ? '' : p));
              setShown(PAGE_SIZE);
            }}
          >
            <b>{p}</b>
            {posShort(p)} · {count.toLocaleString('id-ID')}
          </button>
        ))}
      </div>
    </>
  );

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

  return (
    <div className={`app-shell${kbOpen ? ' kb-open' : ''}`}>
      {/* Sticky Top App Bar: selalu ada di semua tab */}
      <header className="topbar" ref={topbarRef}>
        <div className="wrap topbar-inner">
          <button
            type="button"
            className="topbar-brand"
            onClick={handleBrandClick}
            data-tip="Kembali ke beranda"
            data-tip-align="start"
          >
            <svg
              className="topbar-logo"
              viewBox="0 0 64 64"
              aria-hidden="true"
            >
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
              onClick={() => switchTab('kamus')}
            >
              <TabIcon tab="kamus" />
              <span>Leksikon</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-controls="pane-kuis"
              aria-selected={activeTab === 'kuis' ? 'true' : 'false'}
              onClick={() => switchTab('kuis')}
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
              onClick={() => switchTab('tersimpan')}
            >
              <TabIcon tab="tersimpan" />
              <span>Tersimpan</span>
              <span className="tab-badge">{savedIds.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-controls="pane-panduan"
              aria-selected={activeTab === 'panduan' ? 'true' : 'false'}
              onClick={() => switchTab('panduan')}
            >
              <TabIcon tab="panduan" />
              <span>
                <span className="tab-long">Tata </span>Fonologi &amp; Dialek
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-controls="pane-tentang"
              aria-selected={activeTab === 'tentang' ? 'true' : 'false'}
              onClick={() => switchTab('tentang')}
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

      <div className="app-content">
      {activeTab === 'kamus' ? (
        <section className="hero">
          <div className="wrap">
            <div className="hero-top">
              <div>
                <h1>
                  Kamus <em>Samawa</em> — Indonesia
                </h1>
                <p className="lead">
                  Cari kata dalam <strong>bahasa Samawa (Sumbawa)</strong> dan temukan
                  artinya dalam bahasa Indonesia — lengkap dengan contoh kalimat, varian
                  dialek, dan kata turunan. Bisa juga dibalik: ketik kata Indonesia untuk
                  menemukan padanannya dalam bahasa Samawa.
                </p>
              </div>
            </div>

            <div className="stats" aria-label="Statistik kamus">
              <span className="stat">
                <b>{stats.entries.toLocaleString('id-ID')}</b> lema
              </span>
              <span className="stat">
                <b>{stats.sublemmas.toLocaleString('id-ID')}</b> sublema / kata
                turunan
              </span>
              <span className="stat">
                <b>{stats.withExample.toLocaleString('id-ID')}</b> entri
                bercontoh kalimat
              </span>
              <span className="stat">
                <b>{stats.withDialect.toLocaleString('id-ID')}</b> entri dengan
                varian dialek
              </span>
            </div>

            <div className="spotlight" aria-live="polite">
              <span className="spotlight-badge">
                {spotlight.isRandom ? 'Kata acak' : 'Kata hari ini'}
              </span>
              <div className="spotlight-body">
                <div className="spotlight-word">
                  {spotlight.entry.lemma}{' '}
                  <span>
                    {[spotlight.entry.syllables, posShort(spotlight.entry.pos)]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </div>
                <div className="spotlight-def">{spotlight.entry.definition}</div>
                {spotlight.entry.example_samawa ? (
                  <div className="spotlight-ex">
                    <i>“{spotlight.entry.example_samawa}”</i>
                    {spotlight.entry.example_id ? ` — ${spotlight.entry.example_id}` : ''}
                  </div>
                ) : null}
              </div>
              <div className="spotlight-actions">
                <button
                  className="btn-ghost"
                  type="button"
                  onClick={() => openEntryFromElsewhere(spotlight.entry.id)}
                >
                  Lihat detail
                </button>
                <button
                  className="btn-ghost"
                  type="button"
                  data-tip="Tampilkan kata acak lain"
                  data-tip-pos="top"
                  aria-label="Kata acak lain"
                  onClick={handleShuffleSpotlight}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M16 3h5v5" />
                    <path d="M4 20 21 3" />
                    <path d="M21 16v5h-5" />
                    <path d="m15 15 6 6" />
                    <path d="M4 4l5 5" />
                  </svg>
                  Acak
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <div id="pane-kamus" role="tabpanel" className="tab-pane" hidden={activeTab !== 'kamus'}>
        {/* Compact Sticky Search + Direction + Contextual Chars + Filter Trigger */}
        <div className="dock" ref={dockRef}>
          <div className="wrap">
            <div className="dock-main">
              <form className="searchbox" role="search" onSubmit={handleSearchSubmit}>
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
                  onFocus={() => {
                    setSearchFocused(true);
                    scrollDockToTop();
                  }}
                  onClick={scrollDockToTop}
                  onBlur={() => setSearchFocused(false)}
                  onChange={(ev) => setInputQuery(ev.target.value)}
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
                  onClick={() => setCharTrayPinned((prev) => !prev)}
                >
                  é·ě
                </button>
                <button
                  type="button"
                  className={`clear-btn${inputQuery ? ' show' : ''}`}
                  onMouseDown={(ev) => ev.preventDefault()}
                  onClick={handleClearSearch}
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
                    onClick={() => {
                      setMode('all');
                      setShown(PAGE_SIZE);
                    }}
                  >
                    Semua
                  </button>
                  <button
                    type="button"
                    aria-pressed={mode === 'samawa' ? 'true' : 'false'}
                    onClick={() => {
                      setMode('samawa');
                      setShown(PAGE_SIZE);
                    }}
                  >
                    <span className="dir-full">Samawa → Indonesia</span>
                    <span className="dir-short">Samawa → ID</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={mode === 'indo' ? 'true' : 'false'}
                    onClick={() => {
                      setMode('indo');
                      setShown(PAGE_SIZE);
                    }}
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
                  onClick={() => {
                    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
                      searchInputRef.current?.blur();
                    }
                    setFilterDrawerOpen((prev) => !prev);
                  }}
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
                        onClick={() => handleInsertChar(item.ch)}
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
                    onClick={handleClearSearch}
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
                    onClick={() => {
                      setLetter('');
                      setShown(PAGE_SIZE);
                    }}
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
                    onClick={() => {
                      setPos('');
                      setShown(PAGE_SIZE);
                    }}
                    data-tip="Hapus filter kelas kata"
                    data-tip-pos="top"
                  >
                    <span>
                      {pos} · {posShort(pos)}
                    </span>
                    <span aria-hidden="true">×</span>
                  </button>
                ) : null}
                <button
                  type="button"
                  className="chip-reset"
                  onClick={handleResetFilters}
                >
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
                        onClick={() => setFilterDrawerOpen(false)}
                      >
                        Selesai
                      </button>
                    </div>
                    {renderFilterControls()}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>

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
              <div key={resultsAnimKey} className="results-stage">
                {results.length === 0 ? (
                  <div className="empty">
                    <h3>Tidak ada kata yang cocok</h3>
                    <p>
                      Coba ejaan lain — pencarian ini tidak peka huruf besar dan aksen,
                      jadi <b>bale</b> juga menemukan <b>balé</b>. Periksa juga arah
                      pencarian di atas: mode Samawa hanya mencari lema Samawa, mode
                      Indonesia hanya mencari arti &amp; contoh Indonesianya.
                    </p>
                    <div className="suggest">
                      {EMPTY_SUGGESTIONS.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => {
                            setInputQuery(term);
                            setQuery(term);
                            setMode('all');
                            setLetter('');
                            setPos('');
                            setShown(PAGE_SIZE);
                          }}
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="list">
                      {visibleSlice.map((e, idx) => {
                        const sublemmas = e.sublemmas ?? [];
                        return (
                          <button
                            key={e.id}
                            ref={idx === 0 ? firstCardRef : undefined}
                            type="button"
                            className={`card${e.id === effectiveSelectedId ? ' selected' : ''}`}
                            onClick={() => selectEntry(e.id, true)}
                          >
                            <span className="card-top">
                              <span className="lemma">
                                {mode === 'indo' ? (
                                  e.lemma
                                ) : (
                                  <HighlightedText text={e.lemma} query={query} />
                                )}
                              </span>
                              {e.syllables ? (
                                <span className="syll">{e.syllables}</span>
                              ) : null}
                              {e.pos ? (
                                <span className="pos-badge">
                                  {e.pos} · {posShort(e.pos)}
                                </span>
                              ) : null}
                              {e.dialects ? (
                                <span className="dialect-badge">
                                  dialek: {e.dialects}
                                </span>
                              ) : null}
                            </span>

                            <span className="card-def">
                              {mode === 'samawa' ? (
                                e.definition
                              ) : (
                                <HighlightedText text={e.definition} query={query} />
                              )}
                            </span>

                            {e.example_samawa ? (
                              <span className="card-ex">
                                <i>“{e.example_samawa}”</i>
                                {e.example_id ? (
                                  <>
                                    <br />
                                    {mode === 'samawa' ? (
                                      e.example_id
                                    ) : (
                                      <HighlightedText
                                        text={e.example_id}
                                        query={query}
                                      />
                                    )}
                                  </>
                                ) : null}
                              </span>
                            ) : null}

                            {sublemmas.length > 0 ? (
                              <span className="card-sub">
                                {sublemmas.length} kata turunan:{' '}
                                {sublemmas
                                  .slice(0, 3)
                                  .map((s) => s.term)
                                  .join(', ')}
                                {sublemmas.length > 3 ? ', …' : ''}
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>

                    {results.length > shown ? (
                      <button
                        type="button"
                        className="loadmore"
                        onClick={() => setShown((prev) => prev + PAGE_SIZE)}
                      >
                        Muat lebih banyak (
                        {(results.length - shown).toLocaleString('id-ID')} lagi)
                      </button>
                    ) : null}
                  </>
                )}
              </div>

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

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav className="bottom-nav" role="tablist" aria-label="Navigasi utama mobile">
        <button
          type="button"
          role="tab"
          aria-controls="pane-kamus"
          aria-selected={activeTab === 'kamus' ? 'true' : 'false'}
          onClick={() => switchTab('kamus')}
        >
          <TabIcon tab="kamus" />
          <span>Leksikon</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-controls="pane-kuis"
          aria-selected={activeTab === 'kuis' ? 'true' : 'false'}
          onClick={() => switchTab('kuis')}
        >
          <TabIcon tab="kuis" />
          <span>Kuis</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-controls="pane-tersimpan"
          aria-selected={activeTab === 'tersimpan' ? 'true' : 'false'}
          onClick={() => switchTab('tersimpan')}
        >
          <span className="bottom-nav-icwrap">
            <TabIcon tab="tersimpan" />
            {savedIds.length > 0 ? (
              <span className="bottom-nav-badge">{savedIds.length}</span>
            ) : null}
          </span>
          <span>Tersimpan</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-controls="pane-panduan"
          aria-selected={activeTab === 'panduan' ? 'true' : 'false'}
          onClick={() => switchTab('panduan')}
        >
          <TabIcon tab="panduan" />
          <span>Fonologi</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-controls="pane-tentang"
          aria-selected={activeTab === 'tentang' ? 'true' : 'false'}
          onClick={() => switchTab('tentang')}
        >
          <TabIcon tab="tentang" />
          <span>Tentang</span>
        </button>
      </nav>
    </div>
  );
}
