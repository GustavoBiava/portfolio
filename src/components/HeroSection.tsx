'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatedHeading } from './AnimatedHeading';
import { HeroAsciiCanvas } from './HeroAsciiCanvas';
import type { Dictionary } from '@/data/i18n';

interface HeroSectionProps {
  copy: Dictionary['hero'];
}

export function HeroSection({ copy }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const greetingRef = useRef<HTMLParagraphElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const greeting = greetingRef.current;
    const visual = visualRef.current;
    if (!section || !visual) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (greeting) {
        gsap.fromTo(
          greeting,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }
        );
      }

      gsap.fromTo(
        visual,
        { opacity: 0, scale: 0.96 },
        { opacity: 1, scale: 1, duration: 0.65, delay: 0.12, ease: 'power3.out' }
      );

      gsap.to(visual, {
        yPercent: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="inicio"
      className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-5 pt-28 pb-20 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:pt-36 lg:pb-28"
    >
      <div className="lg:col-span-6">
        <p
          ref={greetingRef}
          className="text-sm font-medium text-[#A1A1AA] sm:text-base"
        >
          {copy.greeting}
        </p>
        <AnimatedHeading
          as="h1"
          triggerOnMount
          delay={0.05}
          className="mt-3 text-4xl font-extrabold tracking-[-0.035em] text-[#F4F4F5] sm:text-5xl lg:text-6xl"
        >
          {copy.name}
        </AnimatedHeading>
        <AnimatedHeading
          as="p"
          triggerOnMount
          delay={0.14}
          className="mt-4 text-xl font-medium tracking-[-0.02em] text-[#1d5eae] sm:text-2xl"
        >
          {copy.role}
        </AnimatedHeading>
      </div>

      <div ref={visualRef} className="lg:col-span-6 will-change-transform">
        <HeroAsciiCanvas
          palette="glb"
          renderMode="ascii"
          ariaLabel={copy.canvasLabel}
        />
      </div>
    </section>
  );
}
