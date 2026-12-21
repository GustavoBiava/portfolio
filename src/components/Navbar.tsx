'use client';

import { useEffect, useState } from 'react';
import { MessageSquare } from 'lucide-react';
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
  const [active, setActive] = useState<SectionId>('inicio');

  useEffect(() => {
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

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-40 flex items-center justify-center gap-2 px-4 sm:top-5">
      <nav
        aria-label={copy.navAria}
        className="pointer-events-auto flex items-center gap-1 rounded-full border border-[#27272A] bg-[#111114] p-1.5"
      >
        {links.map((item) => {
          const isActive = active === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setActive(item.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-150 sm:px-4 sm:text-sm ${
                isActive
                  ? 'bg-[#1d5eae] text-[#F4F4F5]'
                  : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
              }`}
            >
              {item.label}
            </a>
          );
        })}
      </nav>

      {/* Mobile FAB aligned to the right of the navbar pill (< 768px) */}
      <button
        type="button"
        onClick={onOpenContact}
        aria-label={contactOpenLabel}
        className="pointer-events-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#3F3F46] bg-[#111114] text-[#F4F4F5] transition-colors hover:border-[#1d5eae] hover:bg-[#18181B] md:hidden"
      >
        <MessageSquare size={17} aria-hidden="true" />
      </button>
    </div>
  );
}
