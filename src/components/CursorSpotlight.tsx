'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { usePointerFxEnabled } from '@/hooks/usePointerFxEnabled';

/**
 * Global subtle `#1d5eae` radial spotlight following the desktop cursor.
 * Disabled automatically on touch devices and `prefers-reduced-motion: reduce`.
 */
export function CursorSpotlight() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const fxEnabled = usePointerFxEnabled();

  useEffect(() => {
    const el = overlayRef.current;
    if (!el || !fxEnabled) return;

    const state = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.35 };
    const apply = () => {
      el.style.setProperty('--gx', `${state.x.toFixed(1)}px`);
      el.style.setProperty('--gy', `${state.y.toFixed(1)}px`);
    };
    apply();

    const quickX = gsap.quickTo(state, 'x', {
      duration: 0.45,
      ease: 'power3.out',
      onUpdate: apply,
    });
    const quickY = gsap.quickTo(state, 'y', {
      duration: 0.45,
      ease: 'power3.out',
      onUpdate: apply,
    });

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      quickX(e.clientX);
      quickY(e.clientY);
      el.style.opacity = '1';
    };

    const handleLeave = () => {
      el.style.opacity = '0';
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [fxEnabled]);

  if (!fxEnabled) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 opacity-0 transition-opacity duration-300"
      style={{
        background:
          'radial-gradient(520px circle at var(--gx, 50%) var(--gy, 35%), rgba(29, 94, 174, 0.085), transparent 65%)',
      }}
    />
  );
}
