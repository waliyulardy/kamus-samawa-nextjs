import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lemmaToSateraCode, parseSateraCode } from '../lib/satera-jontal.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dataPath = path.join(rootDir, 'data', 'kamus_samawa_lengkap.json');

const entries = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

let emptyCount = 0;
const mapped = entries.map((entry) => {
  const code = lemmaToSateraCode(entry.lemma);
  const tokens = parseSateraCode(code);
  if (!code || tokens.length === 0) {
    emptyCount += 1;
    throw new Error(`Empty Satera Jontal mapping for lemma: "${entry.lemma}"`);
  }

  const ordered = {};
  let inserted = false;
  for (const [key, val] of Object.entries(entry)) {
    if (key === 'satera_jontal') continue;
    ordered[key] = val;
    if (key === 'syllables') {
      ordered.satera_jontal = code;
      inserted = true;
    }
  }
  if (!inserted) {
    ordered.satera_jontal = code;
  }
  return ordered;
});

fs.writeFileSync(dataPath, `${JSON.stringify(mapped, null, 2)}\n`, 'utf8');
console.log(
  `Mapped satera_jontal onto ${mapped.length} entries in data/kamus_samawa_lengkap.json (empty=${emptyCount})`,
);
