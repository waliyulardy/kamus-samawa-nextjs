import data from '../data/kamus_samawa_lengkap.json';

export type Sublemma = {
  term: string;
  pos?: string;
  def?: string;
};

export type Entry = {
  lemma: string;
  syllables?: string;
  pos?: string;
  definition: string;
  dialects?: string;
  example_samawa?: string;
  example_id?: string;
  sublemmas?: Sublemma[];
};

export type SearchMode = 'all' | 'samawa' | 'indo';

export const SITE_URL = 'https://kamussumbawa.waliyulardy.id';
export const SOURCE_PDF_URL =
  'https://repositori.kemendikdasmen.go.id/23862/1/KAMUS%20SAMAWA%20INDONESIA.pdf';
export const AUTHOR_SITE_URL = 'https://waliyulardy.id';

export type IndexedEntry = Entry & {
  id: number;
  slug: string;
  fLemma: string;
  fDef: string;
  fExSamawa: string;
  fExIndo: string;
  letter: string;
};

export const entries = data as Entry[];

export const POS_LABEL: Record<string, string> = {
  n: 'nomina · kata benda',
  v: 'verba · kata kerja',
  a: 'adjektiva · kata sifat',
  adv: 'adverbia · kata keterangan',
  num: 'numeralia · kata bilangan',
  pron: 'pronomina · kata ganti',
  pre: 'preposisi · kata depan',
  prep: 'preposisi · kata depan',
  par: 'partikel',
  p: 'partikel',
  konj: 'konjungsi · kata hubung',
  interj: 'interjeksi · kata seru',
};

export function posShort(pos?: string): string {
  if (!pos) return '';
  const s = POS_LABEL[pos];
  return s ? s.split(' · ')[0] : pos;
}

export function posFull(pos?: string): string {
  if (!pos) return '';
  return POS_LABEL[pos] || pos;
}

// Slug per kata, untuk URL /kata/<slug> — dipakai generateStaticParams.
// Normalisasi NFD dulu supaya balé -> bale, désa -> desa, dósa -> dosa (3.105 lema 100% unik).
export function slugify(lemma: string): string {
  return lemma
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9' -]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/'/g, '');
}

// Normalisasi pencarian: tidak peka aksen dan apostrof,
// supaya balé = bale, dan do / do' / do’ semuanya ketemu.
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘`´']/g, '');
}

export function fold(str?: string): string {
  if (!str) return '';
  return normalize(str);
}

export function getEntryLetter(lemma: string): string {
  const c = fold(lemma).charAt(0).toUpperCase();
  return /[A-Z]/.test(c) ? c : 'Ó';
}

export const indexedEntries: IndexedEntry[] = entries.map((e, i) => ({
  ...e,
  id: i,
  slug: slugify(e.lemma),
  fLemma: fold(e.lemma),
  fDef: fold(e.definition),
  fExSamawa: fold(e.example_samawa),
  fExIndo: fold(e.example_id),
  letter: getEntryLetter(e.lemma),
}));

const entryBySlugMap = new Map<string, IndexedEntry>(
  indexedEntries.map((e) => [e.slug, e]),
);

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

export function buildWordMetaDescription(entry: Entry): string {
  const posText = entry.pos ? ` (${posShort(entry.pos)})` : '';
  const def = entry.definition.replace(/\s+/g, ' ').trim();
  const base = `Arti kata "${entry.lemma}"${posText} dalam bahasa Samawa (Sumbawa): ${def}`;
  const endsPunct = /[.!?]$/.test(base);
  const suffix = entry.example_samawa
    ? `${endsPunct ? '' : '.'} Contoh: "${entry.example_samawa}".`
    : '';
  const full = `${base}${suffix}`;
  if (full.length <= 160) return full;
  if (base.length <= 160) return base;
  return `${base.slice(0, 157).trimEnd()}…`;
}

export const dictionaryStats = indexedEntries.reduce(
  (acc, e) => {
    acc.entries += 1;
    acc.sublemmas += e.sublemmas?.length ?? 0;
    if (e.example_samawa) acc.withExample += 1;
    if (e.dialects) acc.withDialect += 1;
    return acc;
  },
  { entries: 0, sublemmas: 0, withExample: 0, withDialect: 0 },
);

export const alphaCounts: { letter: string; count: number }[] = (() => {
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

const POS_ORDER = ['n', 'v', 'a', 'adv', 'num', 'pron', 'par', 'konj', 'pre', 'p', 'prep', 'interj'];

export const posCounts: { pos: string; count: number }[] = (() => {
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

export function highlightParts(
  text: string,
  query: string,
): { before: string; match: string; after: string } | null {
  if (!query || !text) return null;
  const fq = fold(query).trim();
  if (!fq) return null;
  const ft = fold(text);
  const idx = ft.indexOf(fq);
  if (idx === -1) return null;

  const map: number[] = [];
  let fi = 0;
  for (let i = 0; i < text.length; i++) {
    const fch = fold(text[i]);
    for (let j = 0; j < fch.length; j++) {
      map[fi] = i;
      fi++;
    }
  }

  const startOrig = map[idx];
  const endFold = idx + fq.length - 1;
  const endOrig = (map[endFold] !== undefined ? map[endFold] : text.length - 1) + 1;
  if (startOrig === undefined) return null;

  return {
    before: text.slice(0, startOrig),
    match: text.slice(startOrig, endOrig),
    after: text.slice(endOrig),
  };
}

export function scoreEntry(e: IndexedEntry, fq: string, mode: SearchMode): number {
  let best = -1;
  const inSamawa = mode !== 'indo';
  const inIndo = mode !== 'samawa';

  if (inSamawa) {
    if (e.fLemma === fq) best = Math.max(best, 100);
    else if (e.fLemma.indexOf(fq) === 0) best = Math.max(best, 80);
    else if (e.fLemma.indexOf(fq) !== -1) best = Math.max(best, 60);

    for (const s of e.sublemmas ?? []) {
      const ft = fold(s.term);
      if (ft === fq) best = Math.max(best, 55);
      else if (ft.indexOf(fq) !== -1) best = Math.max(best, 40);
    }

    if (e.fExSamawa.indexOf(fq) !== -1) best = Math.max(best, 18);
  }

  if (inIndo) {
    const defIdx = e.fDef.indexOf(fq);
    if (defIdx !== -1) {
      const atBoundary = defIdx === 0 || /[;,\s]/.test(e.fDef.charAt(defIdx - 1));
      best = Math.max(best, atBoundary ? 50 : 35);
    }

    for (const s of e.sublemmas ?? []) {
      if (fold(s.def).indexOf(fq) !== -1) best = Math.max(best, 30);
    }

    if (e.fExIndo.indexOf(fq) !== -1) best = Math.max(best, 15);
  }

  return best;
}

export function filterAndScoreEntries(options: {
  query: string;
  mode: SearchMode;
  letter: string;
  pos: string;
}): IndexedEntry[] {
  const { query, mode, letter, pos } = options;
  const fq = fold(query).trim();

  const filtered = indexedEntries.filter((e) => {
    if (letter && e.letter !== letter) return false;
    if (pos && e.pos !== pos) return false;
    return true;
  });

  if (!fq) return filtered;

  const scored: { e: IndexedEntry; s: number }[] = [];
  for (const e of filtered) {
    const s = scoreEntry(e, fq, mode);
    if (s >= 0) scored.push({ e, s });
  }
  scored.sort((a, b) => b.s - a.s || (a.e.lemma < b.e.lemma ? -1 : 1));
  return scored.map((x) => x.e);
}

export function splitDefinition(def: string): string[] | null {
  if (!/^\s*1\s/.test(def)) return null;
  const parts = def
    .split(/;\s*(?=\d+\s)/)
    .map((p) => p.replace(/^\s*\d+\s*/, '').trim())
    .filter(Boolean);
  return parts.length > 1 ? parts : null;
}

export function findSublemmaTarget(term: string): IndexedEntry | undefined {
  const foldedNoDots = fold(term.replace(/\./g, ''));
  return indexedEntries.find(
    (x) => fold(x.lemma) === foldedNoDots || x.lemma === term,
  );
}

export function searchEntries(query: string, pos = ''): Entry[] {
  const q = normalize(query.trim());
  return entries.filter((e) => {
    if (pos && e.pos !== pos) return false;
    if (!q) return true;
    const haystack = normalize(
      [e.lemma, e.definition, e.example_samawa, e.example_id].filter(Boolean).join(' '),
    );
    return haystack.includes(q);
  });
}

export const posList = [...new Set(entries.map((e) => e.pos).filter(Boolean))].sort();
