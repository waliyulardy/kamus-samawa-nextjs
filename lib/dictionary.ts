import data from '../data/kamus_samawa_lengkap.json' with { type: 'json' };
import {
  type AlphaCount,
  type DictionaryStats,
  type Entry,
  type IndexedEntry,
  POS_ORDER,
  type PosCount,
  type SearchMode,
  buildSlugMap,
  filterAndScoreFromList,
  findSublemmaInList,
  indexEntries,
} from './dictionary-core.ts';

export * from './dictionary-core.ts';

export const entries = data as Entry[];
export const indexedEntries: IndexedEntry[] = indexEntries(entries);

const entryBySlugMap = buildSlugMap(indexedEntries);

export function getEntryBySlug(slug: string): IndexedEntry | undefined {
  return entryBySlugMap.get(slug);
}

export function getAdjacentEntries(id: number): {
  prev: IndexedEntry | null;
  next: IndexedEntry | null;
} {
  return {
    prev: id > 0 ? indexedEntries[id - 1] : null,
    next: id < indexedEntries.length - 1 ? indexedEntries[id + 1] : null,
  };
}

export const dictionaryStats: DictionaryStats = indexedEntries.reduce(
  (acc, e) => {
    acc.entries += 1;
    acc.sublemmas += e.sublemmas?.length ?? 0;
    if (e.example_samawa) acc.withExample += 1;
    if (e.dialects) acc.withDialect += 1;
    return acc;
  },
  { entries: 0, sublemmas: 0, withExample: 0, withDialect: 0 },
);

export const alphaCounts: AlphaCount[] = (() => {
  const counts: Record<string, number> = {};
  for (const e of indexedEntries) {
    counts[e.letter] = (counts[e.letter] || 0) + 1;
  }
  return Object.keys(counts)
    .sort((a, b) => {
      const na = a === 'Ó' ? 'O~' : a;
      const nb = b === 'Ó' ? 'O~' : b;
      return na < nb ? -1 : 1;
    })
    .map((letter) => ({ letter, count: counts[letter] }));
})();

export const posCounts: PosCount[] = (() => {
  const counts: Record<string, number> = {};
  for (const e of indexedEntries) {
    if (!e.pos) continue;
    counts[e.pos] = (counts[e.pos] || 0) + 1;
  }
  return Object.keys(counts)
    .sort((a, b) => {
      const ia = POS_ORDER.indexOf(a);
      const ib = POS_ORDER.indexOf(b);
      const oa = ia === -1 ? 99 : ia;
      const ob = ib === -1 ? 99 : ib;
      return oa - ob || counts[b] - counts[a];
    })
    .map((pos) => ({ pos, count: counts[pos] }));
})();

export function filterAndScoreEntries(options: {
  query: string;
  mode: SearchMode;
  letter: string;
  pos: string;
}): IndexedEntry[] {
  return filterAndScoreFromList(indexedEntries, options);
}

export function findSublemmaTarget(term: string): IndexedEntry | undefined {
  return findSublemmaInList(indexedEntries, term);
}
