'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const SCRAMBLE_CHARSET = '01{}[]/<>#=*+_-';
const SCRAMBLE_COLORS = ['#1d5eae', '#60a5fa'] as const;
const DECODE_DURATION_MS = 800;
const GLYPH_STEP_MS = 45;

const CANVAS_BLEED = 16;
const SAMPLE_STEP = 2;
const INTERACTION_RADIUS = 60;
const MAX_DISPLACEMENT = 10;
const SETTLE_POS_EPS = 0.15;
const SETTLE_VEL_EPS = 0.05;

const ACCENT_RGB: readonly [number, number, number][] = [
  [96, 165, 250], // #60a5fa
  [29, 94, 174], // #1d5eae
];

interface DisintegrationParticle {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  jitterAngle: number;
  jitterScale: number;
  accentIdx: 0 | 1;
}

interface HeroNameTitleProps {
  text: string;
  className?: string;
  delay?: number;
}

/**
 * Hero `<h1>` title with zero-CLS ASCII decode on mount and localized
 * text-pixel disintegration on desktop mouse hover.
 */
export function HeroNameTitle({
  text,
  className = '',
  delay = 0.05,
}: HeroNameTitleProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glyphRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const particlesRef = useRef<DisintegrationParticle[]>([]);
  const rafRef = useRef<number>(0);
  const lastFrameRef = useRef<number>(0);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const layoutRef = useRef({ width: 0, height: 0, dpr: 1, key: '' });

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

  useEffect(() => {
    const particles = particlesRef.current;
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      particles.length = 0;
    };
  }, []);

  const ensureSampled = useCallback(() => {
    const el = headingRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return false;

    const h1Rect = el.getBoundingClientRect();
    const cssWidth = Math.max(1, Math.round(h1Rect.width + CANVAS_BLEED * 2));
    const cssHeight = Math.max(
      1,
      Math.round(h1Rect.height + CANVAS_BLEED * 2)
    );
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const computed = window.getComputedStyle(el);
    const layoutKey = `${cssWidth}x${cssHeight}@${dpr}:${computed.fontSize}:${computed.fontFamily}`;

    if (
      layoutRef.current.key === layoutKey &&
      particlesRef.current.length > 0
    ) {
      return true;
    }

    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    canvas.style.width = `${cssWidth}px`;
    canvas.style.height = `${cssHeight}px`;
    const mainCtx = canvas.getContext('2d');
    if (mainCtx) {
      mainCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const offscreen = document.createElement('canvas');
    offscreen.width = cssWidth;
    offscreen.height = cssHeight;
    const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
    if (!offCtx) return false;

    offCtx.clearRect(0, 0, cssWidth, cssHeight);
    offCtx.font = `${computed.fontStyle} ${computed.fontWeight} ${computed.fontSize} ${computed.fontFamily}`;
    if ('letterSpacing' in offCtx) {
      (offCtx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
        computed.letterSpacing;
    }
    offCtx.fillStyle = '#F4F4F5';
    offCtx.textAlign = 'left';
    offCtx.textBaseline = 'alphabetic';

    let drawX = CANVAS_BLEED;
    let drawY = CANVAS_BLEED + cssHeight * 0.5;

    const textNode = el.firstChild;
    const metrics = offCtx.measureText(text);
    const fontAscent =
      metrics.fontBoundingBoxAscent ?? metrics.actualBoundingBoxAscent;
    const fontDescent =
      metrics.fontBoundingBoxDescent ?? metrics.actualBoundingBoxDescent;

    if (textNode && textNode.nodeType === Node.TEXT_NODE) {
      const range = document.createRange();
      range.selectNodeContents(textNode);
      const textRect = range.getBoundingClientRect();
      drawX = CANVAS_BLEED + (textRect.left - h1Rect.left);
      const leading = (textRect.height - (fontAscent + fontDescent)) / 2;
      drawY = CANVAS_BLEED + (textRect.top - h1Rect.top) + leading + fontAscent;
    } else {
      const leading = (h1Rect.height - (fontAscent + fontDescent)) / 2;
      drawY = CANVAS_BLEED + leading + fontAscent;
    }

    offCtx.fillText(text, drawX, drawY);

    const imageData = offCtx.getImageData(0, 0, cssWidth, cssHeight).data;
    const sampled: DisintegrationParticle[] = [];

    for (let y = 0; y < cssHeight; y += SAMPLE_STEP) {
      for (let x = 0; x < cssWidth; x += SAMPLE_STEP) {
        const alpha = imageData[(y * cssWidth + x) * 4 + 3];
        if (alpha < 90) continue;

        const seed = (x * 73856093) ^ (y * 19349663);
        sampled.push({
          ox: x,
          oy: y,
          x,
          y,
          vx: 0,
          vy: 0,
          alpha: alpha / 255,
          jitterAngle: ((seed & 0xff) / 255 - 0.5) * 0.9,
          jitterScale: 0.65 + (((seed >> 8) & 0xff) / 255) * 0.35,
          accentIdx: (seed & 1) === 0 ? 0 : 1,
        });
      }
    }

    particlesRef.current = sampled;
    layoutRef.current = { width: cssWidth, height: cssHeight, dpr, key: layoutKey };
    return sampled.length > 0;
  }, [text]);

  const drawFrame = useCallback((now: number) => {
    const el = headingRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const particles = particlesRef.current;

    if (!el || !canvas || !ctx || particles.length === 0) {
      rafRef.current = 0;
      if (el) delete el.dataset.disintegrating;
      return;
    }

    const dt = lastFrameRef.current
      ? Math.min((now - lastFrameRef.current) / 1000, 0.05)
      : 0.016;
    lastFrameRef.current = now;

    const frameScale = Math.min(dt * 60, 2.5);
    const stiffness = 0.16 * frameScale;
    const damping = Math.pow(0.76, frameScale);

    const { width, height } = layoutRef.current;
    const { x: px, y: py, active } = pointerRef.current;

    ctx.clearRect(0, 0, width, height);

    let anyMoving = false;
    let anyDisplaced = false;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      let targetX = p.ox;
      let targetY = p.oy;

      if (active) {
        const dx = p.ox - px;
        const dy = p.oy - py;
        const dist = Math.hypot(dx, dy);

        if (dist < INTERACTION_RADIUS) {
          const falloff = 1 - dist / INTERACTION_RADIUS;
          const baseAngle = dist > 0.001 ? Math.atan2(dy, dx) : p.jitterAngle;
          const angle = baseAngle + p.jitterAngle;
          const push = falloff * MAX_DISPLACEMENT * p.jitterScale;
          targetX = p.ox + Math.cos(angle) * push;
          targetY = p.oy + Math.sin(angle) * push;
        }
      }

      p.vx = (p.vx + (targetX - p.x) * stiffness) * damping;
      p.vy = (p.vy + (targetY - p.y) * stiffness) * damping;
      p.x += p.vx;
      p.y += p.vy;

      if (
        Math.abs(p.x - targetX) > SETTLE_POS_EPS ||
        Math.abs(p.y - targetY) > SETTLE_POS_EPS ||
        Math.abs(p.vx) > SETTLE_VEL_EPS ||
        Math.abs(p.vy) > SETTLE_VEL_EPS
      ) {
        anyMoving = true;
      }

      const disp = Math.hypot(p.x - p.ox, p.y - p.oy);
      if (disp > SETTLE_POS_EPS) {
        anyDisplaced = true;
      }

      const t = Math.min(1, disp / MAX_DISPLACEMENT);
      if (t < 0.04) {
        ctx.fillStyle = `rgba(244, 244, 245, ${p.alpha})`;
      } else {
        const [ar, ag, ab] = ACCENT_RGB[p.accentIdx];
        const r = Math.round(244 + (ar - 244) * t);
        const g = Math.round(244 + (ag - 244) * t);
        const b = Math.round(245 + (ab - 245) * t);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha})`;
      }

      ctx.fillRect(p.x, p.y, SAMPLE_STEP, SAMPLE_STEP);
    }

    if (!active && !anyMoving && !anyDisplaced) {
      ctx.clearRect(0, 0, width, height);
      delete el.dataset.disintegrating;
      rafRef.current = 0;
      lastFrameRef.current = 0;
      return;
    }

    if (active && !anyMoving) {
      // Hovering stationary with particles settled at target offsets: pause rAF until next move/leave
      rafRef.current = 0;
      lastFrameRef.current = 0;
      return;
    }

    rafRef.current = requestAnimationFrame(drawFrame);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLHeadingElement>) => {
    if (e.pointerType !== 'mouse') return;

    const el = headingRef.current;
    if (!el || el.dataset.ready !== 'true') return;

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      return;
    }

    if (!ensureSampled()) return;

    const rect = el.getBoundingClientRect();
    pointerRef.current.x = e.clientX - rect.left + CANVAS_BLEED;
    pointerRef.current.y = e.clientY - rect.top + CANVAS_BLEED;
    pointerRef.current.active = true;
    el.dataset.disintegrating = 'true';

    if (rafRef.current === 0) {
      lastFrameRef.current = performance.now();
      rafRef.current = requestAnimationFrame(drawFrame);
    }
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLHeadingElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (!pointerRef.current.active) return;

    pointerRef.current.active = false;
    if (rafRef.current === 0 && particlesRef.current.length > 0) {
      lastFrameRef.current = performance.now();
      rafRef.current = requestAnimationFrame(drawFrame);
    }
  };

  let charCursor = 0;

  return (
    <h1
      ref={headingRef}
      aria-label={text}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`hero-name-title relative ${className}`}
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
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4"
      />
    </h1>
  );
}
