'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { BorderBeam } from 'border-beam';
import { DistortionWave, hexToRgb } from 'distortion-waves';
import { ThinkingOrb } from 'thinking-orbs';
import { AnimatedHeading } from './AnimatedHeading';
import { ReactiveCard } from './ReactiveCard';
import { usePointerFxEnabled } from '@/hooks/usePointerFxEnabled';
import { languageGateCopy } from '@/data/i18n';
import type { Locale } from '@/data/i18n';

const DARK_WAVE_PALETTE = {
  colors: [hexToRgb('#09090B'), hexToRgb('#132d52'), hexToRgb('#1d5eae')],
  ahead: hexToRgb('#132d52'),
  behind: hexToRgb('#09090B'),
};

const DARK_WAVE_STYLE = {
  anticipation: 0.12,
  travel: 0.95,
  launchGap: 0,
  linger: 0.12,
  rimFade: 0.35,
  rimStrength: 0.18,
  hairlineWhite: 0,
  hairlineOpacity: 0,
  hairlineLinger: 0,
  hairlineFade: 0.05,
  particleLife: 0.7,
};

export function LanguageGate() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const fxEnabled = usePointerFxEnabled();
  const [navigatingTo, setNavigatingTo] = useState<Locale | null>(null);
  const [hoveredLocale, setHoveredLocale] = useState<Locale | null>(null);
  const [waveSource, setWaveSource] = useState<HTMLElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [booted, setBooted] = useState(false);
  const pendingLocaleRef = useRef<Locale | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);
  const navigatedRef = useRef(false);

  const rawParallaxX = useMotionValue(0);
  const rawParallaxY = useMotionValue(0);
  const parallaxX = useSpring(rawParallaxX, { stiffness: 180, damping: 24 });
  const parallaxY = useSpring(rawParallaxY, { stiffness: 180, damping: 24 });

  useEffect(() => {
    setMounted(true);
    const id = window.setTimeout(() => setBooted(true), 320);
    return () => {
      window.clearTimeout(id);
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
      }
    };
  }, []);

  const completeNavigation = (locale: Locale) => {
    if (navigatedRef.current) return;
    navigatedRef.current = true;
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    router.push(`/${locale}`);
  };

  const handleSelect = (locale: Locale, sourceEl: HTMLElement) => {
    if (navigatingTo) return;
    pendingLocaleRef.current = locale;
    setWaveSource(sourceEl);
    setNavigatingTo(locale);

    const fallbackMs = prefersReducedMotion ? 160 : 1800;
    fallbackTimerRef.current = window.setTimeout(() => {
      completeNavigation(locale);
    }, fallbackMs);
  };

  const reducedMotion = mounted && Boolean(prefersReducedMotion);

  const handleMouseParallax = (e: React.PointerEvent<HTMLElement>) => {
    if (!fxEnabled || navigatingTo !== null) return;
    const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    rawParallaxX.set(nx * 6);
    rawParallaxY.set(ny * 4);
  };

  const handleParallaxReset = () => {
    rawParallaxX.set(0);
    rawParallaxY.set(0);
  };

  const content = (
    <main
      onPointerMove={handleMouseParallax}
      onPointerLeave={handleParallaxReset}
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-center bg-[#09090B] px-5 py-12 text-[#F4F4F5]"
    >
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-30 h-[2px] bg-[#18181B]"
      >
        <div
          className="h-full bg-[#1d5eae] transition-all duration-500 ease-out"
          style={{ width: booted ? '100%' : '22%' }}
        />
      </div>

      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-lg"
      >
        <div
          aria-hidden="true"
          className={`mb-5 flex justify-center transition-opacity duration-300 ${
            booted ? 'opacity-65' : 'opacity-100'
          }`}
        >
          {mounted && (
            <ThinkingOrb
              state="connecting"
              size={32}
              theme="dark"
              color="#1d5eae"
              paused={reducedMotion}
            />
          )}
        </div>

        <header className="mb-8 text-center">
          <AnimatedHeading
            as="h1"
            triggerOnMount
            className="text-3xl font-bold tracking-[-0.035em] text-[#F4F4F5] sm:text-4xl"
          >
            {languageGateCopy.title}
          </AnimatedHeading>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            {languageGateCopy.subtitle}
          </p>
        </header>

        <motion.div
          style={fxEnabled ? { x: parallaxX, y: parallaxY } : undefined}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          {(
            [
              {
                locale: 'pt' as const,
                label: languageGateCopy.ptLabel,
                sub: languageGateCopy.ptSub,
              },
              {
                locale: 'en' as const,
                label: languageGateCopy.enLabel,
                sub: languageGateCopy.enSub,
              },
            ] as const
          ).map(({ locale, label, sub }) => {
            const isFocusedOrHovered = hoveredLocale === locale;
            const cardButton = (
              <ReactiveCard maxTilt={5} borderRadius={12}>
                <button
                  type="button"
                  onClick={(e) => handleSelect(locale, e.currentTarget)}
                  onMouseEnter={() => setHoveredLocale(locale)}
                  onMouseLeave={() =>
                    setHoveredLocale((prev) => (prev === locale ? null : prev))
                  }
                  onFocus={() => setHoveredLocale(locale)}
                  onBlur={() =>
                    setHoveredLocale((prev) => (prev === locale ? null : prev))
                  }
                  disabled={navigatingTo !== null}
                  className="group flex min-h-[96px] w-full flex-col justify-between rounded-[12px] border border-[#27272A] bg-[#111114] p-5 text-left transition-colors duration-150 hover:border-[#3F3F46] hover:bg-[#18181B] disabled:opacity-60"
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-lg font-semibold tracking-[-0.02em] text-[#F4F4F5]">
                      {label}
                    </span>
                    <ArrowUpRight
                      size={18}
                      className="text-[#A1A1AA] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1d5eae]"
                      aria-hidden="true"
                    />
                  </div>
                  <span className="mt-2 text-xs text-[#A1A1AA]">{sub}</span>
                </button>
              </ReactiveCard>
            );

            if (!mounted) {
              return <div key={locale}>{cardButton}</div>;
            }

            return (
              <BorderBeam
                key={locale}
                active={!reducedMotion && navigatingTo === null}
                size="md"
                colorVariant="ocean"
                staticColors
                glowSize={isFocusedOrHovered ? 0.45 : 0.25}
                strength={isFocusedOrHovered ? 0.9 : 0.55}
                theme="dark"
                borderRadius={12}
              >
                {cardButton}
              </BorderBeam>
            );
          })}
        </motion.div>
      </motion.div>
    </main>
  );

  if (!mounted) {
    return <div className="min-h-[100svh] w-full bg-[#09090B]">{content}</div>;
  }

  return (
    <DistortionWave
      revealed={navigatingTo !== null}
      type="center"
      palette={DARK_WAVE_PALETTE}
      waveStyle={DARK_WAVE_STYLE}
      source={waveSource}
      reducedMotion="system"
      revealedContent={<div className="min-h-[100svh] w-full bg-[#09090B]" />}
      onFinish={(revealed) => {
        if (revealed && pendingLocaleRef.current) {
          completeNavigation(pendingLocaleRef.current);
        }
      }}
      className="min-h-[100svh] w-full bg-[#09090B]"
    >
      {content}
    </DistortionWave>
  );
}
