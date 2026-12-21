'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { ExperienceItem } from '@/data/experience';

interface ExperienceSectionProps {
  title: string;
  items: ExperienceItem[];
}

export function ExperienceSection({ title, items }: ExperienceSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="experiencia"
      className="w-full border-y border-[#27272A] bg-[#0D0D10] py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <h2 className="text-2xl font-bold tracking-[-0.03em] text-[#F4F4F5] sm:text-3xl">
          {title}
        </h2>

        <div className="relative mt-10 pl-7 sm:pl-9">
          {/* Vertical timeline line */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[7px] w-[2px] bg-[#3F3F46]"
          />

          <div className="flex flex-col gap-10">
            {items.map((item, idx) => (
              <motion.article
                key={item.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.35,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative rounded-[12px] border border-[#27272A] bg-[#111114] p-5 sm:p-6"
              >
                {/* Timeline circular marker */}
                <span
                  aria-hidden="true"
                  className={`absolute top-6 -left-[29px] h-3.5 w-3.5 rounded-full border-2 sm:-left-[37px] ${
                    item.current
                      ? 'border-[#1d5eae] bg-[#1d5eae]'
                      : 'border-[#3F3F46] bg-[#0D0D10]'
                  }`}
                />

                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#F4F4F5]">
                    {item.role}
                  </h3>
                  <span className="tabular-nums text-xs font-medium text-[#71717A] sm:text-sm">
                    {item.period}
                  </span>
                </div>

                <p className="mt-1 text-sm font-medium text-[#1d5eae]">
                  {item.company}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                  {item.summary}
                </p>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
