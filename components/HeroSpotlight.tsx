'use client';

import {
  type DictionaryStats,
  type IndexedEntry,
  posShort,
} from '../lib/dictionary-core';
import { SateraJontal } from './SateraJontal';

type HeroSpotlightProps = {
  stats: DictionaryStats;
  spotlight: { entry: IndexedEntry; isRandom: boolean };
  onOpenDetail: (id: number) => void;
  onShuffle: () => void;
};

export function HeroSpotlight({
  stats,
  spotlight,
  onOpenDetail,
  onShuffle,
}: HeroSpotlightProps) {
  return (
    <section className="hero">
      <div className="wrap">
        <div className="hero-top">
          <div>
            <h1>
              Kamus <em>Samawa</em> — Indonesia
            </h1>
            <p className="lead">
              Cari kata dalam <strong>bahasa Samawa (Sumbawa)</strong> dan temukan artinya
              dalam bahasa Indonesia — lengkap dengan contoh kalimat, varian dialek, dan
              kata turunan. Bisa juga dibalik: ketik kata Indonesia untuk menemukan
              padanannya dalam bahasa Samawa.
            </p>
          </div>
        </div>

        <div className="stats" aria-label="Statistik kamus">
          <span className="stat">
            <b>{stats.entries.toLocaleString('id-ID')}</b> lema
          </span>
          <span className="stat">
            <b>{stats.sublemmas.toLocaleString('id-ID')}</b> sublema / kata turunan
          </span>
          <span className="stat">
            <b>{stats.withExample.toLocaleString('id-ID')}</b> entri bercontoh kalimat
          </span>
          <span className="stat">
            <b>{stats.withDialect.toLocaleString('id-ID')}</b> entri dengan varian dialek
          </span>
        </div>

        <div className="spotlight" aria-live="polite">
          <span className="spotlight-badge">
            {spotlight.isRandom ? 'Kata acak' : 'Kata hari ini'}
          </span>
          <div className="spotlight-body">
            <div className="spotlight-word">
              {spotlight.entry.lemma}{' '}
              <span>
                {[spotlight.entry.syllables, posShort(spotlight.entry.pos)]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
              <span className="spotlight-jontal">
                <SateraJontal
                  code={spotlight.entry.satera_jontal}
                  text={spotlight.entry.satera_jontal ? undefined : spotlight.entry.lemma}
                  label={`Aksara Satera Jontal untuk ${spotlight.entry.lemma}`}
                  size="sm"
                />
              </span>
            </div>
            <div className="spotlight-def">{spotlight.entry.definition}</div>
            {spotlight.entry.example_samawa ? (
              <div className="spotlight-ex">
                <i>“{spotlight.entry.example_samawa}”</i>
                {spotlight.entry.example_id ? ` — ${spotlight.entry.example_id}` : ''}
              </div>
            ) : null}
          </div>
          <div className="spotlight-actions">
            <button
              className="btn-ghost"
              type="button"
              onClick={() => onOpenDetail(spotlight.entry.id)}
            >
              Lihat detail
            </button>
            <button
              className="btn-ghost"
              type="button"
              data-tip="Tampilkan kata acak lain"
              data-tip-pos="top"
              aria-label="Kata acak lain"
              onClick={onShuffle}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 3h5v5" />
                <path d="M4 20 21 3" />
                <path d="M21 16v5h-5" />
                <path d="m15 15 6 6" />
                <path d="M4 4l5 5" />
              </svg>
              Acak
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
