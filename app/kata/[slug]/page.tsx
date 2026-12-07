import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SateraJontal } from '../../../components/SateraJontal';
import { ThemeToggle } from '../../../components/ThemeToggle';
import {
  SITE_URL,
  buildWordMetaDescription,
  findSublemmaTarget,
  getAdjacentEntries,
  getEntryBySlug,
  indexedEntries,
  posFull,
  posShort,
  slugify,
  splitDefinition,
} from '../../../lib/dictionary';

// Satu halaman statis per kata — ini yang bikin tiap kata
// bisa di-share dan diindeks mesin pencari.
export function generateStaticParams() {
  return indexedEntries.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = getEntryBySlug(slug);
  if (!entry) return {};

  const title = `Arti "${entry.lemma}" dalam Bahasa Samawa (Sumbawa) — Kamus Samawa`;
  const description = buildWordMetaDescription(entry);
  const url = `${SITE_URL}/kata/${entry.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: `/kata/${entry.slug}`,
    },
    openGraph: {
      type: 'article',
      locale: 'id_ID',
      siteName: 'Kamus Samawa — Indonesia',
      title,
      description,
      url,
      images: [
        {
          url: '/kamus-samawa-og.jpg',
          width: 1200,
          height: 630,
          alt: `${entry.lemma} — Kamus Samawa–Indonesia`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/kamus-samawa-og.jpg'],
    },
  };
}

export default async function KataPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = getEntryBySlug(slug);
  if (!entry) notFound();

  const senses = splitDefinition(entry.definition);
  const sublemmas = entry.sublemmas ?? [];
  const { prev, next } = getAdjacentEntries(entry.id);

  const wordJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'DefinedTerm',
        '@id': `${SITE_URL}/kata/${entry.slug}#term`,
        name: entry.lemma,
        description: entry.definition,
        url: `${SITE_URL}/kata/${entry.slug}`,
        inDefinedTermSet: `${SITE_URL}/#lexicon`,
        ...(entry.pos ? { termCode: entry.pos } : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Kamus Samawa',
            item: `${SITE_URL}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: entry.lemma,
            item: `${SITE_URL}/kata/${entry.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <main className="word-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(wordJsonLd) }}
      />
      <div className="wrap">
        <div className="word-container">
          <div className="word-topbar">
            <Link className="word-back" href="/">
              ← Kembali ke Kamus Samawa
            </Link>
            <ThemeToggle />
          </div>

          <article className="word-card">
            <div className="detail-head">
              <div className="detail-kicker">Lema · {posFull(entry.pos)}</div>
              <h1 className="detail-lemma" style={{ margin: 0 }}>
                {entry.lemma}
              </h1>
              {entry.syllables ? <div className="detail-syll">{entry.syllables}</div> : null}
              <div className="detail-jontal">
                <SateraJontal
                  code={entry.satera_jontal}
                  text={entry.satera_jontal ? undefined : entry.lemma}
                  label={`Aksara Satera Jontal untuk ${entry.lemma}`}
                  size="lg"
                />
                <span className="detail-jontal-cap">Satera Jontal</span>
              </div>
              <div className="detail-tags">
                {entry.pos ? (
                  <span className="pos-badge">
                    {entry.pos} · {posShort(entry.pos)}
                  </span>
                ) : null}
                {entry.dialects ? (
                  <span className="dialect-badge">varian dialek: {entry.dialects}</span>
                ) : null}
              </div>
            </div>

            <div className="detail-body">
              <p className="dlabel">Arti dalam bahasa Indonesia</p>
              <div className="detail-def">
                {senses ? (
                  <ol>
                    {senses.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ol>
                ) : (
                  entry.definition
                )}
              </div>

              {entry.example_samawa || entry.example_id ? (
                <>
                  <p className="dlabel">Contoh pemakaian</p>
                  <div className="example-box">
                    {entry.example_samawa ? (
                      <div className="smw">“{entry.example_samawa}”</div>
                    ) : null}
                    {entry.example_id ? <div className="ind">{entry.example_id}</div> : null}
                  </div>
                </>
              ) : null}

              {sublemmas.length > 0 ? (
                <>
                  <p className="dlabel">Kata turunan ({sublemmas.length})</p>
                  <div className="sublist">
                    {sublemmas.map((s, idx) => {
                      const target = findSublemmaTarget(s.term);
                      if (target) {
                        return (
                          <Link
                            key={`${s.term}-${idx}`}
                            href={`/kata/${slugify(target.lemma)}`}
                            className="subitem"
                            style={{ textDecoration: 'none' }}
                          >
                            <span className="t">{s.term}</span>
                            {s.pos ? <span className="p">{s.pos}</span> : null}
                            <span className="d">{s.def}</span>
                          </Link>
                        );
                      }
                      return (
                        <div key={`${s.term}-${idx}`} className="subitem">
                          <span className="t">{s.term}</span>
                          {s.pos ? <span className="p">{s.pos}</span> : null}
                          <span className="d">{s.def}</span>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : null}
            </div>
          </article>

          {(prev || next) && (
            <nav className="word-nav" aria-label="Navigasi antar kata">
              {prev ? (
                <Link href={`/kata/${prev.slug}`} className="word-nav-link prev">
                  <span className="word-nav-dir">← Sebelumnya</span>
                  <span className="word-nav-lemma">{prev.lemma}</span>
                </Link>
              ) : (
                <span />
              )}
              {next ? (
                <Link href={`/kata/${next.slug}`} className="word-nav-link next">
                  <span className="word-nav-dir">Berikutnya →</span>
                  <span className="word-nav-lemma">{next.lemma}</span>
                </Link>
              ) : null}
            </nav>
          )}
        </div>
      </div>
    </main>
  );
}
