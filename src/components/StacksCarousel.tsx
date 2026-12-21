'use client';

import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { stacks } from '@/data/stacks';
import type { Dictionary } from '@/data/i18n';

interface StacksCarouselProps {
  copy: Dictionary['stacks'];
}

export function StacksCarousel({ copy }: StacksCarouselProps) {
  const [centerIndex, setCenterIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const pointerStartX = useRef<number | null>(null);

  const total = stacks.length;
  const prevIndex = (centerIndex - 1 + total) % total;
  const nextIndex = (centerIndex + 1) % total;

  const goPrev = () => setCenterIndex((i) => (i - 1 + total) % total);
  const goNext = () => setCenterIndex((i) => (i + 1) % total);

  const visibleSlots = [
    { idx: prevIndex, position: 'left' as const },
    { idx: centerIndex, position: 'center' as const },
    { idx: nextIndex, position: 'right' as const },
  ];

  return (
    <section
      id="stacks"
      className="w-full bg-[#09090B] py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-[-0.03em] text-[#F4F4F5] sm:text-3xl">
            {copy.title}
          </h2>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label={copy.prevLabel}
              className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#27272A] bg-[#111114] text-[#F4F4F5] transition-colors hover:border-[#1d5eae] hover:bg-[#18181B]"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label={copy.nextLabel}
              className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#27272A] bg-[#111114] text-[#F4F4F5] transition-colors hover:border-[#1d5eae] hover:bg-[#18181B]"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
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
          onPointerDown={(e) => {
            pointerStartX.current = e.clientX;
          }}
          onPointerUp={(e) => {
            if (pointerStartX.current === null) return;
            const dx = e.clientX - pointerStartX.current;
            pointerStartX.current = null;
            if (dx > 40) goPrev();
            else if (dx < -40) goNext();
          }}
          className="mt-10 grid grid-cols-1 items-center gap-4 select-none md:grid-cols-3 md:gap-6"
        >
          {visibleSlots.map(({ idx, position }) => {
            const stack = stacks[idx];
            const isCenter = position === 'center';
            const hasImageError = Boolean(failedImages[stack.slug]);

            return (
              <button
                key={`${position}-${stack.slug}`}
                type="button"
                onClick={() => {
                  if (position === 'left') goPrev();
                  else if (position === 'right') goNext();
                }}
                aria-current={isCenter ? 'true' : undefined}
                className={`group flex flex-col items-center justify-center rounded-[12px] border p-8 transition-all duration-200 ${
                  isCenter
                    ? 'border-[#1d5eae] bg-[#18181B]'
                    : 'hidden border-[#27272A] bg-[#111114] opacity-60 scale-[0.92] hover:opacity-85 md:flex'
                }`}
              >
                <div className="flex h-36 w-36 items-center justify-center transition-transform duration-200 group-hover:-translate-y-1 group-hover:scale-105">
                  {!hasImageError ? (
                    <img
                      src={stack.stackImagePath}
                      alt={stack.name}
                      className="h-32 w-32 object-contain"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [stack.slug]: true,
                        }))
                      }
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-[12px] border border-[#27272A] bg-[#09090B] text-xl font-bold text-[#F4F4F5]">
                      {stack.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>
                <span className="mt-5 text-base font-semibold tracking-[-0.02em] text-[#F4F4F5]">
                  {stack.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
