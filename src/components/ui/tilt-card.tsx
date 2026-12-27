'use client';

import { useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { cn } from '@/lib/utils';

export function TiltCard({
  children,
  accentColor = '#FF5436',
  maxTilt = 5.5,
  className,
  onMouseEnter,
  onMouseLeave,
}: {
  children: React.ReactNode;
  accentColor?: string;
  maxTilt?: number;
  className?: string;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const glareOpacity = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 24, mass: 0.5 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 24, mass: 0.5 });
  const smoothGlare = useSpring(glareOpacity, { stiffness: 220, damping: 26 });

  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);
  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);

  const glareX = useTransform(smoothX, [0, 1], ['0%', '100%']);
  const glareY = useTransform(smoothY, [0, 1], ['0%', '100%']);

  const glareBg = useMotionTemplate`radial-gradient(340px circle at ${glareX} ${glareY}, ${accentColor}22, rgba(255,255,255,0.06) 28%, transparent 65%)`;

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
    mouseX.set(Math.max(0, Math.min(1, nx)));
    mouseY.set(Math.max(0, Math.min(1, ny)));
    glareOpacity.set(1);
  }

  function handlePointerLeave() {
    mouseX.set(0.5);
    mouseY.set(0.5);
    glareOpacity.set(0);
    onMouseLeave?.();
  }

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') glareOpacity.set(1);
        onMouseEnter?.();
      }}
      onPointerLeave={handlePointerLeave}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 1000,
        transformStyle: 'preserve-3d',
      }}
      className={cn('relative will-change-transform', className)}
    >
      {children}
      <motion.div
        aria-hidden="true"
        style={{ background: glareBg, opacity: smoothGlare }}
        className="pointer-events-none absolute inset-0 z-20 rounded-2xl mix-blend-normal dark:mix-blend-screen"
      />
    </motion.div>
  );
}
