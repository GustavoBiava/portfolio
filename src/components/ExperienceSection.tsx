'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatedHeading } from './AnimatedHeading';
import { ReactiveCard } from './ReactiveCard';
import { useSectionGlow } from '@/hooks/useSectionGlow';
import type { ExperienceItem } from '@/data/experience';

interface ExperienceSectionProps {
  title: string;
  items: ExperienceItem[];
}

export function ExperienceSection({ title, items }: ExperienceSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useSectionGlow(sectionRef, 65, 35);

  useEffect(() => {
    const section = sectionRef.current;
    const timeline = timelineRef.current;
    const line = lineRef.current;
    if (!section || !timeline || !line) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          transformOrigin: 'top center',
          scrollTrigger: {
            trigger: timeline,
            start: 'top 80%',
            end: 'bottom 70%',
            scrub: true,
          },
        }
      );

      const cards = timeline.querySelectorAll<HTMLElement>('[data-exp-card]');
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.14,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: timeline,
              start: 'top 82%',
              once: true,
            },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, [items]);

  return (
    <section
      ref={sectionRef}
      id="experiencia"
      className="relative w-full overflow-hidden border-y border-[#27272A] bg-[#0D0D10] py-24 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(600px circle at var(--mx, 65%) var(--my, 35%), rgba(29, 94, 174, 0.1), transparent 65%)',
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <AnimatedHeading
          as="h2"
          className="text-4xl font-bold tracking-[-0.03em] text-[#F4F4F5] sm:text-5xl lg:text-6xl"
        >
          {title}
        </AnimatedHeading>

        <div ref={timelineRef} className="relative mt-14 pl-7 sm:pl-10">
          {/* Vertical timeline line drawn on scroll */}
          <div
            ref={lineRef}
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-2 w-[2px] -translate-x-1/2 origin-top bg-[#1d5eae] will-change-transform"
          />

          <div className="flex flex-col gap-10">
            {items.map((item) => (
              <div key={item.id} data-exp-card className="relative">
                {/* Timeline circular marker */}
                <span
                  aria-hidden="true"
                  className={`absolute top-7 -left-[20px] z-20 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 sm:-left-[32px] ${
                    item.current
                      ? 'border-[#1d5eae] bg-[#1d5eae]'
                      : 'border-[#3F3F46] bg-[#0D0D10]'
                  }`}
                />

                <ReactiveCard maxTilt={3.5} borderRadius={12}>
                  <article className="relative rounded-[12px] border border-[#27272A] bg-[#111114] p-6 sm:p-8">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                      <h3 className="text-xl font-semibold tracking-[-0.02em] text-[#F4F4F5] sm:text-2xl">
                        {item.role}
                      </h3>
                      <span className="tabular-nums text-xs font-medium text-[#71717A] sm:text-sm">
                        {item.period}
                      </span>
                    </div>

                    <p className="mt-1.5 text-sm font-medium text-[#1d5eae] sm:text-base">
                      {item.company}
                    </p>

                    <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
                      {item.highlights.map((highlight) => (
                        <li key={highlight.text} className="space-y-2">
                          <div className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1d5eae]"
                            />
                            <span>{highlight.text}</span>
                          </div>

                          {highlight.details && highlight.details.length > 0 && (
                            <ul className="ml-4 space-y-1.5 border-l border-[#3F3F46] pl-3.5 text-xs leading-relaxed text-[#A1A1AA]/90 sm:text-sm">
                              {highlight.details.map((detail) => (
                                <li key={detail} className="flex items-start gap-2">
                                  <span
                                    aria-hidden="true"
                                    className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#52525B]"
                                  />
                                  <span>{detail}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      ))}
                    </ul>
                  </article>
                </ReactiveCard>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
