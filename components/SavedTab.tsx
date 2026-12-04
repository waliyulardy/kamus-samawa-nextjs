'use client';

import { type IndexedEntry, posShort } from '../lib/dictionary-core';

type SavedTabProps = {
  active: boolean;
  entries: IndexedEntry[];
  savedIds: number[];
  onOpenEntry: (id: number) => void;
  onRemoveSaved: (id: number) => void;
  onGoBrowse: () => void;
};

export function SavedTab({
  active,
  entries,
  savedIds,
  onOpenEntry,
  onRemoveSaved,
  onGoBrowse,
}: SavedTabProps) {
  return (
    <section id="pane-tersimpan" role="tabpanel" className="tab-pane pane-pad" hidden={!active}>
      <div className="wrap">
        <div className="pane-head">
          <h2>Kata tersimpan</h2>
          <p>
            Kumpulkan kata yang ingin kamu pelajari lagi. Tandai lewat tombol{' '}
            <strong>Simpan kata</strong> di panel detail sebuah kata.
          </p>
        </div>

        <div className="result-head" style={{ marginTop: 20 }}>
          <h2 style={{ fontSize: 21 }}>Daftar saya</h2>
          <span className="count">{savedIds.length ? `${savedIds.length} kata` : ''}</span>
        </div>

        <p className="saved-note">Daftar ini tersimpan otomatis di peramban ini.</p>

        {savedIds.length === 0 ? (
          <div className="empty">
            <h3>Belum ada kata tersimpan</h3>
            <p>
              Buka sebuah kata di tab Leksikon, lalu tekan <b>Simpan kata</b> di panel
              detailnya. Kata itu akan muncul di sini untuk dipelajari lagi.
            </p>
            <div className="suggest">
              <button type="button" onClick={onGoBrowse}>
                Jelajahi kamus
              </button>
            </div>
          </div>
        ) : (
          <div className="list">
            {savedIds.map((id) => {
              const e = entries[id];
              if (!e) return null;
              return (
                <div key={e.id} className="saved-row">
                  <button
                    type="button"
                    className="card"
                    onClick={() => onOpenEntry(e.id)}
                  >
                    <span className="card-top">
                      <span className="lemma">{e.lemma}</span>
                      {e.syllables ? <span className="syll">{e.syllables}</span> : null}
                      {e.pos ? (
                        <span className="pos-badge">
                          {e.pos} · {posShort(e.pos)}
                        </span>
                      ) : null}
                    </span>
                    <span className="card-def">{e.definition}</span>
                  </button>
                  <button
                    type="button"
                    className="saved-remove"
                    data-tip="Hapus dari tersimpan"
                    data-tip-align="end"
                    aria-label={`Hapus ${e.lemma} dari tersimpan`}
                    onClick={() => onRemoveSaved(e.id)}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    >
                      <path d="M5 5l14 14M19 5L5 19" />
                    </svg>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
