'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface AnimatedHeadingProps {
  as?: 'h1' | 'h2' | 'p';
  children: string;
  className?: string;
  triggerOnMount?: boolean;
  delay?: number;
  id?: string;
}

export function AnimatedHeading({
  as: Tag = 'h2',
  children,
  className = '',
  triggerOnMount = false,
  delay = 0,
  id,
}: AnimatedHeadingProps) {
  const containerRef = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const words = el.querySelectorAll<HTMLElement>('[data-word-inner]');
      if (words.length === 0) return;

      gsap.fromTo(
        words,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.045,
          delay,
          ease: 'power4.out',
          clearProps: 'transform',
          scrollTrigger: triggerOnMount
            ? undefined
            : {
                trigger: el,
                start: 'top 88%',
                once: true,
              },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [children, delay, triggerOnMount]);

  const tokens = children.split(' ');

  return (
    <Tag ref={containerRef} id={id} className={className} aria-label={children}>
      {tokens.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom"
          aria-hidden="true"
        >
          <span data-word-inner className="inline-block will-change-transform">
            {word}
            {idx < tokens.length - 1 ? '\u00A0' : ''}
          </span>
        </span>
      ))}
    </Tag>
  );
}
