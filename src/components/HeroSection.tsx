'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { HeroAsciiCanvas } from './HeroAsciiCanvas';
import type { Dictionary } from '@/data/i18n';

interface HeroSectionProps {
  copy: Dictionary['hero'];
}

export function HeroSection({ copy }: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="inicio"
      className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-5 pt-28 pb-20 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:pt-36 lg:pb-28"
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="lg:col-span-6"
      >
        <p className="text-sm font-medium text-[#A1A1AA] sm:text-base">
          {copy.greeting}
        </p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.035em] text-[#F4F4F5] sm:text-5xl lg:text-6xl">
          {copy.name}
        </h1>
        <p className="mt-4 text-xl font-medium tracking-[-0.02em] text-[#1d5eae] sm:text-2xl">
          {copy.role}
        </p>
      </motion.div>

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="lg:col-span-6"
      >
        <HeroAsciiCanvas
          palette="model"
          renderMode="ascii"
          ariaLabel={copy.canvasLabel}
          interactionHint={copy.interactionHint}
        />
      </motion.div>
    </section>
  );
}
