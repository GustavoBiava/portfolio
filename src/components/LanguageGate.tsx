'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { languageGateCopy } from '@/data/i18n';
import type { Locale } from '@/data/i18n';

export function LanguageGate() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const [navigatingTo, setNavigatingTo] = useState<Locale | null>(null);
  const [booted, setBooted] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setBooted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const handleSelect = (locale: Locale) => {
    if (navigatingTo) return;
    setNavigatingTo(locale);
    const delay = prefersReducedMotion ? 80 : 280;
    window.setTimeout(() => {
      router.push(`/${locale}`);
    }, delay);
  };

  return (
    <main className="relative flex min-h-[100svh] w-full flex-col items-center justify-center bg-[#09090B] px-5 py-12 text-[#F4F4F5]">
      {/* Subtle initial hairline loading bar */}
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-30 h-[2px] bg-[#18181B]"
      >
        <div
          className="h-full bg-[#1d5eae] transition-all duration-500 ease-out"
          style={{ width: booted ? '100%' : '18%' }}
        />
      </div>

      {/* distortion-waves inspired transition overlay */}
      {navigatingTo && !prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1.04 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-0 z-20 bg-[#09090B]/90"
        />
      )}

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-lg"
      >
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-[-0.035em] text-[#F4F4F5] sm:text-4xl">
            {languageGateCopy.title}
          </h1>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            {languageGateCopy.subtitle}
          </p>
        </header>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handleSelect('pt')}
            disabled={navigatingTo !== null}
            className="border-beam-card group flex min-h-[88px] w-full flex-col justify-between rounded-[12px] border border-[#27272A] bg-[#111114] p-5 text-left transition-colors duration-150 hover:border-[#3F3F46] hover:bg-[#18181B] disabled:opacity-60"
          >
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold tracking-[-0.02em] text-[#F4F4F5]">
                {languageGateCopy.ptLabel}
              </span>
              <ArrowUpRight
                size={18}
                className="text-[#71717A] transition-colors duration-150 group-hover:text-[#1d5eae]"
                aria-hidden="true"
              />
            </div>
            <span className="mt-2 text-xs text-[#A1A1AA]">
              {languageGateCopy.ptSub}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSelect('en')}
            disabled={navigatingTo !== null}
            className="border-beam-card group flex min-h-[88px] w-full flex-col justify-between rounded-[12px] border border-[#27272A] bg-[#111114] p-5 text-left transition-colors duration-150 hover:border-[#3F3F46] hover:bg-[#18181B] disabled:opacity-60"
          >
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold tracking-[-0.02em] text-[#F4F4F5]">
                {languageGateCopy.enLabel}
              </span>
              <ArrowUpRight
                size={18}
                className="text-[#71717A] transition-colors duration-150 group-hover:text-[#1d5eae]"
                aria-hidden="true"
              />
            </div>
            <span className="mt-2 text-xs text-[#A1A1AA]">
              {languageGateCopy.enSub}
            </span>
          </button>
        </div>
      </motion.div>
    </main>
  );
}
