'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  type Entry,
  type IndexedEntry,
  buildSlugMap,
  indexEntries,
} from '../lib/dictionary-core';

const CORPUS_URL = '/data/kamus.json';

let cachedCorpus: IndexedEntry[] | null = null;
let inflightRequest: Promise<IndexedEntry[]> | null = null;

function loadFullCorpus(): Promise<IndexedEntry[]> {
  if (cachedCorpus) return Promise.resolve(cachedCorpus);
  if (!inflightRequest) {
    inflightRequest = fetch(CORPUS_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<Entry[]>;
      })
      .then((raw) => {
        const indexed = indexEntries(raw);
        cachedCorpus = indexed;
        return indexed;
      })
      .catch((err) => {
        inflightRequest = null;
        throw err;
      });
  }
  return inflightRequest;
}

export function useDictionaryCorpus(initialEntries: IndexedEntry[]) {
  const [entries, setEntries] = useState<IndexedEntry[]>(() => cachedCorpus ?? initialEntries);
  const [isFullCorpus, setIsFullCorpus] = useState<boolean>(() => Boolean(cachedCorpus));

  useEffect(() => {
    if (cachedCorpus) return;
    let active = true;
    loadFullCorpus()
      .then((full) => {
        if (!active) return;
        setEntries(full);
        setIsFullCorpus(true);
      })
      .catch(() => {
        // Keep initial SSR entries if network & cache are both unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const slugMap = useMemo(() => buildSlugMap(entries), [entries]);

  const getEntryById = useCallback(
    (id: number): IndexedEntry | undefined => entries[id],
    [entries],
  );

  const getEntryBySlug = useCallback(
    (slug: string): IndexedEntry | undefined => slugMap.get(slug),
    [slugMap],
  );

  return { entries, isFullCorpus, getEntryById, getEntryBySlug };
}
