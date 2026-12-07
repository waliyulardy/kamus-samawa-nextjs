import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dataPath = path.join(rootDir, 'data', 'kamus_samawa_lengkap.json');
const publicDir = path.join(rootDir, 'public');

const SITE_URL = 'https://kamussumbawa.waliyulardy.id';

function slugify(lemma) {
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

const entries = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
for (const entry of entries) {
  if (!entry.satera_jontal || typeof entry.satera_jontal !== 'string') {
    throw new Error(`Missing satera_jontal on lemma "${entry.lemma}"`);
  }
}
const lastmod = new Date().toISOString().split('T')[0];

const urls = [
  `  <url>\n    <loc>${SITE_URL}/</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
  ...entries.map(
    (entry) =>
      `  <url>\n    <loc>${SITE_URL}/kata/${slugify(entry.lemma)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`,
  ),
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;

const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;

fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf8');

const publicDataDir = path.join(publicDir, 'data');
fs.mkdirSync(publicDataDir, { recursive: true });
fs.writeFileSync(path.join(publicDataDir, 'kamus.json'), JSON.stringify(entries), 'utf8');

console.log(`Generated sitemap.xml (${entries.length + 1} URLs), robots.txt, and public/data/kamus.json`);
