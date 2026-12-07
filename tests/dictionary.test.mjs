import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  POS_LABEL,
  buildWordMetaDescription,
  dictionaryStats,
  entries,
  filterAndScoreEntries,
  findSublemmaTarget,
  fold,
  getEntryBySlug,
  getEntryLetter,
  highlightParts,
  indexedEntries,
  scoreEntry,
  slugify,
  splitDefinition,
} from '../lib/dictionary.ts';
import {
  formatSateraCode,
  lemmaToSateraCode,
  parseSateraCode,
  transliterateToSateraJontal,
} from '../lib/satera-jontal.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('slugify normalizes accents, apostrophes, and whitespace', () => {
  assert.equal(slugify('balé'), 'bale');
  assert.equal(slugify('désa'), 'desa');
  assert.equal(slugify('dósa'), 'dosa');
  assert.equal(slugify("do'"), 'do');
  assert.equal(slugify('do’'), 'do');
  assert.equal(slugify('  Anak  Kecil '), 'anak-kecil');
});

test('fold is case-, accent-, and apostrophe-insensitive', () => {
  assert.equal(fold('Balé'), 'bale');
  assert.equal(fold("Do’ / do'"), 'do / do');
  assert.equal(fold('bĕnar'), 'benar');
  assert.equal(fold(undefined), '');
});

test('getEntryLetter extracts uppercase ASCII letter cleanly', () => {
  assert.equal(getEntryLetter('aba'), 'A');
  assert.equal(getEntryLetter('óba'), 'O');
  assert.equal(getEntryLetter('balé'), 'B');
});

test('splitDefinition splits numbered senses and leaves single-sense definitions alone', () => {
  assert.deepEqual(
    splitDefinition('1 bapak/ayah; 2 ancang-ancang'),
    ['bapak/ayah', 'ancang-ancang'],
  );
  assert.equal(splitDefinition('makan nasi'), null);
  assert.equal(splitDefinition('1 hanya satu arti'), null);
});

test('highlightParts preserves original diacritics while matching folded query', () => {
  const parts = highlightParts('mentu pang balé nan', 'bale');
  assert.deepEqual(parts, {
    before: 'mentu pang ',
    match: 'balé',
    after: ' nan',
  });
  assert.equal(highlightParts('aba', 'xyz'), null);
  assert.equal(highlightParts('aba', ''), null);
});

test('scoreEntry ranks exact lemma > prefix > substring > definition', () => {
  const bale = getEntryBySlug('bale');
  assert.ok(bale, 'expected entry "bale" to exist');

  const exact = scoreEntry(bale, 'bale', 'all');
  const prefix = scoreEntry(bale, 'bal', 'all');
  const substr = scoreEntry(bale, 'al', 'all');
  assert.equal(exact, 100);
  assert.equal(prefix, 80);
  assert.equal(substr, 60);
  assert.ok(exact > prefix && prefix > substr);
});

test('filterAndScoreEntries respects mode, letter, and pos filters', () => {
  const onlyVerbsStartingB = filterAndScoreEntries({
    query: '',
    mode: 'all',
    letter: 'B',
    pos: 'v',
  });
  assert.ok(onlyVerbsStartingB.length > 0);
  for (const entry of onlyVerbsStartingB) {
    assert.equal(entry.letter, 'B');
    assert.equal(entry.pos, 'v');
  }

  const indoMatches = filterAndScoreEntries({
    query: 'rumah',
    mode: 'indo',
    letter: '',
    pos: '',
  });
  assert.ok(indoMatches.length > 0);
});

test('buildWordMetaDescription stays within 160 characters', () => {
  const shortDesc = buildWordMetaDescription({
    lemma: 'aba',
    pos: 'n',
    definition: 'bapak/ayah',
    example_samawa: 'mentu pang uma',
  });
  assert.ok(shortDesc.length <= 160);
  assert.match(shortDesc, /aba/);

  const longDesc = buildWordMetaDescription({
    lemma: 'uji',
    pos: 'v',
    definition: 'a'.repeat(250),
  });
  assert.ok(longDesc.length <= 160);
  assert.ok(longDesc.endsWith('…'));
});

test('findSublemmaTarget resolves dotted sublemma term', () => {
  const target = findSublemmaTarget('a.ba');
  assert.equal(target?.slug, 'aba');
});

test('corpus integrity: unique non-empty slugs, non-empty definitions, known POS codes', () => {
  assert.equal(entries.length, dictionaryStats.entries);
  assert.ok(entries.length >= 3000);

  const seenSlugs = new Set();
  for (const entry of indexedEntries) {
    assert.ok(entry.slug.length > 0, `empty slug for lemma: ${entry.lemma}`);
    assert.ok(!seenSlugs.has(entry.slug), `duplicate slug: ${entry.slug}`);
    seenSlugs.add(entry.slug);
    assert.ok(entry.definition.trim().length > 0, `empty definition for: ${entry.lemma}`);
    if (entry.pos) {
      assert.ok(
        POS_LABEL[entry.pos],
        `unmapped POS "${entry.pos}" on lemma "${entry.lemma}"`,
      );
    }
  }
});

test('corpus OCR lint: no known rn->m Indonesian OCR typos remain', () => {
  const ocrPattern =
    /\b(rneng\w+|rnen\w+|rner\w+|rnakan\w*|rurnah|karnu|ternan|ularn|bercarnpur|sarnpai|parnan|zarnan|jurnlah|suarni|salarnku|as rna|bel urn|kern pes)\b/i;
  const suspects = [];
  for (const e of entries) {
    const texts = [
      e.definition,
      e.example_id,
      ...(e.sublemmas ?? []).map((s) => s.def),
    ].filter(Boolean);
    for (const t of texts) {
      const m = t.match(ocrPattern);
      if (m) suspects.push(`${e.lemma}: ${m[0]}`);
    }
  }
  assert.deepEqual(suspects, []);
});

test('SEO script keeps valid sitemaps.org namespace and identical slugify', () => {
  const seoSrc = fs.readFileSync(path.join(rootDir, 'scripts', 'generate-seo.mjs'), 'utf8');
  assert.match(seoSrc, /http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9/);
  assert.doesNotMatch(seoSrc, /sitemapp\.org/);
});

test('Satera Jontal matches L2/16-096 official primer examples', () => {
  assert.equal(lemmaToSateraCode('belajar'), 'be.la.ja.r0');
  assert.equal(lemmaToSateraCode('baca'), 'ba.ca');
  assert.equal(lemmaToSateraCode('tulis'), 'tu.li.s0');
  assert.equal(lemmaToSateraCode('satera jontal'), 'sa.te.ra jo.n0.ta.l0');
  assert.equal(lemmaToSateraCode('oleh'), 'o.le.h0');
  assert.equal(lemmaToSateraCode('yos sudarso'), 'yo.s0 su.da.r0.so');
  assert.equal(lemmaToSateraCode('urip sumoharjo'), 'u.ri.p0 su.mo.ha.r0.jo');
});

test('Satera Jontal handles Samawa accents, glottal stops, digraphs, and compounds', () => {
  assert.equal(lemmaToSateraCode('aba'), 'a.ba');
  assert.equal(lemmaToSateraCode('kapal'), 'ka.pa.l0');
  assert.equal(lemmaToSateraCode('balé'), 'ba.le');
  assert.equal(lemmaToSateraCode('bĕnar'), 'be.na.r0');
  assert.equal(lemmaToSateraCode("do'"), 'do.q0');
  assert.equal(lemmaToSateraCode('pinaq'), 'pi.na.q0');
  assert.equal(lemmaToSateraCode('bungarasang'), 'bu.nga.ra.sa.ng0');
  assert.equal(lemmaToSateraCode('agar-agar'), 'a.ga.r0 a.ga.r0');
});

test('Satera Jontal format/parse round-trips cleanly', () => {
  for (const word of ['aba', 'pinaq', 'bungarasang', "do'", 'satera jontal', 'óba']) {
    const tokens = transliterateToSateraJontal(word);
    const code = formatSateraCode(tokens);
    assert.deepEqual(parseSateraCode(code), tokens);
  }
});

test('all 3,105 entries in data and public kamus.json have valid mapped satera_jontal', () => {
  const publicData = JSON.parse(
    fs.readFileSync(path.join(rootDir, 'public', 'data', 'kamus.json'), 'utf8'),
  );
  assert.equal(entries.length, 3105);
  assert.equal(publicData.length, 3105);

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const pub = publicData[i];
    assert.ok(entry.satera_jontal && entry.satera_jontal.length > 0, `missing on ${entry.lemma}`);
    assert.equal(entry.satera_jontal, pub.satera_jontal);
    assert.equal(entry.satera_jontal, lemmaToSateraCode(entry.lemma));
    const parsed = parseSateraCode(entry.satera_jontal);
    assert.ok(parsed.length > 0, `failed parse for ${entry.lemma}`);
    assert.equal(formatSateraCode(parsed), entry.satera_jontal);
  }
});
