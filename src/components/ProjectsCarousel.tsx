'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { BorderBeam } from 'border-beam';
import { AnimatedHeading } from './AnimatedHeading';
import { MagneticButton } from './MagneticButton';
import { ReactiveCard } from './ReactiveCard';
import { useSectionGlow } from '@/hooks/useSectionGlow';
import { useSmoothScroll } from './SmoothScrollProvider';
import { ProjectDetailModal } from './ProjectDetailModal';
import type { ProjectItem } from '@/data/projects';
import type { Dictionary } from '@/data/i18n';

interface ProjectsCarouselProps {
  copy: Dictionary['projects'];
  items: ProjectItem[];
}

export function ProjectsCarousel({ copy, items }: ProjectsCarouselProps) {
  const prefersReducedMotion = useReducedMotion();
  const { subscribeVelocity } = useSmoothScroll();
  const [mounted, setMounted] = useState(false);
  const [startIndex, setStartIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(4);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const pointerStartX = useRef<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useSectionGlow(sectionRef, 50, 40);

  useEffect(() => {
    setMounted(true);
    const updateCount = () => {
      const w = window.innerWidth;
      if (w >= 960) setVisibleCount(4);
      else if (w >= 640) setVisibleCount(2);
      else setVisibleCount(1);
    };
    updateCount();
    window.addEventListener('resize', updateCount);
    return () => window.removeEventListener('resize', updateCount);
  }, []);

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

  const total = items.length;
  const goPrev = () => setStartIndex((i) => (i - 1 + total) % total);
  const goNext = () => setStartIndex((i) => (i + 1) % total);

  const visibleProjects = Array.from(
    { length: Math.min(visibleCount, total) },
    (_, offset) => items[(startIndex + offset) % total]
  );

  return (
    <section
      ref={sectionRef}
      id="projetos"
      className="relative w-full overflow-x-clip border-t border-[#27272A] bg-[#0D0D10] py-24 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(640px circle at var(--mx, 50%) var(--my, 40%), rgba(29, 94, 174, 0.1), transparent 65%)',
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="flex items-center justify-between gap-4">
          <AnimatedHeading
            as="h2"
            className="text-4xl font-bold tracking-[-0.03em] text-[#F4F4F5] sm:text-5xl lg:text-6xl"
          >
            {copy.title}
          </AnimatedHeading>

          <div className="flex items-center gap-2">
            <MagneticButton strength={5}>
              <button
                type="button"
                onClick={goPrev}
                aria-label={copy.prevLabel}
                className="flex h-11 w-11 items-center justify-center rounded-[8px] border border-[#27272A] bg-[#111114] text-[#F4F4F5] transition-colors hover:border-[#1d5eae] hover:bg-[#18181B]"
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
            </MagneticButton>
            <MagneticButton strength={5}>
              <button
                type="button"
                onClick={goNext}
                aria-label={copy.nextLabel}
                className="flex h-11 w-11 items-center justify-center rounded-[8px] border border-[#27272A] bg-[#111114] text-[#F4F4F5] transition-colors hover:border-[#1d5eae] hover:bg-[#18181B]"
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </MagneticButton>
          </div>
        </div>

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
          className="mt-14 grid grid-cols-1 gap-6 select-none will-change-transform sm:grid-cols-2 lg:grid-cols-4"
        >
          {visibleProjects.map((project) => {
            const isActive =
              mounted &&
              hoveredId === project.id &&
              selectedProject === null &&
              !prefersReducedMotion;
            const thumbContent = (
              <div className="flex h-full w-full flex-col justify-between rounded-[8px] border border-[#27272A] bg-[#111114]/85 p-4 transition-transform duration-300 group-hover:scale-[1.02]">
                <span className="text-xs font-medium text-[#1d5eae]">
                  {project.accentLabel}
                </span>
                <p className="line-clamp-3 text-xs leading-relaxed text-[#A1A1AA]">
                  {project.summary}
                </p>
              </div>
            );

            return (
              <ReactiveCard key={project.id} maxTilt={5} borderRadius={12} className="h-full">
                <BorderBeam
                  active={isActive}
                  size="md"
                  colorVariant="ocean"
                  staticColors
                  glowSize={0.42}
                  strength={0.9}
                  theme="dark"
                  borderRadius={12}
                  className="h-full"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setHoveredId(null);
                      setSelectedProject(project);
                    }}
                    onMouseEnter={() => setHoveredId(project.id)}
                    onMouseLeave={() =>
                      setHoveredId((prev) => (prev === project.id ? null : prev))
                    }
                    onFocus={() => setHoveredId(project.id)}
                    onBlur={() =>
                      setHoveredId((prev) => (prev === project.id ? null : prev))
                    }
                    aria-label={`${project.title} — ${copy.openDetails}`}
                    className="group flex h-full w-full flex-col overflow-hidden rounded-[12px] border border-[#27272A] bg-[#111114] text-left transition-colors hover:bg-[#18181B]"
                  >
                    {/* 4/3 thumbnail (static in carousel with subtle CSS transition) */}
                    <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#27272A] bg-[#09090B] p-5">
                      {thumbContent}
                    </div>

                    <div className="flex w-full items-center justify-between gap-3 px-5 py-4">
                      <span className="truncate text-base font-semibold tracking-[-0.02em] text-[#F4F4F5]">
                        {project.title}
                      </span>
                      <ArrowUpRight
                        size={18}
                        className="shrink-0 text-[#A1A1AA] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1d5eae]"
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                </BorderBeam>
              </ReactiveCard>
            );
          })}
        </div>
      </div>

      <ProjectDetailModal
        project={selectedProject}
        copy={copy}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
