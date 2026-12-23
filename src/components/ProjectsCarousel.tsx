'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { BorderBeam } from 'border-beam';
import { AnimatedHeading } from './AnimatedHeading';
import { MagneticButton } from './MagneticButton';
import { ReactiveCard } from './ReactiveCard';
import { useSectionGlow } from '@/hooks/useSectionGlow';
import { useSmoothScroll } from './SmoothScrollProvider';
import type { ProjectItem } from '@/data/projects';
import type { Dictionary } from '@/data/i18n';

const ProjectDetailModal = dynamic(
  () => import('./ProjectDetailModal').then((m) => m.ProjectDetailModal),
  { ssr: false }
);

interface ProjectsCarouselProps {
  copy: Dictionary['projects'];
  items: ProjectItem[];
}

const DRAG_THRESHOLD_PX = 6;

function wrapSignedOffset(index: number, pos: number, total: number): number {
  const raw = (((index - pos) % total) + total) % total;
  return raw > total / 2 ? raw - total : raw;
}

interface ProjectBeltCardProps {
  project: ProjectItem;
  index: number;
  total: number;
  trackPos: MotionValue<number>;
  cardWidth: number;
  stepPx: number;
  isMobile: boolean;
  isCenter: boolean;
  isBeamActive: boolean;
  openDetailsLabel: string;
  onSelect: (offset: number) => void;
  onOpen: (project: ProjectItem) => void;
}

function ProjectBeltCard({
  project,
  index,
  total,
  trackPos,
  cardWidth,
  stepPx,
  isMobile,
  isCenter,
  isBeamActive,
  openDetailsLabel,
  onSelect,
  onOpen,
}: ProjectBeltCardProps) {
  const x = useTransform(trackPos, (pos) => {
    const offset = wrapSignedOffset(index, pos, total);
    return offset * stepPx;
  });

  const scale = useTransform(trackPos, (pos) => {
    const dist = Math.abs(wrapSignedOffset(index, pos, total));
    if (dist <= 1) return 1 - dist * 0.24;
    if (dist <= 2) return 0.76 - (dist - 1) * 0.16;
    return Math.max(0.5, 0.6 - (dist - 2) * 0.1);
  });

  const opacity = useTransform(trackPos, (pos) => {
    const dist = Math.abs(wrapSignedOffset(index, pos, total));
    if (isMobile) {
      if (dist <= 1) return 1 - dist * 0.62;
      if (dist >= 1.65) return 0;
      return Math.max(0, 0.38 * (1 - (dist - 1) / 0.65));
    }
    if (dist <= 1) return 1 - dist * 0.58;
    if (dist <= 2) return 0.42 - (dist - 1) * 0.24;
    if (dist >= 2.75) return 0;
    return Math.max(0, 0.18 * (1 - (dist - 2) / 0.75));
  });

  const filter = useTransform(trackPos, (pos) => {
    const dist = Math.abs(wrapSignedOffset(index, pos, total));
    const brightness =
      dist <= 1
        ? 1 - dist * 0.28
        : dist <= 2
          ? 0.72 - (dist - 1) * 0.17
          : 0.55;
    const saturate =
      dist <= 1
        ? 1 - dist * 0.35
        : dist <= 2
          ? 0.65 - (dist - 1) * 0.2
          : 0.45;
    return `brightness(${brightness.toFixed(3)}) saturate(${saturate.toFixed(3)})`;
  });

  const zIndex = useTransform(trackPos, (pos) => {
    const dist = Math.abs(wrapSignedOffset(index, pos, total));
    return Math.round(25 - dist * 6);
  });

  return (
    <motion.div
      style={{ x, scale, opacity, zIndex, filter, width: cardWidth }}
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 will-change-transform"
    >
      <ReactiveCard maxTilt={5} borderRadius={12} className="h-full">
        <BorderBeam
          active={isBeamActive}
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
              const offset = wrapSignedOffset(index, trackPos.get(), total);
              if (Math.abs(offset) > 0.25) {
                onSelect(Math.round(offset));
                return;
              }
              onOpen(project);
            }}
            aria-current={isCenter ? 'true' : undefined}
            aria-label={`${project.title} — ${openDetailsLabel}`}
            className="group flex h-full w-full flex-col overflow-hidden rounded-[12px] border border-[#27272A] bg-[#111114] text-left transition-colors hover:bg-[#18181B]"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#27272A] bg-[#09090B]">
              {project.image ? (
                <>
                  <img
                    src={project.image}
                    alt={project.title}
                    loading="lazy"
                    draggable={false}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="pointer-events-none absolute top-3 left-3 rounded-full border border-[#27272A]/80 bg-[#09090B]/80 px-2.5 py-1 text-[11px] font-medium text-[#F4F4F5] backdrop-blur-sm">
                    {project.accentLabel}
                  </span>
                </>
              ) : (
                <div className="h-full w-full p-5">
                  <div className="flex h-full w-full flex-col justify-between rounded-[8px] border border-[#27272A] bg-[#111114]/85 p-4 transition-transform duration-300 group-hover:scale-[1.02]">
                    <span className="text-xs font-medium text-[#1d5eae]">
                      {project.accentLabel}
                    </span>
                    <p className="line-clamp-3 text-xs leading-relaxed text-[#A1A1AA]">
                      {project.summary}
                    </p>
                  </div>
                </div>
              )}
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
    </motion.div>
  );
}

export function ProjectsCarousel({ copy, items }: ProjectsCarouselProps) {
  const prefersReducedMotion = useReducedMotion();
  const { subscribeVelocity } = useSmoothScroll();
  const [mounted, setMounted] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [cardWidth, setCardWidth] = useState(360);
  const [stepPx, setStepPx] = useState(250);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [hasOpenedModal, setHasOpenedModal] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const trackPos = useMotionValue(0);
  const targetPosRef = useRef(0);
  const animControlsRef = useRef<ReturnType<typeof animate> | null>(null);
  const suppressClickRef = useRef(false);
  const suppressTimerRef = useRef<number | null>(null);

  const dragStateRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    startPos: number;
    lastX: number;
    lastTime: number;
    velocityPx: number;
    didDrag: boolean;
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    startPos: 0,
    lastX: 0,
    lastTime: 0,
    velocityPx: 0,
    didDrag: false,
  });

  useSectionGlow(sectionRef, 50, 40);

  const total = items.length;
  const wrapIndex = (idx: number) => ((idx % total) + total) % total;

  useEffect(() => {
    setMounted(true);
    const updateMetrics = () => {
      const w = window.innerWidth;
      if (w >= 1024) {
        setIsMobile(false);
        setCardWidth(360);
        setStepPx(250);
      } else if (w >= 640) {
        setIsMobile(false);
        setCardWidth(300);
        setStepPx(200);
      } else {
        setIsMobile(true);
        const cw = Math.min(260, Math.max(220, Math.round((w - 40) * 0.72)));
        setCardWidth(cw);
        setStepPx(Math.round(cw * 0.7));
      }
    };
    updateMetrics();

    window.addEventListener('resize', updateMetrics);
    return () => {
      window.removeEventListener('resize', updateMetrics);
    };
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

  useEffect(() => {
    const unsubscribe = trackPos.on('change', (latest) => {
      const rounded = Math.round(latest);
      const nearest = ((rounded % total) + total) % total;
      setActiveIndex((prev) => (prev === nearest ? prev : nearest));
    });
    return () => {
      unsubscribe();
      animControlsRef.current?.stop();
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
      }
    };
  }, [trackPos, total]);

  const trackHeight = Math.round(cardWidth * 0.75 + 84);

  const animateToPos = (target: number, velocityItemsPerSec = 0) => {
    targetPosRef.current = target;
    setActiveIndex(wrapIndex(Math.round(target)));
    animControlsRef.current?.stop();

    if (prefersReducedMotion) {
      trackPos.set(target);
      return;
    }

    animControlsRef.current = animate(trackPos, target, {
      type: 'spring',
      stiffness: 240,
      damping: 26,
      mass: 0.9,
      velocity: velocityItemsPerSec,
    });
  };

  const stepBy = (delta: number) => {
    animateToPos(Math.round(targetPosRef.current) + delta);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    animControlsRef.current?.stop();
    targetPosRef.current = trackPos.get();
    if (suppressTimerRef.current !== null) {
      window.clearTimeout(suppressTimerRef.current);
      suppressTimerRef.current = null;
    }
    suppressClickRef.current = false;

    const now = performance.now();
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startPos: trackPos.get(),
      lastX: e.clientX,
      lastTime: now,
      velocityPx: 0,
      didDrag: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (drag.pointerId === null) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.didDrag && Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX) {
      drag.didDrag = true;
      setIsDragging(true);
      if (!e.currentTarget.hasPointerCapture(drag.pointerId)) {
        e.currentTarget.setPointerCapture(drag.pointerId);
      }
    }

    if (!drag.didDrag) return;

    const now = performance.now();
    const dt = Math.max(8, now - drag.lastTime);
    const instantVx = ((e.clientX - drag.lastX) / dt) * 1000;
    drag.velocityPx = drag.velocityPx * 0.45 + instantVx * 0.55;
    drag.lastX = e.clientX;
    drag.lastTime = now;

    trackPos.set(drag.startPos - dx / stepPx);
  };

  const finishDrag = (e?: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (drag.pointerId === null) return;

    if (e && e.currentTarget.hasPointerCapture(drag.pointerId)) {
      e.currentTarget.releasePointerCapture(drag.pointerId);
    }

    const hadDrag = drag.didDrag;
    drag.pointerId = null;
    drag.didDrag = false;
    setIsDragging(false);

    if (!hadDrag) return;

    suppressClickRef.current = true;
    suppressTimerRef.current = window.setTimeout(() => {
      suppressClickRef.current = false;
      suppressTimerRef.current = null;
    }, 60);

    const currentPos = trackPos.get();
    const velocityItems = -drag.velocityPx / stepPx;
    const projected = currentPos + velocityItems * 0.14;
    const snapped = Math.round(projected);
    animateToPos(snapped, velocityItems);
  };

  const handleSelectOffset = (offset: number) => {
    if (suppressClickRef.current) return;
    stepBy(offset);
  };

  const handleOpenProject = (project: ProjectItem) => {
    if (suppressClickRef.current) return;
    setHasOpenedModal(true);
    setSelectedProject(project);
  };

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
                onClick={() => stepBy(-1)}
                aria-label={copy.prevLabel}
                className="flex h-11 w-11 items-center justify-center rounded-[8px] border border-[#27272A] bg-[#111114] text-[#F4F4F5] transition-colors hover:border-[#1d5eae] hover:bg-[#18181B]"
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
            </MagneticButton>
            <MagneticButton strength={5}>
              <button
                type="button"
                onClick={() => stepBy(1)}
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
              stepBy(-1);
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              stepBy(1);
            }
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          style={{
            height: trackHeight,
            maskImage:
              'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
          }}
          className={`relative mt-14 overflow-hidden select-none will-change-transform touch-pan-y ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {items.map((project, index) => {
            const isCenter = index === activeIndex;
            return (
              <ProjectBeltCard
                key={project.id}
                project={project}
                index={index}
                total={total}
                trackPos={trackPos}
                cardWidth={cardWidth}
                stepPx={stepPx}
                isMobile={isMobile}
                isCenter={isCenter}
                isBeamActive={
                  mounted &&
                  isCenter &&
                  !isDragging &&
                  selectedProject === null &&
                  !prefersReducedMotion
                }
                openDetailsLabel={copy.openDetails}
                onSelect={handleSelectOffset}
                onOpen={handleOpenProject}
              />
            );
          })}
        </div>
      </div>

      {hasOpenedModal && (
        <ProjectDetailModal
          project={selectedProject}
          copy={copy}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </section>
  );
}
