'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  type IndexedEntry,
  fold,
  posFull,
  posShort,
} from '../lib/dictionary-core';

type QuizDir = 'smw' | 'indo';

type QuizRound = {
  answer: IndexedEntry;
  options: IndexedEntry[];
};

type QuizTabProps = {
  active: boolean;
  entries: IndexedEntry[];
  onOpenDetail: (id: number) => void;
};

function shortDef(e: IndexedEntry): string {
  const d = e.definition.split(';')[0].replace(/^\s*\d+\s*/, '').trim();
  return d.length > 72 ? `${d.slice(0, 69)}…` : d;
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}

export function QuizTab({ active, entries, onOpenDetail }: QuizTabProps) {
  const [dir, setDir] = useState<QuizDir>('smw');
  const [correct, setCorrect] = useState(0);
  const [round, setRound] = useState(0);
  const [streak, setStreak] = useState(0);
  const [current, setCurrent] = useState<QuizRound | null>(null);
  const [pickedId, setPickedId] = useState<number | null>(null);

  const pool = useMemo(
    () =>
      entries.filter(
        (e) =>
          e.definition &&
          e.definition.length >= 3 &&
          e.definition.length <= 90 &&
          !/^\s*1\s/.test(e.definition),
      ),
    [entries],
  );

  const startRound = useCallback(
    (targetDir: QuizDir) => {
      if (pool.length === 0) return;
      const answer = pool[Math.floor(Math.random() * pool.length)];
      const keyOf = (e: IndexedEntry) =>
        targetDir === 'smw' ? fold(shortDef(e)) : fold(e.lemma);

      const seen: Record<string, boolean> = { [keyOf(answer)]: true };
      const distractors: IndexedEntry[] = [];
      const candidates = shuffle(
        pool.filter((e) => e.pos === answer.pos && e.id !== answer.id),
      ).concat(shuffle(pool.filter((e) => e.pos !== answer.pos)));

      for (let i = 0; i < candidates.length && distractors.length < 3; i++) {
        const k = keyOf(candidates[i]);
        if (!seen[k]) {
          seen[k] = true;
          distractors.push(candidates[i]);
        }
      }

      setCurrent({ answer, options: shuffle([answer, ...distractors]) });
      setPickedId(null);
      setRound((r) => r + 1);
    },
    [pool],
  );

  useEffect(() => {
    if (!active || current) return;
    const rafId = window.requestAnimationFrame(() => startRound(dir));
    return () => window.cancelAnimationFrame(rafId);
  }, [active, current, dir, startRound]);

  const handleDirChange = (nextDir: QuizDir) => {
    setDir(nextDir);
    startRound(nextDir);
  };

  const handleAnswer = (optId: number) => {
    if (pickedId !== null || !current) return;
    setPickedId(optId);
    if (optId === current.answer.id) {
      setCorrect((c) => c + 1);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }
  };

  const answered = pickedId !== null;
  const answer = current?.answer ?? null;
  const isOk = answered && answer !== null && pickedId === answer.id;

  return (
    <section id="pane-kuis" role="tabpanel" className="tab-pane pane-pad" hidden={!active}>
      <div className="wrap">
        <div className="quiz-wrap">
          <div className="pane-head">
            <h2>Flashcard Kuis</h2>
            <p>
              Tebak arti kata Samawa — atau sebaliknya, tebak kata Samawanya — dari empat
              pilihan. Soal diambil acak dari lema kamus, jadi setiap ronde berbeda.
            </p>
          </div>

          <div className="quiz-top">
            <div className="seg" role="group" aria-label="Arah kuis">
              <button
                type="button"
                aria-pressed={dir === 'smw' ? 'true' : 'false'}
                onClick={() => handleDirChange('smw')}
              >
                <span className="dir-full">Samawa → Indonesia</span>
                <span className="dir-short">Samawa → ID</span>
              </button>
              <button
                type="button"
                aria-pressed={dir === 'indo' ? 'true' : 'false'}
                onClick={() => handleDirChange('indo')}
              >
                <span className="dir-full">Indonesia → Samawa</span>
                <span className="dir-short">ID → Samawa</span>
              </button>
            </div>

            <div className="quiz-stats" aria-live="polite">
              <span>
                Benar <b>{correct}</b>
              </span>
              <span>
                Soal <b>{round}</b>
              </span>
              <span>
                Rentetan <b>{streak}</b>
              </span>
            </div>
          </div>

          <div className="quiz-card">
            <div key={round} className="quiz-stage">
              <div className="quiz-kicker">
                {dir === 'smw' ? 'Apa arti kata Samawa ini?' : 'Apa kata Samawanya?'}
              </div>
              <div className="quiz-q">
                {answer ? (dir === 'smw' ? answer.lemma : shortDef(answer)) : '—'}
              </div>
              <div className="quiz-sub">
                {answer
                  ? dir === 'smw'
                    ? `${answer.syllables ?? ''} · ${posFull(answer.pos)}`
                    : `kelas kata: ${posFull(answer.pos)}`
                  : ''}
              </div>

              <div className="quiz-options">
                {current?.options.map((opt) => {
                  const label = dir === 'smw' ? shortDef(opt) : opt.lemma;
                  let cls = 'quiz-opt';
                  if (answered && answer) {
                    if (opt.id === answer.id) cls += ' correct';
                    else if (opt.id === pickedId) cls += ' wrong';
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={cls}
                      disabled={answered}
                      onClick={() => handleAnswer(opt.id)}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className={`quiz-feedback${answered && answer ? ' show' : ''}`}>
                {answered && answer ? (
                  <>
                    <div className="quiz-feedback-bar">
                      <span className={`verdict ${isOk ? 'ok' : 'no'}`}>
                        {isOk ? 'Benar!' : 'Kurang tepat.'}
                      </span>
                      <button
                        type="button"
                        className="loadmore quiz-next"
                        onClick={() => startRound(dir)}
                      >
                        Soal berikutnya →
                      </button>
                    </div>
                    <div className="quiz-fb-main">
                      <strong>{answer.lemma}</strong>
                      {answer.syllables ? ` (${answer.syllables})` : ''} ·{' '}
                      {posShort(answer.pos)} — {answer.definition}
                    </div>
                    {answer.example_samawa ? (
                      <div className="quiz-fb-ex">
                        <i>“{answer.example_samawa}”</i>
                        {answer.example_id ? ` — ${answer.example_id}` : ''}
                      </div>
                    ) : null}
                    <button
                      type="button"
                      className="linklike"
                      onClick={() => onOpenDetail(answer.id)}
                    >
                      Lihat detail kata ini
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          </div>

          <p className="quiz-note">
            Jawaban benar membuka contoh kalimat kata tersebut. Klik “Lihat detail” untuk
            membuka entri lengkapnya di tab Leksikon.
          </p>
        </div>
      </div>
    </section>
  );
}
