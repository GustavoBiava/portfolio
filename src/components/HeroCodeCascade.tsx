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

const CODE_LINES = [
  "const api = await fetch('/stacks');",
  'SELECT id FROM projects WHERE active = true;',
  '@RestController',
  'docker compose up -d',
  'git checkout -b develop',
  'useEffect(() => {}, []);',
  'export default function App() {}',
  'npm run build',
  'ResponseEntity.ok(payload)',
  'CREATE INDEX idx_stack_slug ON stacks(slug);',
  'app.listen(3000, () => ready());',
  'const [state, setState] = useState(null);',
  'FROM eclipse-temurin:21-jre-alpine',
  'git rebase origin/develop',
  'return items.filter(Boolean);',
  '@SpringBootApplication',
  'npx tsc --noEmit',
  'await pool.query(sql, [id]);',
];

interface CascadeStream {
  laneIndex: number;
  x: number;
  headY: number;
  speed: number;
  trailLen: number;
  lineH: number;
  fontSize: number;
  accentTint: boolean;
  lines: string[];
}

const LANE_WIDTH = 240;
const INTERACT_RADIUS = 190;

function pickStreamLines(laneIndex: number, trailLen: number): string[] {
  const lines: string[] = new Array(trailLen);
  const baseIdx =
    (laneIndex * 5 + Math.floor(Math.random() * CODE_LINES.length)) %
    CODE_LINES.length;
  for (let i = 0; i < trailLen; i++) {
    lines[i] = CODE_LINES[(baseIdx + i * 3) % CODE_LINES.length];
  }
  return lines;
}

/**
 * Lightweight 2D Canvas Matrix-style falling code cascade for the Hero background.
 * Vertical falling streams of horizontal code lines in sober #1d5eae / zinc tones,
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

    const createStream = (laneIndex: number, randomY: boolean): CascadeStream => {
      const trailLen = 4 + Math.floor(Math.random() * 4);
      const lineH = 22;
      const laneSpacing = Math.max(170, width / Math.max(2, Math.floor(width / LANE_WIDTH)));
      const jitter = (laneIndex % 2) * 28 + Math.random() * 24;
      return {
        laneIndex,
        x: Math.min(Math.max(12, laneIndex * laneSpacing + jitter), Math.max(12, width - 80)),
        headY: randomY
          ? Math.random() * (height + trailLen * lineH) - 40
          : -Math.random() * 140,
        speed: 24 + Math.random() * 28,
        trailLen,
        lineH,
        fontSize: Math.random() < 0.4 ? 11 : 12,
        accentTint: Math.random() < 0.48,
        lines: pickStreamLines(laneIndex, trailLen),
      };
    };

    const rebuildStreams = () => {
      const lanes = Math.max(2, Math.ceil(width / LANE_WIDTH) + 1);
      const next: CascadeStream[] = [];
      for (let l = 0; l < lanes; l++) {
        next.push(createStream(l, true));
        if (height > 420) {
          const second = createStream(l, true);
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
      ctx.textAlign = 'left';

      for (let i = 0; i < streams.length; i++) {
        const s = streams[i];

        let streamInfluence = 0;
        let offsetX = 0;

        if (!prefersReducedMotion && smoothPtrStrength > 0.01) {
          const midY = s.headY - s.trailLen * s.lineH * 0.35;
          const anchorX = s.x + 90;
          const dx = anchorX - smoothPtrX;
          const dy = midY - smoothPtrY;
          const dist = Math.hypot(dx, dy);
          if (dist < INTERACT_RADIUS) {
            const norm = 1 - dist / INTERACT_RADIUS;
            streamInfluence = norm * norm * smoothPtrStrength;
            const dir = dx === 0 ? 1 : Math.sign(dx);
            offsetX = dir * streamInfluence * 14;
          }
        }

        if (!prefersReducedMotion) {
          const effectiveSpeed = s.speed * (1 - 0.72 * streamInfluence);
          s.headY += effectiveSpeed * dt;

          if (s.headY - s.trailLen * s.lineH > height + 30) {
            const reset = createStream(s.laneIndex, false);
            s.headY = reset.headY;
            s.speed = reset.speed;
            s.trailLen = reset.trailLen;
            s.accentTint = reset.accentTint;
            s.lines = reset.lines;
          }
        }

        ctx.font = `500 ${s.fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;

        for (let t = 0; t < s.trailLen; t++) {
          const cy = s.headY - t * s.lineH;
          if (cy < -24 || cy > height + 24) continue;

          let lineInfluence = streamInfluence;
          let lineOffsetX = offsetX;
          if (!prefersReducedMotion && smoothPtrStrength > 0.01) {
            const anchorX = s.x + 90;
            const dx = anchorX - smoothPtrX;
            const dy = cy - smoothPtrY;
            const dist = Math.hypot(dx, dy);
            if (dist < INTERACT_RADIUS) {
              const norm = 1 - dist / INTERACT_RADIUS;
              lineInfluence = Math.max(
                lineInfluence,
                norm * norm * smoothPtrStrength
              );
              const dir = dx === 0 ? 1 : Math.sign(dx);
              lineOffsetX = dir * lineInfluence * 14;
            }
          }

          const fade = 1 - t / s.trailLen;
          const isHead = t === 0;
          const baseAlpha = isHead ? 0.3 : 0.03 + fade * fade * 0.16;

          if (lineInfluence > 0.04) {
            const r = Math.round(113 + (59 - 113) * lineInfluence);
            const g = Math.round(113 + (130 - 113) * lineInfluence);
            const b = Math.round(122 + (246 - 122) * lineInfluence);
            const alpha = Math.min(0.72, baseAlpha + lineInfluence * 0.45);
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

          ctx.fillText(s.lines[t], s.x + lineOffsetX, cy);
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
