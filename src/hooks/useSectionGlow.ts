'use client';

import { useEffect } from 'react';
import type { RefObject } from 'react';
import gsap from 'gsap';
import { usePointerFxEnabled } from './usePointerFxEnabled';

/**
 * Tracks pointer/touch coordinates on a section element and updates
 * `--mx` / `--my` CSS variables smoothly via `gsap.quickTo`.
 */
export function useSectionGlow(
  sectionRef: RefObject<HTMLElement | null>,
  initialX = 50,
  initialY = 35
) {
  const fxEnabled = usePointerFxEnabled();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    section.style.setProperty('--mx', `${initialX}%`);
    section.style.setProperty('--my', `${initialY}%`);

    if (!fxEnabled) return;

    const state = { x: initialX, y: initialY };
    const apply = () => {
      section.style.setProperty('--mx', `${state.x.toFixed(2)}%`);
      section.style.setProperty('--my', `${state.y.toFixed(2)}%`);
    };

    const quickX = gsap.quickTo(state, 'x', {
      duration: 0.6,
      ease: 'power3.out',
      onUpdate: apply,
    });
    const quickY = gsap.quickTo(state, 'y', {
      duration: 0.6,
      ease: 'power3.out',
      onUpdate: apply,
    });

    const handlePointerMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const pctX = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      const pctY = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
      quickX(pctX);
      quickY(pctY);
    };

    section.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      section.removeEventListener('pointermove', handlePointerMove);
    };
  }, [sectionRef, initialX, initialY, fxEnabled]);
}
