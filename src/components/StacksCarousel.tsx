'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatedHeading } from './AnimatedHeading';
import { ActiveStackModel3D } from './ActiveStackModel3D';
import { MagneticButton } from './MagneticButton';
import { useSectionGlow } from '@/hooks/useSectionGlow';
import { useSmoothScroll } from './SmoothScrollProvider';
import { stacks } from '@/data/stacks';
import type { StackItem } from '@/data/stacks';
import type { Dictionary } from '@/data/i18n';

interface StacksCarouselProps {
  copy: Dictionary['stacks'];
}

function wrapSignedOffset(index: number, pos: number, total: number): number {
  const raw = (((index - pos) % total) + total) % total;
  return raw > total / 2 ? raw - total : raw;
}

interface StackBeltItemProps {
  stack: StackItem;
  index: number;
  total: number;
  trackPos: MotionValue<number>;
  stepPx: number;
  activeIndex: number;
  settled: boolean;
  hasImageError: boolean;
  levelLabel: string;
  proficiencyLabel: string;
  onImageError: (slug: string) => void;
  onSelect: (offset: number) => void;
}

function StackBeltItem({
  stack,
  index,
  total,
  trackPos,
  stepPx,
  activeIndex,
  settled,
  hasImageError,
  levelLabel,
  proficiencyLabel,
  onImageError,
  onSelect,
}: StackBeltItemProps) {
  const isCenter = index === activeIndex;

  const x = useTransform(trackPos, (pos) => {
    const offset = wrapSignedOffset(index, pos, total);
    return offset * stepPx;
  });

  const scale = useTransform(trackPos, (pos) => {
    const dist = Math.abs(wrapSignedOffset(index, pos, total));
    if (dist <= 1) return 1 - dist * 0.36; // 1 -> 0.64
    if (dist <= 2) return 0.64 - (dist - 1) * 0.16; // 0.64 -> 0.48
    return Math.max(0.36, 0.48 - (dist - 2) * 0.12);
  });

  const opacity = useTransform(trackPos, (pos) => {
    const dist = Math.abs(wrapSignedOffset(index, pos, total));
    if (dist <= 1) return 1 - dist * 0.38; // 1 -> 0.62
    if (dist <= 2) return 0.62 - (dist - 1) * 0.34; // 0.62 -> 0.28
    if (dist >= 2.75) return 0;
    return Math.max(0, 0.28 * (1 - (dist - 2) / 0.75));
  });

  const zIndex = useTransform(trackPos, (pos) => {
    const dist = Math.abs(wrapSignedOffset(index, pos, total));
    return Math.round(25 - dist * 6);
  });

  return (
    <motion.button
      type="button"
      style={{ x, scale, opacity, zIndex }}
      onClick={() => {
        const offset = wrapSignedOffset(index, trackPos.get(), total);
        if (Math.abs(offset) > 0.25) {
          onSelect(Math.round(offset));
        }
      }}
      aria-current={isCenter ? 'true' : undefined}
      aria-label={`${stack.name} — ${levelLabel}`}
      className="group absolute top-1/2 left-1/2 flex w-64 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center bg-transparent p-2 text-center will-change-transform focus-visible:outline-none sm:w-76"
    >
      <div className="relative flex h-60 w-60 items-center justify-center sm:h-72 sm:w-72">
        {!hasImageError ? (
          <img
            src={stack.stackImagePath}
            alt={stack.name}
            draggable={false}
            className={`h-full w-full object-contain transition-opacity duration-300 ${
              isCenter && settled ? 'opacity-0' : 'opacity-100'
            }`}
            onError={() => onImageError(stack.slug)}
          />
        ) : (
          <div className="flex h-24 w-24 items-center justify-center rounded-[12px] border border-[#27272A] bg-[#111114] text-xl font-bold text-[#F4F4F5]">
            {stack.name.slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>

      <span
        className={`mt-3 font-bold tracking-[-0.02em] transition-colors duration-200 ${
          isCenter
            ? 'text-2xl text-[#F4F4F5] sm:text-3xl'
            : 'text-xl text-[#A1A1AA] sm:text-2xl'
        }`}
      >
        {stack.name}
      </span>

      <div className="mt-2.5 flex w-44 flex-col items-center gap-1.5 sm:w-52">
        <div
          role={isCenter ? 'progressbar' : undefined}
          aria-hidden={!isCenter}
          aria-label={isCenter ? `${proficiencyLabel}: ${levelLabel}` : undefined}
          aria-valuemin={isCenter ? 0 : undefined}
          aria-valuemax={isCenter ? 100 : undefined}
          aria-valuenow={isCenter ? stack.proficiencyPct : undefined}
          className="h-1.5 w-full overflow-hidden rounded-full bg-[#27272A]"
        >
          <div
            className="h-full rounded-full bg-[#1d5eae] transition-all duration-300"
            style={{ width: `${stack.proficiencyPct}%` }}
          />
        </div>
        <span
          className={`text-xs font-medium tracking-wide text-[#A1A1AA] transition-opacity duration-200 ${
            isCenter ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {levelLabel}
        </span>
      </div>
    </motion.button>
  );
}

export function StacksCarousel({ copy }: StacksCarouselProps) {
  const prefersReducedMotion = useReducedMotion();
  const { subscribeVelocity } = useSmoothScroll();
  const [activeIndex, setActiveIndex] = useState(0);
  const [settled, setSettled] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [stepPx, setStepPx] = useState(245);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const trackPos = useMotionValue(0);
  const targetPosRef = useRef(0);
  const animControlsRef = useRef<ReturnType<typeof animate> | null>(null);
  const settleTimerRef = useRef<number | null>(null);

  const dragStateRef = useRef<{
    pointerId: number | null;
    startX: number;
    startPos: number;
    lastX: number;
    lastTime: number;
    velocityPx: number;
    didDrag: boolean;
  }>({
    pointerId: null,
    startX: 0,
    startPos: 0,
    lastX: 0,
    lastTime: 0,
    velocityPx: 0,
    didDrag: false,
  });

  useSectionGlow(sectionRef, 50, 45);

  const total = stacks.length;
  const wrapIndex = (idx: number) => ((idx % total) + total) % total;

  useEffect(() => {
    const updateStep = () => {
      const w = window.innerWidth;
      if (w >= 1024) setStepPx(255);
      else if (w >= 640) setStepPx(210);
      else setStepPx(165);
    };
    updateStep();
    window.addEventListener('resize', updateStep);
    return () => window.removeEventListener('resize', updateStep);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || prefersReducedMotion) return;

    const skewTo = gsap.quickTo(track, 'skewY', {
      duration: 0.35,
      ease: 'power3.out',
    });

    const unsubscribe = subscribeVelocity((velocity) => {
      const clamped = Math.max(-2, Math.min(2, velocity * 0.04));
      skewTo(Math.abs(clamped) < 0.03 ? 0 : clamped);
    });

    return () => {
      unsubscribe();
      gsap.set(track, { clearProps: 'transform' });
    };
  }, [prefersReducedMotion, subscribeVelocity]);

  useEffect(() => {
    const unsubscribe = trackPos.on('change', (latest) => {
      const rounded = Math.round(latest);
      const nearest = ((rounded % total) + total) % total;
      setActiveIndex((prev) => (prev === nearest ? prev : nearest));
    });
    return () => {
      unsubscribe();
      animControlsRef.current?.stop();
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
    };
  }, [trackPos, total]);

  const scheduleSettle = (delayMs = 120) => {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
    }
    settleTimerRef.current = window.setTimeout(() => {
      setSettled(true);
    }, delayMs);
  };

  const animateToPos = (target: number, velocityItemsPerSec = 0) => {
    targetPosRef.current = target;
    setActiveIndex(wrapIndex(Math.round(target)));
    animControlsRef.current?.stop();

    if (prefersReducedMotion) {
      trackPos.set(target);
      setSettled(true);
      return;
    }

    setSettled(false);
    animControlsRef.current = animate(trackPos, target, {
      type: 'spring',
      stiffness: 240,
      damping: 26,
      mass: 0.9,
      velocity: velocityItemsPerSec,
      onComplete: () => {
        scheduleSettle(60);
      },
    });
    scheduleSettle(260);
  };

  const stepBy = (delta: number) => {
    animateToPos(Math.round(targetPosRef.current) + delta);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    animControlsRef.current?.stop();
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
    }
    setSettled(false);
    setIsDragging(true);

    const now = performance.now();
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startPos: trackPos.get(),
      lastX: e.clientX,
      lastTime: now,
      velocityPx: 0,
      didDrag: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (drag.pointerId === null) return;

    const dx = e.clientX - drag.startX;
    if (Math.abs(dx) > 6) {
      drag.didDrag = true;
    }

    const now = performance.now();
    const dt = Math.max(8, now - drag.lastTime);
    const instantVx = ((e.clientX - drag.lastX) / dt) * 1000;
    drag.velocityPx = drag.velocityPx * 0.45 + instantVx * 0.55;
    drag.lastX = e.clientX;
    drag.lastTime = now;

    trackPos.set(drag.startPos - dx / stepPx);
  };

  const finishDrag = (e?: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (drag.pointerId === null) return;

    if (e && e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    drag.pointerId = null;
    setIsDragging(false);

    const currentPos = trackPos.get();
    const velocityItems = -drag.velocityPx / stepPx;
    const projected = currentPos + velocityItems * 0.14;
    const snapped = Math.round(projected);

    animateToPos(snapped, velocityItems);
  };

  const activeStack = stacks[activeIndex];

  return (
    <section
      ref={sectionRef}
      id="stacks"
      className="relative w-full overflow-x-clip bg-[#09090B] py-16 sm:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(620px circle at var(--mx, 50%) var(--my, 45%), rgba(29, 94, 174, 0.11), transparent 65%)',
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="flex items-center justify-between gap-4">
          <AnimatedHeading
            as="h2"
            className="text-4xl font-bold tracking-[-0.03em] text-[#F4F4F5] sm:text-5xl lg:text-6xl"
          >
            {copy.title}
          </AnimatedHeading>

          <div className="flex items-center gap-2">
            <MagneticButton strength={5}>
              <button
                type="button"
                onClick={() => stepBy(-1)}
                aria-label={copy.prevLabel}
                className="flex h-11 w-11 items-center justify-center rounded-[8px] border border-[#27272A] bg-[#111114] text-[#F4F4F5] transition-colors hover:border-[#1d5eae] hover:bg-[#18181B]"
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
            </MagneticButton>
            <MagneticButton strength={5}>
              <button
                type="button"
                onClick={() => stepBy(1)}
                aria-label={copy.nextLabel}
                className="flex h-11 w-11 items-center justify-center rounded-[8px] border border-[#27272A] bg-[#111114] text-[#F4F4F5] transition-colors hover:border-[#1d5eae] hover:bg-[#18181B]"
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </MagneticButton>
          </div>
        </div>

        {/* Continuous GPU physical drag infinite belt (zero cards) */}
        <div
          ref={trackRef}
          role="region"
          aria-roledescription="carousel"
          aria-label={copy.carouselLabel}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              stepBy(-1);
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              stepBy(1);
            }
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          className={`relative mt-8 h-[350px] overflow-hidden py-4 select-none will-change-transform touch-pan-y sm:h-[400px] ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {/* Edge fade masks */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-30 w-12 bg-gradient-to-r from-[#09090B] to-transparent sm:w-28"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-30 w-12 bg-gradient-to-l from-[#09090B] to-transparent sm:w-28"
          />

          {/* Single reusable WebGL context positioned over the center stack when settled */}
          {webglAvailable && (
            <div
              aria-hidden={!settled}
              className="pointer-events-none absolute top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-[calc(50%+38px)]"
            >
              <ActiveStackModel3D
                slug={activeStack.slug}
                name={activeStack.name}
                glbPath={activeStack.glbPath}
                settled={settled && !isDragging}
                onWebglUnavailable={() => setWebglAvailable(false)}
                className="h-60 w-60 sm:h-72 sm:w-72"
              />
            </div>
          )}

          {stacks.map((stack, index) => (
            <StackBeltItem
              key={stack.slug}
              stack={stack}
              index={index}
              total={total}
              trackPos={trackPos}
              stepPx={stepPx}
              activeIndex={activeIndex}
              settled={settled && !isDragging && webglAvailable}
              hasImageError={Boolean(failedImages[stack.slug])}
              levelLabel={copy.levels[stack.level]}
              proficiencyLabel={copy.proficiencyLabel}
              onImageError={(slug) =>
                setFailedImages((prev) => ({ ...prev, [slug]: true }))
              }
              onSelect={(offset) => {
                if (dragStateRef.current.didDrag) return;
                stepBy(offset);
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
