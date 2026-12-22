'use client';

import { useEffect, useRef } from 'react';

export interface CascadePointerState {
  x: number;
  y: number;
  active: boolean;
}

interface HeroCodeCascadeProps {
  pointerRef: React.MutableRefObject<CascadePointerState>;
}

const STACK_WORDS = [
  'const',
  'SELECT',
  '@RestController',
  'docker',
  'git',
  'Spring',
  'React',
  'async',
  'await',
  'export',
  'FROM',
  'JOIN',
];

const SYMBOLS = ['=>', '{}', '::', '/>', '[]', '()', '&&', '||'];
const CHARS = '01{}[]();:=><./_+-*#@$';

interface CascadeStream {
  colIndex: number;
  x: number;
  headY: number;
  speed: number;
  trailLen: number;
  cellH: number;
  fontSize: number;
  accentTint: boolean;
  cells: string[];
}

const COL_SPACING = 20;
const INTERACT_RADIUS = 190;

function pickStreamCells(colIndex: number, trailLen: number): string[] {
  const cells: string[] = new Array(trailLen);
  const word =
    STACK_WORDS[
      (colIndex * 3 + Math.floor(Math.random() * STACK_WORDS.length)) %
        STACK_WORDS.length
    ];
  const useWord = Math.random() < 0.55;
  const wordStart = useWord
    ? Math.floor(Math.random() * Math.max(1, trailLen - word.length))
    : -1;

  for (let i = 0; i < trailLen; i++) {
    if (useWord && i >= wordStart && i < wordStart + word.length) {
      cells[i] = word[i - wordStart];
    } else if (Math.random() < 0.14) {
      cells[i] = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
    } else {
      cells[i] = CHARS[Math.floor(Math.random() * CHARS.length)];
    }
  }
  return cells;
}

/**
 * Lightweight 2D Canvas Matrix-style falling code cascade for the Hero background.
 * Dense vertical trails with stack snippets + symbols in sober #1d5eae / zinc tones,
 * illuminating, decelerating and deflecting near the pointer.
 */
export function HeroCodeCascade({ pointerRef }: HeroCodeCascadeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = 0;
    let height = 0;
    let streams: CascadeStream[] = [];
    let smoothPtrX = -9999;
    let smoothPtrY = -9999;
    let smoothPtrStrength = 0;

    const createStream = (colIndex: number, randomY: boolean): CascadeStream => {
      const trailLen = 10 + Math.floor(Math.random() * 9);
      const cellH = 15;
      return {
        colIndex,
        x: colIndex * COL_SPACING + 10,
        headY: randomY
          ? Math.random() * (height + trailLen * cellH) - 40
          : -Math.random() * 160,
        speed: 28 + Math.random() * 34,
        trailLen,
        cellH,
        fontSize: Math.random() < 0.35 ? 11 : 12,
        accentTint: Math.random() < 0.45,
        cells: pickStreamCells(colIndex, trailLen),
      };
    };

    const rebuildStreams = () => {
      const cols = Math.max(8, Math.ceil(width / COL_SPACING));
      const next: CascadeStream[] = [];
      for (let c = 0; c < cols; c++) {
        next.push(createStream(c, true));
        if (height > 460 && c % 2 === 0) {
          const second = createStream(c, true);
          second.headY =
            ((second.headY + height * 0.52) % (height + 160)) - 60;
          next.push(second);
        }
      }
      streams = next;
    };

    const drawFrame = (dt: number) => {
      ctx.clearRect(0, 0, width, height);

      const ptr = pointerRef.current;
      if (!prefersReducedMotion) {
        const targetStrength = ptr.active ? 1 : 0;
        smoothPtrStrength += (targetStrength - smoothPtrStrength) * Math.min(1, dt * 6);
        if (ptr.active) {
          if (smoothPtrX < -1000) {
            smoothPtrX = ptr.x;
            smoothPtrY = ptr.y;
          } else {
            smoothPtrX += (ptr.x - smoothPtrX) * Math.min(1, dt * 10);
            smoothPtrY += (ptr.y - smoothPtrY) * Math.min(1, dt * 10);
          }
        }
      }

      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';

      for (let i = 0; i < streams.length; i++) {
        const s = streams[i];

        let colInfluence = 0;
        let offsetX = 0;

        if (!prefersReducedMotion && smoothPtrStrength > 0.01) {
          const midY = s.headY - s.trailLen * s.cellH * 0.35;
          const dx = s.x - smoothPtrX;
          const dy = midY - smoothPtrY;
          const dist = Math.hypot(dx, dy);
          if (dist < INTERACT_RADIUS) {
            const norm = 1 - dist / INTERACT_RADIUS;
            colInfluence = norm * norm * smoothPtrStrength;
            const dir = dx === 0 ? 1 : Math.sign(dx);
            offsetX = dir * colInfluence * 14;
          }
        }

        if (!prefersReducedMotion) {
          const effectiveSpeed = s.speed * (1 - 0.72 * colInfluence);
          s.headY += effectiveSpeed * dt;

          if (Math.random() < 0.06) {
            const mutIdx = Math.floor(Math.random() * s.cells.length);
            if (s.cells[mutIdx].length === 1) {
              s.cells[mutIdx] = CHARS[Math.floor(Math.random() * CHARS.length)];
            }
          }

          if (s.headY - s.trailLen * s.cellH > height + 30) {
            const reset = createStream(s.colIndex, false);
            s.headY = reset.headY;
            s.speed = reset.speed;
            s.trailLen = reset.trailLen;
            s.accentTint = reset.accentTint;
            s.cells = reset.cells;
          }
        }

        ctx.font = `500 ${s.fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;

        for (let t = 0; t < s.trailLen; t++) {
          const cy = s.headY - t * s.cellH;
          if (cy < -20 || cy > height + 20) continue;

          let cellInfluence = colInfluence;
          let cellOffsetX = offsetX;
          if (!prefersReducedMotion && smoothPtrStrength > 0.01) {
            const dx = s.x - smoothPtrX;
            const dy = cy - smoothPtrY;
            const dist = Math.hypot(dx, dy);
            if (dist < INTERACT_RADIUS) {
              const norm = 1 - dist / INTERACT_RADIUS;
              cellInfluence = Math.max(
                cellInfluence,
                norm * norm * smoothPtrStrength
              );
              const dir = dx === 0 ? 1 : Math.sign(dx);
              cellOffsetX = dir * cellInfluence * 14;
            }
          }

          const fade = 1 - t / s.trailLen;
          const isHead = t === 0;
          const baseAlpha = isHead ? 0.34 : 0.025 + fade * fade * 0.19;

          if (cellInfluence > 0.04) {
            const r = Math.round(113 + (59 - 113) * cellInfluence);
            const g = Math.round(113 + (130 - 113) * cellInfluence);
            const b = Math.round(122 + (246 - 122) * cellInfluence);
            const alpha = Math.min(0.75, baseAlpha + cellInfluence * 0.48);
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
          } else if (isHead) {
            ctx.fillStyle = s.accentTint
              ? `rgba(96, 165, 250, ${baseAlpha.toFixed(3)})`
              : `rgba(212, 212, 216, ${(baseAlpha * 0.85).toFixed(3)})`;
          } else if (s.accentTint) {
            ctx.fillStyle = `rgba(29, 94, 174, ${(baseAlpha * 1.35).toFixed(3)})`;
          } else {
            ctx.fillStyle = `rgba(161, 161, 170, ${baseAlpha.toFixed(3)})`;
          }

          ctx.fillText(s.cells[t], s.x + cellOffsetX, cy);
        }
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      rebuildStreams();
      if (prefersReducedMotion) {
        drawFrame(0);
      }
    };

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) {
      ro.observe(canvas.parentElement);
    }

    resize();

    if (prefersReducedMotion) {
      return () => {
        ro.disconnect();
      };
    }

    let isInView = true;
    let disposed = false;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      if (disposed || !isInView) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      drawFrame(dt);
    };

    const io = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true;
        if (isInView && !disposed && rafId === 0) {
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(tick);
        } else if (!isInView && rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    );
    io.observe(canvas);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
    };
  }, [pointerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
