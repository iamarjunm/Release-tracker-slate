'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export function RollingNumber({
  value,
  suffix = '',
  className,
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const start = display;
    const end = value;
    if (start === end) return;
    const duration = 420;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(start + (end - start) * eased));
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <span className={className}>
      {display}
      {suffix}
    </span>
  );
}

export function CountdownFlipUnit({
  value,
  label,
  compact = false,
}: {
  value: string;
  label: string;
  compact?: boolean;
}) {
  return (
    <div className="flex flex-col items-center">
      <div
        className={`relative overflow-hidden rounded-lg border border-line bg-panel-subtle font-mono font-semibold tabular-nums text-ink ${
          compact
            ? 'flex h-8 w-8 items-center justify-center text-xs sm:h-9 sm:w-10 sm:text-sm'
            : 'flex h-11 w-11 items-center justify-center text-lg sm:h-12 sm:w-12 sm:text-xl'
        }`}
      >
        <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-line" />
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ y: -12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 12, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="inline-block"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-1 font-mono text-[8px] uppercase tracking-[0.14em] text-ink-faint">
        {label}
      </span>
    </div>
  );
}
