'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { ProjectDetailModal } from './ProjectDetailModal';
import type { ProjectItem } from '@/data/projects';
import type { Dictionary } from '@/data/i18n';

interface ProjectsCarouselProps {
  copy: Dictionary['projects'];
  items: ProjectItem[];
}

export function ProjectsCarousel({ copy, items }: ProjectsCarouselProps) {
  const [startIndex, setStartIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(4);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const pointerStartX = useRef<number | null>(null);

  useEffect(() => {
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

  const total = items.length;
  const goPrev = () => setStartIndex((i) => (i - 1 + total) % total);
  const goNext = () => setStartIndex((i) => (i + 1) % total);

  const visibleProjects = Array.from(
    { length: Math.min(visibleCount, total) },
    (_, offset) => items[(startIndex + offset) % total]
  );

  return (
    <section
      id="projetos"
      className="w-full border-t border-[#27272A] bg-[#0D0D10] py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-[-0.03em] text-[#F4F4F5] sm:text-3xl">
            {copy.title}
          </h2>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label={copy.prevLabel}
              className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#27272A] bg-[#111114] text-[#F4F4F5] transition-colors hover:border-[#1d5eae] hover:bg-[#18181B]"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label={copy.nextLabel}
              className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#27272A] bg-[#111114] text-[#F4F4F5] transition-colors hover:border-[#1d5eae] hover:bg-[#18181B]"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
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
          className="mt-10 grid grid-cols-1 gap-5 select-none sm:grid-cols-2 lg:grid-cols-4"
        >
          {visibleProjects.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => setSelectedProject(project)}
              aria-label={`${project.title} — ${copy.openDetails}`}
              className="border-beam-card group flex flex-col overflow-hidden rounded-[12px] border border-[#27272A] bg-[#111114] text-left transition-colors hover:bg-[#18181B]"
            >
              {/* 4/3 placeholder thumbnail with img-fx */}
              <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#27272A] bg-[#09090B] p-4">
                <div className="img-fx flex h-full w-full flex-col justify-between rounded-[8px] border border-[#27272A] bg-[#111114] p-4">
                  <span className="text-xs font-medium text-[#1d5eae]">
                    {project.accentLabel}
                  </span>
                  <p className="line-clamp-3 text-xs leading-relaxed text-[#A1A1AA]">
                    {project.summary}
                  </p>
                </div>
              </div>

              <div className="flex w-full items-center justify-between gap-3 px-4 py-3.5">
                <span className="truncate text-sm font-semibold tracking-[-0.02em] text-[#F4F4F5]">
                  {project.title}
                </span>
                <ArrowUpRight
                  size={16}
                  className="shrink-0 text-[#71717A] transition-colors group-hover:text-[#1d5eae]"
                  aria-hidden="true"
                />
              </div>
            </button>
          ))}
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
