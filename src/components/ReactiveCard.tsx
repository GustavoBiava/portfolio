'use client';

import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { usePointerFxEnabled } from '@/hooks/usePointerFxEnabled';

interface ReactiveCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  borderRadius?: number;
}

/**
 * Interactive card wrapper with subtle spring 3D tilt, radial `#1d5eae`
 * border spotlight, and soft inner sheen tracking the cursor.
 */
export function ReactiveCard({
  children,
  className = '',
  maxTilt = 4.5,
  borderRadius = 12,
}: ReactiveCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const fxEnabled = usePointerFxEnabled();
  const [hovered, setHovered] = useState(false);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24, mass: 0.6 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!fxEnabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    ref.current.style.setProperty('--cx', `${(px * 100).toFixed(1)}%`);
    ref.current.style.setProperty('--cy', `${(py * 100).toFixed(1)}%`);

    rawRotateX.set((0.5 - py) * 2 * maxTilt);
    rawRotateY.set((px - 0.5) * 2 * maxTilt);
  };

  const handlePointerEnter = () => {
    if (fxEnabled) setHovered(true);
  };

  const handlePointerLeave = () => {
    setHovered(false);
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  if (!fxEnabled) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 900,
        borderRadius,
      }}
      className={`relative will-change-transform ${className}`}
    >
      {children}

      {/* Radial #1d5eae border spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
        style={{
          borderRadius,
          opacity: hovered ? 1 : 0,
          padding: '1px',
          background:
            'radial-gradient(280px circle at var(--cx, 50%) var(--cy, 50%), rgba(29, 94, 174, 0.72), transparent 65%)',
          WebkitMask:
            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />

      {/* Soft inner sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
        style={{
          borderRadius,
          opacity: hovered ? 1 : 0,
          background:
            'radial-gradient(320px circle at var(--cx, 50%) var(--cy, 50%), rgba(29, 94, 174, 0.09), transparent 62%)',
        }}
      />
    </motion.div>
  );
}
