/**
 * Satera Jontal (Aksara Sumbawa) transliteration & serialization engine.
 *
 * Orthography & glyph inventory follow Unicode Consortium proposal L2/16-096
 * ("Representing Sumbawa in Unicode", Anshuman Pandey, 2016) and the Sumbawa
 * Diknas primer "Belajar Baca Tulis Satera Jontal" (A. Hijaz HM, 2003):
 * - 19 core Ina Satera + `qa` (190 Samawa lemmas) + 4 loan consonants
 * - Inherent vowel `/a/`
 * - Dependent vowel signs: `i` (dot above), `u` (dot below), `e` (`/` left), `o` (`\` right)
 * - Vowel-silencing sign (`0`, kekan / virama above) for closed-syllable codas
 */

export type SateraBase =
  | 'k'
  | 'g'
  | 'ng'
  | 'p'
  | 'b'
  | 'm'
  | 't'
  | 'd'
  | 'n'
  | 'c'
  | 'j'
  | 'ny'
  | 'y'
  | 'r'
  | 'l'
  | 'w'
  | 's'
  | 'a'
  | 'h'
  | 'z'
  | 'kh'
  | 'sy'
  | 'f'
  | 'q'
  | 'dh';

export type SateraVowel = 'a' | 'i' | 'u' | 'e' | 'o' | '0';

export type SateraToken =
  | { type: 'glyph'; base: SateraBase; vowel: SateraVowel }
  | { type: 'space' };

const DIGRAPH_BASES: readonly SateraBase[] = ['ng', 'ny', 'kh', 'sy', 'dh'];
const SINGLE_BASES = new Set<string>([
  'k',
  'g',
  'p',
  'b',
  'm',
  't',
  'd',
  'n',
  'c',
  'j',
  'y',
  'r',
  'l',
  'w',
  's',
  'h',
  'z',
  'f',
  'q',
]);
const VOWEL_SET = new Set<string>(['a', 'i', 'u', 'e', 'o']);

function normalizeRawText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘`´']/g, 'q');
}

export function transliterateToSateraJontal(input: string): SateraToken[] {
  const clean = normalizeRawText(input);
  const words = clean.split(/[\s-]+/).filter(Boolean);
  const tokens: SateraToken[] = [];

  for (let wIdx = 0; wIdx < words.length; wIdx++) {
    if (wIdx > 0 && tokens.length > 0 && tokens[tokens.length - 1]?.type !== 'space') {
      tokens.push({ type: 'space' });
    }
    const word = words[wIdx];
    let i = 0;
    while (i < word.length) {
      let matchedBase: SateraBase | null = null;
      let step = 1;

      const two = word.slice(i, i + 2);
      if (two.length === 2 && (DIGRAPH_BASES as readonly string[]).includes(two)) {
        matchedBase = two as SateraBase;
        step = 2;
      } else {
        const one = word[i];
        if (SINGLE_BASES.has(one)) {
          matchedBase = one as SateraBase;
          step = 1;
        }
      }

      if (matchedBase) {
        const nextChar = word[i + step];
        if (nextChar && VOWEL_SET.has(nextChar)) {
          tokens.push({
            type: 'glyph',
            base: matchedBase,
            vowel: nextChar as SateraVowel,
          });
          i += step + 1;
        } else {
          tokens.push({ type: 'glyph', base: matchedBase, vowel: '0' });
          i += step;
        }
        continue;
      }

      const ch = word[i];
      if (VOWEL_SET.has(ch)) {
        tokens.push({ type: 'glyph', base: 'a', vowel: ch as SateraVowel });
      }
      i += 1;
    }
  }

  return tokens;
}

export function formatSateraCode(tokens: SateraToken[]): string {
  const words: string[] = [];
  let current: string[] = [];

  for (const tok of tokens) {
    if (tok.type === 'space') {
      if (current.length > 0) {
        words.push(current.join('.'));
        current = [];
      }
      continue;
    }
    if (tok.base === 'a') {
      current.push(tok.vowel === 'a' ? 'a' : tok.vowel === '0' ? 'a0' : tok.vowel);
    } else {
      current.push(`${tok.base}${tok.vowel}`);
    }
  }

  if (current.length > 0) {
    words.push(current.join('.'));
  }

  return words.join(' ');
}

const CODE_TOKEN_RE = /^(ng|ny|kh|sy|dh|[kgpbmtdncjyrlwshzfq])([aiueo0])$/;

export function parseSateraCode(code: string): SateraToken[] {
  const trimmed = code.trim();
  if (!trimmed) return [];

  const tokens: SateraToken[] = [];
  const words = trimmed.split(/\s+/).filter(Boolean);

  for (let wIdx = 0; wIdx < words.length; wIdx++) {
    if (wIdx > 0) {
      tokens.push({ type: 'space' });
    }
    const syllables = words[wIdx].split('.').filter(Boolean);
    for (const syl of syllables) {
      if (VOWEL_SET.has(syl)) {
        tokens.push({ type: 'glyph', base: 'a', vowel: syl as SateraVowel });
        continue;
      }
      if (syl === 'a0') {
        tokens.push({ type: 'glyph', base: 'a', vowel: '0' });
        continue;
      }
      const m = syl.match(CODE_TOKEN_RE);
      if (m) {
        tokens.push({
          type: 'glyph',
          base: m[1] as SateraBase,
          vowel: m[2] as SateraVowel,
        });
      }
    }
  }

  return tokens;
}

export function lemmaToSateraCode(lemma: string): string {
  return formatSateraCode(transliterateToSateraJontal(lemma));
}

export const SATERA_CORE_CHART: { label: string; code: string }[] = [
  { label: 'ka', code: 'ka' },
  { label: 'ga', code: 'ga' },
  { label: 'nga', code: 'nga' },
  { label: 'pa', code: 'pa' },
  { label: 'ba', code: 'ba' },
  { label: 'ma', code: 'ma' },
  { label: 'ta', code: 'ta' },
  { label: 'da', code: 'da' },
  { label: 'na', code: 'na' },
  { label: 'ca', code: 'ca' },
  { label: 'ja', code: 'ja' },
  { label: 'nya', code: 'nya' },
  { label: 'ya', code: 'ya' },
  { label: 'ra', code: 'ra' },
  { label: 'la', code: 'la' },
  { label: 'wa', code: 'wa' },
  { label: 'sa', code: 'sa' },
  { label: 'a', code: 'a' },
  { label: 'ha', code: 'ha' },
  { label: 'qa', code: 'qa' },
];

export const SATERA_VOWEL_CHART: { label: string; note: string; code: string }[] = [
  { label: 'ka', note: 'vokal dasar /a/', code: 'ka' },
  { label: 'ki', note: 'titik atas (/i/)', code: 'ki' },
  { label: 'ku', note: 'titik bawah (/u/)', code: 'ku' },
  { label: 'ke', note: 'garis kiri (/e/)', code: 'ke' },
  { label: 'ko', note: 'garis kanan (/o/)', code: 'ko' },
  { label: 'k (mati)', note: 'kekan / virama', code: 'k0' },
];
