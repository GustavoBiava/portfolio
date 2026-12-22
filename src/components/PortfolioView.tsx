'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { dictionaries } from '@/data/i18n';
import type { Locale } from '@/data/i18n';
import { experiencesByLocale } from '@/data/experience';
import { projectsByLocale } from '@/data/projects';
import { Navbar } from './Navbar';
import { HeroSection } from './HeroSection';
import { ExperienceSection } from './ExperienceSection';
import { StacksCarousel } from './StacksCarousel';
import { ProjectsCarousel } from './ProjectsCarousel';
import { Footer } from './Footer';
import { SmoothScrollProvider } from './SmoothScrollProvider';

const ContactFab = dynamic(
  () => import('./ContactFab').then((m) => m.ContactFab),
  { ssr: false }
);

interface PortfolioViewProps {
  locale: Locale;
}

export function PortfolioView({ locale }: PortfolioViewProps) {
  const [contactOpen, setContactOpen] = useState(false);
  const dict = dictionaries[locale];
  const experiences = experiencesByLocale[locale];
  const projects = projectsByLocale[locale];

  useEffect(() => {
    document.documentElement.lang = locale === 'pt' ? 'pt-BR' : 'en';
  }, [locale]);

  return (
    <SmoothScrollProvider>
      <div lang={locale === 'pt' ? 'pt-BR' : 'en'} className="min-h-screen bg-[#09090B] text-[#F4F4F5]">
        <Navbar
          copy={dict.nav}
          contactOpenLabel={dict.contact.openLabel}
          onOpenContact={() => setContactOpen(true)}
        />

        <main>
          <HeroSection copy={dict.hero} />
          <ExperienceSection title={dict.experience.title} items={experiences} />
          <StacksCarousel copy={dict.stacks} />
          <ProjectsCarousel copy={dict.projects} items={projects} />
        </main>

        <Footer copy={dict.footer} />

        <ContactFab
          copy={dict.contact}
          open={contactOpen}
          onOpenChange={setContactOpen}
        />
      </div>
    </SmoothScrollProvider>
  );
}
