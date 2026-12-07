export type Sublemma = {
  term: string;
  pos?: string;
  def?: string;
};

export type Entry = {
  lemma: string;
  syllables?: string;
  satera_jontal?: string;
  pos?: string;
  definition: string;
  dialects?: string;
  example_samawa?: string;
  example_id?: string;
  sublemmas?: Sublemma[];
};

export type SearchMode = 'all' | 'samawa' | 'indo';

export type IndexedEntry = Entry & {
  id: number;
  slug: string;
  fLemma: string;
  fDef: string;
  fExSamawa: string;
  fExIndo: string;
  letter: string;
};

export type DictionaryStats = {
  entries: number;
  sublemmas: number;
  withExample: number;
  withDialect: number;
};

export type AlphaCount = { letter: string; count: number };
export type PosCount = { pos: string; count: number };

export const SITE_URL = 'https://kamussumbawa.waliyulardy.id';
export const SOURCE_PDF_URL =
  'https://repositori.kemendikdasmen.go.id/23862/1/KAMUS%20SAMAWA%20INDONESIA.pdf';
export const AUTHOR_SITE_URL = 'https://waliyulardy.id';

export type DigitalReference = {
  id: string;
  title: string;
  institution: string;
  badge: string;
  url: string;
  description: string;
};

export const OFFICIAL_DIGITAL_REFERENCES: DigitalReference[] = [
  {
    id: 'kemendikdasmen-kamus',
    title: 'Kamus Samawa–Indonesia',
    institution: 'Kantor Bahasa NTB · Kemendikdasmen',
    badge: 'PDF',
    url: SOURCE_PDF_URL,
    description:
      'Sumber korpus utama 3.105 lema, contoh kalimat, varian dialek, dan kata turunan bahasa Samawa–Indonesia.',
  },
  {
    id: 'unicode-l2-16-096',
    title: 'Representing Sumbawa in Unicode',
    institution: 'Unicode Consortium (Anshuman Pandey, 2016)',
    badge: 'UTC L2/16-096 · PDF',
    url: 'https://www.unicode.org/L2/L2016/16096-sumbawa.pdf',
    description:
      'Proposal teknis pengodean aksara Satera Jontal (Sumbawa): inventaris 19 huruf dasar, tanda vokal, dan varian regional Ano Rawi serta Ano Siyep.',
  },
  {
    id: 'unicode-l2-16-075',
    title: 'Proposal to encode VIRAMA signs for Buginese',
    institution: 'Unicode Consortium (Anshuman Pandey, 2016)',
    badge: 'UTC L2/16-075 · PDF',
    url: 'https://www.unicode.org/L2/L2016/16075-buginese-virama-signs.pdf',
    description:
      'Kajian tanda pemati vokal (virama / kekan) untuk menuliskan konsonan penutup suku kata pada aksara Sumbawa, Bima, dan Ende.',
  },
  {
    id: 'unicode-l2-16-159',
    title: "Preliminary proposal to encode 'Buginese Extensions' in Unicode",
    institution: 'Unicode Consortium (Anshuman Pandey, 2016)',
    badge: 'UTC L2/16-159 · PDF',
    url: 'https://www.unicode.org/L2/L2016/16159-buginese-ext.pdf',
    description:
      'Rancangan blok ekstensi rumpun aksara Lontara termasuk karakter tambahan dan variasi glif untuk bahasa Samawa.',
  },
  {
    id: 'unicode-tn35',
    title: 'Indonesian and Philippine Scripts and Extensions',
    institution: 'Unicode Consortium (Christopher Miller)',
    badge: 'UTN #35',
    url: 'https://www.unicode.org/notes/tn35/',
    description:
      'Tinjauan komparatif aksara-aksara tradisional Nusantara dan Filipina dalam rumpun Brahmi/Lontara beserta status pengodeannya.',
  },
];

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

export const POS_ORDER = [
  'n',
  'v',
  'a',
  'adv',
  'num',
  'pron',
  'par',
  'konj',
  'pre',
  'p',
  'prep',
  'interj',
];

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
function normalize(text: string): string {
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

export function indexEntries(rawEntries: Entry[]): IndexedEntry[] {
  return rawEntries.map((e, i) => ({
    ...e,
    id: i,
    slug: slugify(e.lemma),
    fLemma: fold(e.lemma),
    fDef: fold(e.definition),
    fExSamawa: fold(e.example_samawa),
    fExIndo: fold(e.example_id),
    letter: getEntryLetter(e.lemma),
  }));
}

export function buildSlugMap(list: IndexedEntry[]): Map<string, IndexedEntry> {
  return new Map<string, IndexedEntry>(list.map((e) => [e.slug, e]));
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

export function filterAndScoreFromList(
  list: IndexedEntry[],
  options: {
    query: string;
    mode: SearchMode;
    letter: string;
    pos: string;
  },
): IndexedEntry[] {
  const { query, mode, letter, pos } = options;
  const fq = fold(query).trim();

  const filtered = list.filter((e) => {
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

export function findSublemmaInList(
  list: IndexedEntry[],
  term: string,
): IndexedEntry | undefined {
  const foldedNoDots = fold(term.replace(/\./g, ''));
  return list.find((x) => x.fLemma === foldedNoDots || x.lemma === term);
}

export function getDailyEntryFromList(list: IndexedEntry[]): IndexedEntry {
  const pool = list.filter((e) => e.example_samawa && e.definition.length < 180);
  const source = pool.length > 0 ? pool : list;
  const now = new Date();
  const key = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  return source[key % source.length];
}
