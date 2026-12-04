import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'out');
const swTemplatePath = path.join(rootDir, 'public', 'sw.js');
const swOutPath = path.join(outDir, 'sw.js');

if (!fs.existsSync(outDir)) {
  console.warn('Skipping generate-sw: out/ directory does not exist.');
  process.exit(0);
}

function collectFiles(dir, filterFn) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && filterFn(entry.name))
    .map((entry) => {
      const fullPath = path.join(dir, entry.name);
      const rel = path.relative(outDir, fullPath).split(path.sep).join('/');
      return `/${encodeURI(rel)}`;
    })
    .sort();
}

const staticDir = path.join(outDir, '_next', 'static');
const precacheAssets = [
  ...collectFiles(path.join(staticDir, 'css'), (name) => name.endsWith('.css')),
  ...collectFiles(
    path.join(staticDir, 'chunks'),
    (name) => name.endsWith('.js') || name.endsWith('.css'),
  ),
  ...collectFiles(
    path.join(staticDir, 'chunks', 'app'),
    (name) => (name.startsWith('layout-') || name.startsWith('page-')) && name.endsWith('.js'),
  ),
];

const dataPath = path.join(outDir, 'data', 'kamus.json');
const hashInput = [
  ...precacheAssets,
  fs.existsSync(dataPath) ? fs.readFileSync(dataPath, 'utf8') : '',
].join('\n');

const buildHash = crypto
  .createHash('sha256')
  .update(hashInput)
  .digest('hex')
  .slice(0, 8);

const cacheName = `kamus-samawa-${buildHash}`;
const template = fs.readFileSync(swTemplatePath, 'utf8');

const rendered = template
  .replace("const CACHE_NAME = 'kamus-samawa-dev';", `const CACHE_NAME = '${cacheName}';`)
  .replace(
    'const BUILD_PRECACHE_URLS = [];',
    `const BUILD_PRECACHE_URLS = ${JSON.stringify(precacheAssets, null, 2)};`,
  );

if (rendered === template) {
  throw new Error('Failed to inject build precache manifest into sw.js');
}

fs.writeFileSync(swOutPath, rendered, 'utf8');
console.log(
  `Generated out/sw.js (cache=${cacheName}, ${precacheAssets.length} build assets precached)`,
);
