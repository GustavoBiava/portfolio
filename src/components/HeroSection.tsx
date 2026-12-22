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

    const pointerState = { x: 72, y: 48 };
    const applyPointer = () => {
      section.style.setProperty('--mx', `${pointerState.x.toFixed(2)}%`);
      section.style.setProperty('--my', `${pointerState.y.toFixed(2)}%`);
    };
    applyPointer();

    const quickX = gsap.quickTo(pointerState, 'x', {
      duration: 0.55,
      ease: 'power3.out',
      onUpdate: applyPointer,
    });
    const quickY = gsap.quickTo(pointerState, 'y', {
      duration: 0.55,
      ease: 'power3.out',
      onUpdate: applyPointer,
    });

    const updateFromClient = (clientX: number, clientY: number) => {
      const rect = section.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const pctX = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
      const pctY = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
      quickX(pctX);
      quickY(pctY);
    };

    const handlePointerMove = (e: PointerEvent) => {
      updateFromClient(e.clientX, e.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) updateFromClient(touch.clientX, touch.clientY);
    };

    section.addEventListener('pointermove', handlePointerMove, { passive: true });
    section.addEventListener('touchmove', handleTouchMove, { passive: true });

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

    return () => {
      section.removeEventListener('pointermove', handlePointerMove);
      section.removeEventListener('touchmove', handleTouchMove);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="inicio"
      style={
        {
          '--mx': '72%',
          '--my': '48%',
        } as React.CSSProperties
      }
      className="relative flex min-h-[100svh] w-full items-center overflow-hidden bg-[#09090B]"
    >
      {/* Reactive radial #1d5eae glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(680px circle at var(--mx) var(--my), rgba(29, 94, 174, 0.24), rgba(29, 94, 174, 0.06) 42%, transparent 74%)',
        }}
      />

      {/* Fine architectural grid with reactive radial mask */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(244, 244, 245, 0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(244, 244, 245, 0.065) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage:
            'radial-gradient(500px circle at var(--mx) var(--my), rgba(0, 0, 0, 0.95) 8%, rgba(0, 0, 0, 0.35) 48%, transparent 82%)',
          WebkitMaskImage:
            'radial-gradient(500px circle at var(--mx) var(--my), rgba(0, 0, 0, 0.95) 8%, rgba(0, 0, 0, 0.35) 48%, transparent 82%)',
        }}
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-5 pt-28 pb-16 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:pt-24 lg:pb-16">
        <div className="lg:col-span-7">
          <p
            ref={greetingRef}
            className="text-base font-medium text-[#A1A1AA] sm:text-lg"
          >
            {copy.greeting}
          </p>
          <AnimatedHeading
            as="h1"
            triggerOnMount
            delay={0.05}
            className="mt-4 text-[clamp(3.5rem,8vw,7.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em] text-[#F4F4F5]"
          >
            {copy.name}
          </AnimatedHeading>
          <AnimatedHeading
            as="p"
            triggerOnMount
            delay={0.14}
            className="mt-6 text-2xl font-medium tracking-[-0.02em] text-[#1d5eae] sm:text-3xl"
          >
            {copy.role}
          </AnimatedHeading>
        </div>

        <div ref={visualRef} className="lg:col-span-5 will-change-transform">
          <HeroAsciiCanvas
            palette="glb"
            renderMode="ascii"
            ariaLabel={copy.canvasLabel}
          />
        </div>
      </div>
    </section>
  );
}
