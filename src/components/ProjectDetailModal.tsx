'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ExternalLink, Github, X } from 'lucide-react';
import type { ProjectItem } from '@/data/projects';
import type { Dictionary } from '@/data/i18n';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  copy: Dictionary['projects'];
  onClose: () => void;
}

export function ProjectDetailModal({
  project,
  copy,
  onClose,
}: ProjectDetailModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!project) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/80 p-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.div
            key={project.id}
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, scale: 0.94, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? undefined
                : { opacity: 0, scale: 0.96, y: 8 }
            }
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
            className="w-full max-w-lg rounded-[12px] border border-[#27272A] bg-[#111114] p-6 text-[#F4F4F5]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-medium text-[#1d5eae]">
                  {project.accentLabel}
                </span>
                <h3
                  id="project-modal-title"
                  className="mt-1 text-2xl font-bold tracking-[-0.02em] text-[#F4F4F5]"
                >
                  {project.title}
                </h3>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label={copy.closeModal}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[#27272A] bg-[#09090B] text-[#A1A1AA] transition-colors hover:border-[#3F3F46] hover:text-[#F4F4F5]"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="relative mt-4 aspect-[16/7] w-full overflow-hidden rounded-[8px] border border-[#27272A] bg-gradient-to-br from-[#1d5eae]/20 via-[#111114] to-[#09090B] transition-opacity duration-300 motion-reduce:transition-none">
              {project.image ? (
                <>
                  <img
                    src={project.image}
                    alt={project.title}
                    draggable={false}
                    className="h-full w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/60 via-transparent to-transparent"
                  />
                </>
              ) : (
                <div className="flex h-full w-full items-end justify-between p-4">
                  <span className="text-xs font-medium text-[#A1A1AA]">
                    {project.summary}
                  </span>
                </div>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA]">
              {project.description}
            </p>

            <div className="mt-5">
              <p className="text-xs font-medium text-[#A1A1AA]">
                {copy.stackLabel}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-[8px] border border-[#27272A] bg-[#09090B] px-2.5 py-1 text-xs font-medium text-[#F4F4F5]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-[8px] border border-[#27272A] bg-[#09090B] px-4 text-sm font-medium text-[#F4F4F5] transition-colors hover:border-[#1d5eae] hover:bg-[#18181B]"
              >
                <Github size={16} aria-hidden="true" />
                <span>{copy.githubLabel}</span>
              </a>
              {project.demoUrl?.trim() && (
                <a
                  href={project.demoUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-[8px] bg-[#1d5eae] px-4 text-sm font-medium text-[#F4F4F5] transition-colors hover:bg-[#256ec7]"
                >
                  <ExternalLink size={16} aria-hidden="true" />
                  <span>{copy.demoLabel}</span>
                </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
