import { contactInfo } from '@/data/contact';
import type { Dictionary } from '@/data/i18n';

interface FooterProps {
  copy: Dictionary['footer'];
}

export function Footer({ copy }: FooterProps) {
  return (
    <footer className="w-full border-t border-[#27272A] bg-[#09090B] py-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-5 text-xs text-[#71717A] sm:flex-row sm:px-8">
        <span className="tabular-nums">{copy.rights}</span>
        <div className="flex items-center gap-6">
          <a
            href={contactInfo.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="text-[#A1A1AA] transition-colors hover:text-[#F4F4F5]"
          >
            GitHub
          </a>
          <a
            href={contactInfo.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="text-[#A1A1AA] transition-colors hover:text-[#F4F4F5]"
          >
            LinkedIn
          </a>
          <a
            href={`mailto:${contactInfo.email}`}
            className="text-[#A1A1AA] transition-colors hover:text-[#F4F4F5]"
          >
            Email
          </a>
        </div>
      </div>
    </footer>
  );
}
