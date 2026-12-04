'use client';

import { useEffect, useState } from 'react';

/** Keeps a collapsible panel mounted through its smooth CSS open/close transitions. */
export function useAnimatedPresence(open: boolean, exitMs = 210) {
  const [rendered, setRendered] = useState(open);
  const [active, setActive] = useState(open);
  const [settled, setSettled] = useState(open);

  if (open && !rendered) {
    setRendered(true);
  }

  useEffect(() => {
    if (open) {
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        setActive(false);
        setSettled(false);
        raf2 = window.requestAnimationFrame(() => setActive(true));
      });
      const settleTimer = window.setTimeout(() => setSettled(true), 240);
      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
        window.clearTimeout(settleTimer);
      };
    }
    if (!rendered) return;
    const exitTimer = window.setTimeout(() => setRendered(false), exitMs);
    return () => window.clearTimeout(exitTimer);
  }, [open, rendered, exitMs]);

  return { mounted: rendered, active: open && active, settled: open && settled };
}
