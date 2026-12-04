'use client';

import { useCallback, useEffect, useState } from 'react';
import { type IndexedEntry } from '../lib/dictionary-core';

// Saved words are persisted by slug (stable across data corrections/reordering).
// The legacy key stored array indexes and is migrated once on load.
const SAVED_STORAGE_KEY = 'kamus-samawa-saved-v2';
const LEGACY_SAVED_STORAGE_KEY = 'kamus-samawa-saved';

export function useSavedWords(
  entries: IndexedEntry[],
  isFullCorpus: boolean,
  getEntryBySlug: (slug: string) => IndexedEntry | undefined,
) {
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [savedLoaded, setSavedLoaded] = useState(false);

  useEffect(() => {
    if (!isFullCorpus || savedLoaded) return;
    const rafId = window.requestAnimationFrame(() => {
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
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [isFullCorpus, savedLoaded, entries, getEntryBySlug]);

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

  const toggleSave = useCallback((id: number) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }, []);

  return { savedIds, toggleSave };
}
