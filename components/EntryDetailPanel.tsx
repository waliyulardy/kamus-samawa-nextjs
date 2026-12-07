'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  type IndexedEntry,
  findSublemmaInList,
  posFull,
  posShort,
  slugify,
  splitDefinition,
} from '../lib/dictionary-core';
import { SateraJontal } from './SateraJontal';

type EntryDetailPanelProps = {
  entry: IndexedEntry | null;
  entries: IndexedEntry[];
  sheetOpen: boolean;
  isSaved: boolean;
  onToggleSave: (id: number) => void;
  onSelectEntry: (id: number, openSheet: boolean) => void;
  onCloseSheet: () => void;
};

export function EntryDetailPanel({
  entry,
  entries,
  sheetOpen,
  isSaved,
  onToggleSave,
  onSelectEntry,
  onCloseSheet,
}: EntryDetailPanelProps) {
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const asideRef = useRef<HTMLElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  // Accessibility: focus trap & focus restoration when mobile detail sheet is open
  useEffect(() => {
    if (!sheetOpen) {
      const prev = prevFocusRef.current;
      prevFocusRef.current = null;
      if (prev && prev.isConnected) {
        prev.focus({ preventScroll: true });
      }
      return;
    }

    prevFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const rafId = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key !== 'Tab') return;
      const container = asideRef.current;
      if (!container) return;
      const focusables = Array.from(
        container.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null);
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (ev.shiftKey) {
        if (!active || active === first || !container.contains(active)) {
          ev.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !container.contains(active)) {
        ev.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [sheetOpen]);

  useEffect(() => {
    if (copiedId === null) return;
    const timer = window.setTimeout(() => setCopiedId(null), 1800);
    return () => window.clearTimeout(timer);
  }, [copiedId]);

  const handleCopy = () => {
    if (!entry) return;
    const text =
      `${entry.lemma} (${entry.syllables ?? ''}) · ${entry.pos ?? ''} — ${entry.definition}` +
      (entry.example_samawa
        ? `\nContoh: ${entry.example_samawa} — ${entry.example_id ?? ''}`
        : '');

    const done = () => setCopiedId(entry.id);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(done);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        // ignore copy fallback failure
      }
      document.body.removeChild(ta);
      done();
    }
  };

  if (!entry) {
    return (
      <>
        <aside className="detail" aria-label="Detail kata" />
        <div
          className={`sheet-backdrop${sheetOpen ? ' open' : ''}`}
          onClick={onCloseSheet}
        />
      </>
    );
  }

  const senses = splitDefinition(entry.definition);
  const sublemmas = entry.sublemmas ?? [];
  const showCopied = copiedId === entry.id;

  return (
    <>
      <aside
        ref={asideRef}
        className={`detail${sheetOpen ? ' open' : ''}`}
        role={sheetOpen ? 'dialog' : undefined}
        aria-modal={sheetOpen ? 'true' : undefined}
        aria-labelledby={sheetOpen ? 'detail-entry-lemma' : undefined}
        aria-label={sheetOpen ? undefined : 'Detail kata'}
      >
        <button
          ref={closeBtnRef}
          type="button"
          className="detail-close"
          onClick={onCloseSheet}
          data-tip="Tutup detail"
          data-tip-align="end"
          aria-label="Tutup detail"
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

        <div className="detail-head">
          <div className="detail-kicker">Lema · {posFull(entry.pos)}</div>
          <div id="detail-entry-lemma" className="detail-lemma">
            {entry.lemma}
          </div>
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
                  const target = findSublemmaInList(entries, s.term);
                  return (
                    <button
                      key={`${s.term}-${idx}`}
                      type="button"
                      className="subitem"
                      onClick={() => {
                        if (target) onSelectEntry(target.id, true);
                      }}
                    >
                      <span className="t">{s.term}</span>
                      {s.pos ? <span className="p">{s.pos}</span> : null}
                      <span className="d">{s.def}</span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : null}

          <div className="detail-actions">
            <button
              type="button"
              aria-pressed={isSaved ? 'true' : 'false'}
              data-tip={isSaved ? 'Hapus dari tersimpan' : 'Simpan untuk dipelajari'}
              data-tip-pos="top"
              onClick={() => onToggleSave(entry.id)}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
              <span>{isSaved ? 'Tersimpan' : 'Simpan kata'}</span>
            </button>

            <button
              type="button"
              data-tip="Salin lema, arti & contoh"
              data-tip-pos="top"
              onClick={handleCopy}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="9" y="9" width="12" height="12" rx="2" />
                <path d="M5 15V5a2 2 0 0 1 2-2h10" />
              </svg>
              Salin entri
            </button>

            <Link
              href={`/kata/${slugify(entry.lemma)}`}
              data-tip="Buka halaman khusus kata"
              data-tip-pos="top"
            >
              Halaman kata
            </Link>

            <span className={`copied-note${showCopied ? ' show' : ''}`}>Tersalin ✓</span>
          </div>
        </div>
      </aside>
      <div
        className={`sheet-backdrop${sheetOpen ? ' open' : ''}`}
        aria-hidden="true"
        onClick={onCloseSheet}
      />
    </>
  );
}
