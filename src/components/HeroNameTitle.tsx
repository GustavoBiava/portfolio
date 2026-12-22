'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

const SCRAMBLE_CHARSET = '01{}[]/<>#=*+_-';
const SCRAMBLE_COLORS = ['#1d5eae', '#60a5fa'] as const;
const DECODE_DURATION_MS = 800;
const GLYPH_STEP_MS = 45;

interface HeroNameTitleProps {
  text: string;
  className?: string;
  delay?: number;
}

/**
 * Hero `<h1>` title with zero-CLS ASCII decode on mount and a GPU-only
 * metallic cursor spotlight on desktop hover.
 */
export function HeroNameTitle({
  text,
  className = '',
  delay = 0.05,
}: HeroNameTitleProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const glyphRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [isDecoded, setIsDecoded] = useState(false);

  const words = useMemo(() => text.split(' '), [text]);
  const totalChars = useMemo(
    () => words.reduce((acc, word) => acc + word.length, 0),
    [words]
  );

  useEffect(() => {
    const el = headingRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion || totalChars === 0) {
      el.dataset.ready = 'true';
      setIsDecoded(true);
      return;
    }

    const delayMs = Math.max(0, delay * 1000);
    let rafId = 0;
    let startTime: number | null = null;
    let lastStep = -1;
    let cancelled = false;

    const glyphs = glyphRefs.current.slice(0, totalChars);
    const targetChars = words.join('').split('');

    // Seed initial scrambled state before first paint tick to avoid flash
    for (let i = 0; i < glyphs.length; i++) {
      const node = glyphs[i];
      if (!node) continue;
      node.textContent =
        SCRAMBLE_CHARSET[(i * 5 + 3) % SCRAMBLE_CHARSET.length];
      node.style.color = SCRAMBLE_COLORS[i % SCRAMBLE_COLORS.length];
    }

    const tick = (now: number) => {
      if (cancelled) return;
      if (startTime === null) startTime = now;

      const elapsed = now - startTime;
      if (elapsed < delayMs) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const activeElapsed = elapsed - delayMs;
      const progress = Math.min(1, activeElapsed / DECODE_DURATION_MS);
      const step = Math.floor(activeElapsed / GLYPH_STEP_MS);
      const shouldUpdateScramble = step !== lastStep;
      if (shouldUpdateScramble) lastStep = step;

      const lockedCount = Math.floor(progress * totalChars);

      for (let i = 0; i < glyphs.length; i++) {
        const node = glyphs[i];
        if (!node) continue;

        if (i < lockedCount || progress >= 1) {
          if (node.textContent !== targetChars[i]) {
            node.textContent = targetChars[i];
          }
          if (node.style.color !== 'rgb(244, 244, 245)') {
            node.style.color = '#F4F4F5';
          }
        } else if (shouldUpdateScramble) {
          const charIdx =
            (step * 7 + i * 3 + step * i) % SCRAMBLE_CHARSET.length;
          node.textContent = SCRAMBLE_CHARSET[charIdx];
          node.style.color =
            SCRAMBLE_COLORS[(i + step) % SCRAMBLE_COLORS.length];
        }
      }

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        el.dataset.ready = 'true';
        setIsDecoded(true);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [delay, totalChars, words]);

  const updatePointerVars = (clientX: number, clientY: number) => {
    const el = headingRef.current;
    if (!el || el.dataset.ready !== 'true') return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--hx', `${clientX - rect.left}px`);
    el.style.setProperty('--hy', `${clientY - rect.top}px`);
    el.dataset.hover = 'true';
  };

  const handlePointerLeave = () => {
    const el = headingRef.current;
    if (!el) return;
    delete el.dataset.hover;
  };

  let charCursor = 0;

  return (
    <h1
      ref={headingRef}
      aria-label={text}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') {
          updatePointerVars(e.clientX, e.clientY);
        }
      }}
      onPointerMove={(e) => {
        if (e.pointerType === 'mouse') {
          updatePointerVars(e.clientX, e.clientY);
        }
      }}
      onPointerLeave={handlePointerLeave}
      className={`hero-name-title ${className}`}
    >
      {isDecoded
        ? text
        : words.map((word, wordIdx) => (
            <span
              key={`${word}-${wordIdx}`}
              className="inline-block whitespace-nowrap"
              aria-hidden="true"
            >
              {word.split('').map((char, charIdx) => {
                const idx = charCursor++;
                return (
                  <span
                    key={`${wordIdx}-${charIdx}`}
                    className="relative inline-block"
                  >
                    <span className="invisible select-none">{char}</span>
                    <span
                      ref={(node) => {
                        glyphRefs.current[idx] = node;
                      }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      {char}
                    </span>
                  </span>
                );
              })}
              {wordIdx < words.length - 1 ? '\u00A0' : ''}
            </span>
          ))}
    </h1>
  );
}
