'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MetalFx } from 'metal-fx';
import { Liquid } from 'liquid-gooey';
import {
  Check,
  Copy,
  Github,
  Linkedin,
  Mail,
  MessageCircle,
  MessageSquare,
  X,
} from 'lucide-react';
import { contactInfo } from '@/data/contact';
import { MagneticButton } from './MagneticButton';
import type { Dictionary } from '@/data/i18n';

interface ContactFabProps {
  copy: Dictionary['contact'];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ContactFab({ copy, open, onOpenChange }: ContactFabProps) {
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onOpenChange]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactInfo.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const fabButton = (
    <button
      type="button"
      onClick={() => onOpenChange(!open)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      aria-label={open ? copy.closeLabel : copy.openLabel}
      aria-expanded={open}
      className="flex h-12 w-12 items-center justify-center rounded-full border border-[#3F3F46] bg-[#111114] text-[#F4F4F5] transition-colors hover:border-[#1d5eae] hover:bg-[#18181B]"
    >
      {open ? (
        <X size={20} aria-hidden="true" />
      ) : (
        <MessageSquare size={20} aria-hidden="true" />
      )}
    </button>
  );

  const wrapLiquidItem = (node: React.ReactNode, key: string) =>
    mounted && !prefersReducedMotion ? (
      <Liquid.Item key={key} observe radius={8}>
        {node}
      </Liquid.Item>
    ) : (
      <div key={key}>{node}</div>
    );

  const channelsList = (
    <div className="mt-4 flex flex-col gap-2">
      {wrapLiquidItem(
        <div className="flex items-center justify-between gap-2 rounded-[8px] border border-[#27272A] bg-[#09090B] px-3 py-2.5">
          <a
            href={`mailto:${contactInfo.email}`}
            className="flex min-w-0 items-center gap-2.5 text-sm text-[#F4F4F5] hover:text-[#256ec7]"
          >
            <Mail size={16} className="shrink-0 text-[#1d5eae]" aria-hidden="true" />
            <span className="truncate">{contactInfo.email}</span>
          </a>
          <button
            type="button"
            onClick={handleCopyEmail}
            aria-label={copy.copyEmail}
            className="flex shrink-0 items-center gap-1.5 rounded-[8px] border border-[#27272A] bg-[#111114] px-2.5 py-1 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-[#1d5eae] hover:text-[#F4F4F5]"
          >
            {copied ? (
              <>
                <Check size={13} className="text-[#1d5eae]" aria-hidden="true" />
                <span>{copy.copiedEmail}</span>
              </>
            ) : (
              <>
                <Copy size={13} aria-hidden="true" />
                <span>{copy.copyEmail}</span>
              </>
            )}
          </button>
        </div>,
        'email'
      )}

      {wrapLiquidItem(
        <a
          href={contactInfo.whatsappUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-[8px] border border-[#27272A] bg-[#09090B] px-3 py-2.5 text-sm text-[#F4F4F5] transition-colors hover:border-[#1d5eae] hover:bg-[#18181B]"
        >
          <span className="flex items-center gap-2.5">
            <MessageCircle size={16} className="text-[#1d5eae]" aria-hidden="true" />
            <span>{copy.channels.whatsapp}</span>
          </span>
          <span className="text-xs text-[#A1A1AA]">↗</span>
        </a>,
        'whatsapp'
      )}

      {wrapLiquidItem(
        <a
          href={contactInfo.linkedinUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-[8px] border border-[#27272A] bg-[#09090B] px-3 py-2.5 text-sm text-[#F4F4F5] transition-colors hover:border-[#1d5eae] hover:bg-[#18181B]"
        >
          <span className="flex items-center gap-2.5">
            <Linkedin size={16} className="text-[#1d5eae]" aria-hidden="true" />
            <span>{copy.channels.linkedin}</span>
          </span>
          <span className="text-xs text-[#A1A1AA]">↗</span>
        </a>,
        'linkedin'
      )}

      {wrapLiquidItem(
        <a
          href={contactInfo.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-[8px] border border-[#27272A] bg-[#09090B] px-3 py-2.5 text-sm text-[#F4F4F5] transition-colors hover:border-[#1d5eae] hover:bg-[#18181B]"
        >
          <span className="flex items-center gap-2.5">
            <Github size={16} className="text-[#1d5eae]" aria-hidden="true" />
            <span>{copy.channels.github}</span>
          </span>
          <span className="text-xs text-[#A1A1AA]">↗</span>
        </a>,
        'github'
      )}
    </div>
  );

  return (
    <>
      {/* Desktop fixed FAB (>= 768px) */}
      <div className="fixed right-7 bottom-7 z-40 hidden md:block">
        <MagneticButton strength={7}>
          {mounted ? (
            <MetalFx
              variant="circle"
              preset="silver"
              theme="dark"
              strength={hovered ? 0.85 : 0.65}
              paused={Boolean(prefersReducedMotion)}
            >
              {fabButton}
            </MetalFx>
          ) : (
            fabButton
          )}
        </MagneticButton>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            key="contact-backdrop"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#09090B]/75 p-4 md:items-end md:justify-end md:p-7"
            onClick={() => onOpenChange(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-dialog-title"
          >
            <motion.div
              key="contact-panel"
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, scale: 0.92, y: 16 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                prefersReducedMotion
                  ? undefined
                  : { opacity: 0, scale: 0.95, y: 10 }
              }
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="w-full max-w-sm rounded-[12px] border border-[#27272A] bg-[#111114] p-5 text-[#F4F4F5] md:mb-16"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2
                    id="contact-dialog-title"
                    className="text-lg font-semibold tracking-[-0.02em] text-[#F4F4F5]"
                  >
                    {copy.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                    {copy.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label={copy.closeLabel}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[#27272A] bg-[#09090B] text-[#A1A1AA] transition-colors hover:border-[#3F3F46] hover:text-[#F4F4F5]"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>

              {mounted && !prefersReducedMotion ? (
                <Liquid fill="#09090B" blur={6} contrast={18}>
                  {channelsList}
                </Liquid>
              ) : (
                channelsList
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
