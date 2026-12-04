'use client';

import { type RefObject, useEffect, useState } from 'react';

/**
 * Tracks mobile virtual keyboard open/close state and keeps `--vvh` synced
 * with `visualViewport.height` so bottom navigation reliably reappears after closing the keyboard.
 */
export function useVisualViewport(searchInputRef: RefObject<HTMLInputElement | null>): boolean {
  const [kbOpen, setKbOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const root = document.documentElement;
    let lastWidth = window.innerWidth;
    let maxHeight = window.visualViewport?.height ?? window.innerHeight;
    let wasShrunk = false;

    const updateViewport = () => {
      const vvHeight = window.visualViewport?.height ?? window.innerHeight;
      const vw = window.innerWidth;

      if (Math.abs(vw - lastWidth) > 40) {
        lastWidth = vw;
        maxHeight = vvHeight;
        wasShrunk = false;
      } else {
        maxHeight = Math.max(maxHeight, vvHeight, window.innerHeight);
      }

      root.style.setProperty('--vvh', `${Math.round(vvHeight)}px`);
      const isNarrow = vw <= 700;
      const shrunkByKb = isNarrow && maxHeight - vvHeight > 110;

      if (wasShrunk && !shrunkByKb && document.activeElement === searchInputRef.current) {
        searchInputRef.current?.blur();
      }
      wasShrunk = shrunkByKb;
      setKbOpen(shrunkByKb);
    };

    const onOrientationChange = () => {
      window.setTimeout(() => {
        maxHeight = window.visualViewport?.height ?? window.innerHeight;
        lastWidth = window.innerWidth;
        wasShrunk = false;
        updateViewport();
      }, 200);
    };

    updateViewport();
    const vv = window.visualViewport;
    vv?.addEventListener('resize', updateViewport);
    window.addEventListener('resize', updateViewport);
    window.addEventListener('orientationchange', onOrientationChange);
    return () => {
      vv?.removeEventListener('resize', updateViewport);
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('orientationchange', onOrientationChange);
      root.style.removeProperty('--vvh');
    };
  }, [searchInputRef]);

  return kbOpen;
}
