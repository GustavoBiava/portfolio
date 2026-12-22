'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatedHeading } from './AnimatedHeading';
import { ActiveStackModel3D } from './ActiveStackModel3D';
import { useSmoothScroll } from './SmoothScrollProvider';
import { stacks } from '@/data/stacks';
import type { Dictionary } from '@/data/i18n';

interface StacksCarouselProps {
  copy: Dictionary['stacks'];
}

const SLOTS = [-2, -1, 0, 1, 2] as const;

export function StacksCarousel({ copy }: StacksCarouselProps) {
  const prefersReducedMotion = useReducedMotion();
  const { subscribeVelocity } = useSmoothScroll();
  const [centerIndex, setCenterIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const pointerStartX = useRef<number | null>(null);
  const didDragRef = useRef(false);
  const trackRef = useRef<HTMLDivElement>(null);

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

  const total = stacks.length;
  const wrapIndex = (idx: number) => ((idx % total) + total) % total;

  const goPrev = () => setCenterIndex((i) => wrapIndex(i - 1));
  const goNext = () => setCenterIndex((i) => wrapIndex(i + 1));
  const stepBy = (delta: number) => setCenterIndex((i) => wrapIndex(i + delta));

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = e.clientX;
    didDragRef.current = false;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const stepPx = window.innerWidth >= 768 ? 160 : 120;
    let dx = e.clientX - pointerStartX.current;

    if (Math.abs(dx) > 8) {
      didDragRef.current = true;
    }

    while (dx <= -stepPx) {
      stepBy(1);
      pointerStartX.current -= stepPx;
      dx += stepPx;
    }
    while (dx >= stepPx) {
      stepBy(-1);
      pointerStartX.current += stepPx;
      dx -= stepPx;
    }

    setDragOffset(dx);
  };

  const finishDrag = (e?: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    if (e && e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (dragOffset > 40) {
      goPrev();
    } else if (dragOffset < -40) {
      goNext();
    }
    pointerStartX.current = null;
    setIsDragging(false);
    setDragOffset(0);
  };

  return (
    <section
      id="stacks"
      className="w-full overflow-x-clip bg-[#09090B] py-24 sm:py-32"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="flex items-center justify-between gap-4">
          <AnimatedHeading
            as="h2"
            className="text-4xl font-bold tracking-[-0.03em] text-[#F4F4F5] sm:text-5xl lg:text-6xl"
          >
            {copy.title}
          </AnimatedHeading>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label={copy.prevLabel}
              className="flex h-11 w-11 items-center justify-center rounded-[8px] border border-[#27272A] bg-[#111114] text-[#F4F4F5] transition-colors hover:border-[#1d5eae] hover:bg-[#18181B]"
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label={copy.nextLabel}
              className="flex h-11 w-11 items-center justify-center rounded-[8px] border border-[#27272A] bg-[#111114] text-[#F4F4F5] transition-colors hover:border-[#1d5eae] hover:bg-[#18181B]"
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Cardless infinite draggable strip */}
        <div
          ref={trackRef}
          role="region"
          aria-roledescription="carousel"
          aria-label={copy.carouselLabel}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              goPrev();
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              goNext();
            }
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          className={`relative mt-14 overflow-hidden py-6 select-none will-change-transform touch-pan-y ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {/* Edge fade masks for infinite belt illusion */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-30 w-12 bg-gradient-to-r from-[#09090B] to-transparent sm:w-24"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-30 w-12 bg-gradient-to-l from-[#09090B] to-transparent sm:w-24"
          />

          <motion.div
            animate={prefersReducedMotion ? undefined : { x: dragOffset }}
            transition={
              isDragging
                ? { type: 'tween', duration: 0 }
                : { type: 'spring', stiffness: 320, damping: 28 }
            }
            className="flex items-center justify-center gap-4 sm:gap-8 lg:gap-12"
          >
            {SLOTS.map((offset) => {
              const idx = wrapIndex(centerIndex + offset);
              const stack = stacks[idx];
              const isCenter = offset === 0;
              const isOuter = Math.abs(offset) === 2;
              const hasImageError = Boolean(failedImages[stack.slug]);
              const levelLabel = copy.levels[stack.level];

              return (
                <motion.button
                  key={`slot-${offset}`}
                  type="button"
                  whileHover={
                    prefersReducedMotion || isCenter
                      ? undefined
                      : { y: -4, scale: 0.94 }
                  }
                  transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                  onClick={() => {
                    if (didDragRef.current) return;
                    if (offset !== 0) stepBy(offset);
                  }}
                  aria-current={isCenter ? 'true' : undefined}
                  aria-label={`${stack.name} — ${levelLabel}`}
                  className={`group flex shrink-0 flex-col items-center justify-center bg-transparent p-2 text-center focus-visible:outline-none ${
                    isCenter
                      ? 'z-20 w-56 sm:w-64'
                      : isOuter
                        ? 'hidden w-32 opacity-25 transition-opacity duration-200 hover:opacity-55 lg:flex'
                        : 'flex w-28 opacity-55 transition-opacity duration-200 hover:opacity-85 sm:w-40'
                  }`}
                >
                  {isCenter ? (
                    <>
                      <ActiveStackModel3D
                        slug={stack.slug}
                        name={stack.name}
                        glbPath={stack.glbPath}
                        fallbackImagePath={stack.stackImagePath}
                        className="h-44 w-44 sm:h-52 sm:w-52"
                      />

                      <span className="mt-4 text-xl font-bold tracking-[-0.02em] text-[#F4F4F5] sm:text-2xl">
                        {stack.name}
                      </span>

                      <div className="mt-3 flex w-40 flex-col items-center gap-1.5 sm:w-44">
                        <div
                          role="progressbar"
                          aria-label={`${copy.proficiencyLabel}: ${levelLabel}`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={stack.proficiencyPct}
                          className="h-1.5 w-full overflow-hidden rounded-full bg-[#27272A]"
                        >
                          <div
                            className="h-full rounded-full bg-[#1d5eae] transition-all duration-300"
                            style={{ width: `${stack.proficiencyPct}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium tracking-wide text-[#A1A1AA]">
                          {levelLabel}
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div
                        className={`flex items-center justify-center transition-transform duration-200 group-hover:-translate-y-1 ${
                          isOuter
                            ? 'h-20 w-20'
                            : 'h-24 w-24 sm:h-32 sm:w-32'
                        }`}
                      >
                        {!hasImageError ? (
                          <img
                            src={stack.stackImagePath}
                            alt={stack.name}
                            draggable={false}
                            className="h-full w-full object-contain"
                            onError={() =>
                              setFailedImages((prev) => ({
                                ...prev,
                                [stack.slug]: true,
                              }))
                            }
                          />
                        ) : (
                          <div className="flex h-16 w-16 items-center justify-center rounded-[12px] border border-[#27272A] bg-[#111114] text-base font-bold text-[#F4F4F5]">
                            {stack.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>

                      <span className="mt-3 text-xs font-medium tracking-[-0.01em] text-[#A1A1AA] sm:text-sm">
                        {stack.name}
                      </span>

                      <div
                        aria-hidden="true"
                        className="mt-2 h-1 w-14 overflow-hidden rounded-full bg-[#27272A]"
                      >
                        <div
                          className="h-full rounded-full bg-[#1d5eae]/80"
                          style={{ width: `${stack.proficiencyPct}%` }}
                        />
                      </div>
                    </>
                  )}
                </motion.button>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
