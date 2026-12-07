'use client';

import { type Ref } from 'react';
import {
  type IndexedEntry,
  type SearchMode,
  posShort,
} from '../lib/dictionary-core';
import { HighlightedText } from './HighlightedText';
import { SateraJontal } from './SateraJontal';

const EMPTY_SUGGESTIONS = ['makan', 'rumah', 'orang', 'pergi', 'air', 'anak'];

type ResultListProps = {
  resultsAnimKey: string;
  results: IndexedEntry[];
  shown: number;
  mode: SearchMode;
  query: string;
  effectiveSelectedId: number;
  firstCardRef: Ref<HTMLButtonElement>;
  onSelectEntry: (id: number, openSheet: boolean) => void;
  onSelectSuggestion: (term: string) => void;
  onLoadMore: () => void;
};

export function ResultList({
  resultsAnimKey,
  results,
  shown,
  mode,
  query,
  effectiveSelectedId,
  firstCardRef,
  onSelectEntry,
  onSelectSuggestion,
  onLoadMore,
}: ResultListProps) {
  const visibleSlice = results.slice(0, shown);

  return (
    <div key={resultsAnimKey} className="results-stage">
      {results.length === 0 ? (
        <div className="empty">
          <h3>Tidak ada kata yang cocok</h3>
          <p>
            Coba ejaan lain — pencarian ini tidak peka huruf besar dan aksen, jadi{' '}
            <b>bale</b> juga menemukan <b>balé</b>. Periksa juga arah pencarian di atas:
            mode Samawa hanya mencari lema Samawa, mode Indonesia hanya mencari arti &amp;
            contoh Indonesianya.
          </p>
          <div className="suggest">
            {EMPTY_SUGGESTIONS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => onSelectSuggestion(term)}
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="list">
            {visibleSlice.map((e, idx) => {
              const sublemmas = e.sublemmas ?? [];
              return (
                <button
                  key={e.id}
                  ref={idx === 0 ? firstCardRef : undefined}
                  type="button"
                  className={`card${e.id === effectiveSelectedId ? ' selected' : ''}`}
                  onClick={() => onSelectEntry(e.id, true)}
                >
                  <span className="card-top">
                    <span className="lemma">
                      {mode === 'indo' ? (
                        e.lemma
                      ) : (
                        <HighlightedText text={e.lemma} query={query} />
                      )}
                    </span>
                    {e.syllables ? <span className="syll">{e.syllables}</span> : null}
                    {e.pos ? (
                      <span className="pos-badge">
                        {e.pos} · {posShort(e.pos)}
                      </span>
                    ) : null}
                    {e.dialects ? (
                      <span className="dialect-badge">dialek: {e.dialects}</span>
                    ) : null}
                    <span className="card-jontal">
                      <SateraJontal
                        code={e.satera_jontal}
                        text={e.satera_jontal ? undefined : e.lemma}
                        label={`Aksara Satera Jontal untuk ${e.lemma}`}
                        size="md"
                      />
                    </span>
                  </span>

                  <span className="card-def">
                    {mode === 'samawa' ? (
                      e.definition
                    ) : (
                      <HighlightedText text={e.definition} query={query} />
                    )}
                  </span>

                  {e.example_samawa ? (
                    <span className="card-ex">
                      <i>“{e.example_samawa}”</i>
                      {e.example_id ? (
                        <>
                          <br />
                          {mode === 'samawa' ? (
                            e.example_id
                          ) : (
                            <HighlightedText text={e.example_id} query={query} />
                          )}
                        </>
                      ) : null}
                    </span>
                  ) : null}

                  {sublemmas.length > 0 ? (
                    <span className="card-sub">
                      {sublemmas.length} kata turunan:{' '}
                      {sublemmas
                        .slice(0, 3)
                        .map((s) => s.term)
                        .join(', ')}
                      {sublemmas.length > 3 ? ', …' : ''}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {results.length > shown ? (
            <button type="button" className="loadmore" onClick={onLoadMore}>
              Muat lebih banyak ({(results.length - shown).toLocaleString('id-ID')} lagi)
            </button>
          ) : null}
        </>
      )}
    </div>
  );
}
