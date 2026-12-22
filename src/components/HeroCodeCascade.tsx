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

const SNIPPETS = [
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
  '=>',
  '{}',
  '::',
  '/>',
  '[]',
];

interface CascadeDrop {
  x: number;
  y: number;
  speed: number;
  text: string;
  baseAlpha: number;
  accentTint: boolean;
  fontSize: number;
}

const COL_SPACING = 56;
const INTERACT_RADIUS = 190;

/**
 * Lightweight 2D Canvas falling code cascade for the Hero background.
 * Snippets fall slowly in low opacity and illuminate/decelerate/deflect near the pointer.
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
    let drops: CascadeDrop[] = [];
    let smoothPtrX = -9999;
    let smoothPtrY = -9999;
    let smoothPtrStrength = 0;

    const createDrop = (colIndex: number, randomY: boolean): CascadeDrop => {
      const text = SNIPPETS[(colIndex * 5 + Math.floor(Math.random() * SNIPPETS.length)) % SNIPPETS.length];
      return {
        x: colIndex * COL_SPACING + 16 + (Math.random() - 0.5) * 14,
        y: randomY ? Math.random() * (height + 120) - 80 : -30 - Math.random() * 140,
        speed: 18 + Math.random() * 20,
        text,
        baseAlpha: 0.055 + Math.random() * 0.065,
        accentTint: Math.random() < 0.35,
        fontSize: Math.random() < 0.3 ? 11 : 12,
      };
    };

    const rebuildDrops = () => {
      const cols = Math.max(4, Math.ceil(width / COL_SPACING));
      const next: CascadeDrop[] = [];
      for (let c = 0; c < cols; c++) {
        next.push(createDrop(c, true));
        if (height > 480 && c % 2 === 0) {
          const second = createDrop(c, true);
          second.y = (second.y + height * 0.5) % (height + 80) - 40;
          next.push(second);
        }
      }
      drops = next;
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
      ctx.textAlign = 'left';

      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];

        let influence = 0;
        let offsetX = 0;

        if (!prefersReducedMotion && smoothPtrStrength > 0.01) {
          const dx = d.x - smoothPtrX;
          const dy = d.y - smoothPtrY;
          const dist = Math.hypot(dx, dy);
          if (dist < INTERACT_RADIUS) {
            const norm = 1 - dist / INTERACT_RADIUS;
            influence = norm * norm * smoothPtrStrength;
            const dir = dx === 0 ? 1 : Math.sign(dx);
            offsetX = dir * influence * 14;
          }
        }

        if (!prefersReducedMotion) {
          const effectiveSpeed = d.speed * (1 - 0.72 * influence);
          d.y += effectiveSpeed * dt;
          if (d.y > height + 40) {
            const colIndex = Math.floor(d.x / COL_SPACING);
            const reset = createDrop(Math.max(0, colIndex), false);
            d.y = reset.y;
            d.text = reset.text;
            d.speed = reset.speed;
            d.baseAlpha = reset.baseAlpha;
            d.accentTint = reset.accentTint;
          }
        }

        ctx.font = `500 ${d.fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;

        if (influence > 0.04) {
          // Illuminate in #1d5eae -> #3b82f6 near cursor
          const r = Math.round(113 + (59 - 113) * influence);
          const g = Math.round(113 + (130 - 113) * influence);
          const b = Math.round(122 + (246 - 122) * influence);
          const alpha = Math.min(0.62, d.baseAlpha + influence * 0.48);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        } else if (d.accentTint) {
          ctx.fillStyle = `rgba(29, 94, 174, ${(d.baseAlpha * 1.45).toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(161, 161, 170, ${d.baseAlpha.toFixed(3)})`;
        }

        ctx.fillText(d.text, d.x + offsetX, d.y);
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

      rebuildDrops();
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
