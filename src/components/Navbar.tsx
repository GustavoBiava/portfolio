'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { BorderBeam } from 'border-beam';
import { MessageSquare } from 'lucide-react';
import { MagneticButton } from './MagneticButton';
import { useSmoothScroll } from './SmoothScrollProvider';
import type { Dictionary } from '@/data/i18n';

interface NavbarProps {
  copy: Dictionary['nav'];
  contactOpenLabel: string;
  onOpenContact: () => void;
}

const SECTION_IDS = ['inicio', 'experiencia', 'stacks', 'projetos'] as const;
type SectionId = (typeof SECTION_IDS)[number];

export function Navbar({
  copy,
  contactOpenLabel,
  onOpenContact,
}: NavbarProps) {
  const prefersReducedMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const [active, setActive] = useState<SectionId>('inicio');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id as SectionId);
          }
        }
      },
      {
        rootMargin: '-35% 0px -50% 0px',
        threshold: 0.05,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const links: { id: SectionId; label: string }[] = [
    { id: 'inicio', label: copy.home },
    { id: 'experiencia', label: copy.experience },
    { id: 'stacks', label: copy.stacks },
    { id: 'projetos', label: copy.projects },
  ];

  const navPill = (
    <nav
      aria-label={copy.navAria}
      className="pointer-events-auto flex items-center gap-1 rounded-full border border-[#27272A] bg-[#111114] p-1.5"
    >
      {links.map((item) => {
        const isActive = active === item.id;
        return (
          <MagneticButton key={item.id} strength={4}>
            <a
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                setActive(item.id);
                scrollTo(`#${item.id}`);
              }}
              className={`block rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-150 sm:px-4 sm:text-sm ${
                isActive
                  ? 'bg-[#1d5eae] text-[#F4F4F5]'
                  : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
              }`}
            >
              {item.label}
            </a>
          </MagneticButton>
        );
      })}
    </nav>
  );

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-40 flex items-center justify-center gap-2 px-4 sm:top-5">
      {mounted ? (
        <BorderBeam
          active={!prefersReducedMotion}
          size="sm"
          colorVariant="ocean"
          staticColors
          glowSize={0.22}
          strength={0.42}
          theme="dark"
          borderRadius={9999}
          className="pointer-events-auto"
        >
          {navPill}
        </BorderBeam>
      ) : (
        navPill
      )}

      {/* Mobile FAB aligned to the right of the navbar pill (< 768px) */}
      <MagneticButton strength={5} className="pointer-events-auto md:hidden">
        <button
          type="button"
          onClick={onOpenContact}
          aria-label={contactOpenLabel}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#3F3F46] bg-[#111114] text-[#F4F4F5] transition-colors hover:border-[#1d5eae] hover:bg-[#18181B]"
        >
          <MessageSquare size={17} aria-hidden="true" />
        </button>
      </MagneticButton>
    </div>
  );
}
