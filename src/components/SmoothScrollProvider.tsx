'use client';

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

type VelocityListener = (velocity: number) => void;

interface SmoothScrollContextValue {
  subscribeVelocity: (listener: VelocityListener) => () => void;
  scrollTo: (target: string | HTMLElement) => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  subscribeVelocity: () => () => {},
  scrollTo: () => {},
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const listenersRef = useRef<Set<VelocityListener>>(new Set());

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      return () => {
        ScrollTrigger.getAll().forEach((t) => t.kill());
      };
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisRef.current = lenis;

    const handleLenisScroll = () => {
      ScrollTrigger.update();
      const vel = lenis.velocity;
      listenersRef.current.forEach((listener) => listener(vel));
    };

    lenis.on('scroll', handleLenisScroll);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.off('scroll', handleLenisScroll);
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  const subscribeVelocity = (listener: VelocityListener) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  };

  const scrollTo = (target: string | HTMLElement) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0 });
    } else if (typeof target === 'string') {
      const el = document.querySelector(target);
      el?.scrollIntoView();
    } else {
      target.scrollIntoView();
    }
  };

  return (
    <SmoothScrollContext.Provider value={{ subscribeVelocity, scrollTo }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
