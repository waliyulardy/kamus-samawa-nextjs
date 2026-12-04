import { KamusApp } from '../components/KamusApp';
import {
  SITE_URL,
  alphaCounts,
  dictionaryStats,
  indexedEntries,
  posCounts,
} from '../lib/dictionary';

const homeJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: 'Kamus Samawa — Indonesia',
      description: `Kamus Samawa–Indonesia: ${dictionaryStats.entries.toLocaleString('id-ID')} kata yang bisa dicari bolak-balik, lengkap dengan contoh kalimat dan varian dialek.`,
      inLanguage: 'id',
    },
    {
      '@type': 'DefinedTermSet',
      '@id': `${SITE_URL}/#lexicon`,
      name: 'Kamus Samawa–Indonesia',
      url: `${SITE_URL}/`,
      description: `Leksikon bahasa Samawa (Sumbawa)–Indonesia terbitan Kantor Bahasa berisi ${dictionaryStats.entries.toLocaleString('id-ID')} lema beserta suku kata, kelas kata, contoh kalimat, varian dialek, dan sublema.`,
      inLanguage: ['id', 'smw'],
    },
  ],
};

const INITIAL_ENTRIES = indexedEntries.slice(0, 40);

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />
      <KamusApp
        initialEntries={INITIAL_ENTRIES}
        stats={dictionaryStats}
        alphaCounts={alphaCounts}
        posCounts={posCounts}
      />
    </>
  );
}
