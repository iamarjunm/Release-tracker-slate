'use client';

import { useEffect, useRef } from 'react';

export function AmbientStage({ accentColor = '#FF5436' }: { accentColor?: string }) {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      el.style.setProperty('--mx', `${e.clientX}px`);
      el.style.setProperty('--my', `${e.clientY}px`);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, []);

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={
        {
          '--mx': '50vw',
          '--my': '20vh',
        } as React.CSSProperties
      }
    >
      {/* Subtle architectural dot matrix */}
      <div className="studio-grid-bg absolute inset-0 opacity-60 dark:opacity-45" />

      {/* Reactive top-center studio key light — softer on archival paper light mode */}
      <div
        className="absolute inset-0 opacity-40 transition-opacity duration-700 dark:opacity-100"
        style={{
          background: `radial-gradient(60% 42% at 50% -6%, ${accentColor}24 0%, transparent 72%)`,
        }}
      />

      {/* Secondary ambient fill light bottom-right */}
      <div
        className="absolute inset-0 opacity-30 transition-opacity duration-1000 dark:opacity-100"
        style={{
          background: `radial-gradient(45% 40% at 96% 100%, ${accentColor}16 0%, transparent 70%)`,
        }}
      />

      {/* Cursor-following cinematic spotlight (desktop dark mode) */}
      <div
        className="hidden h-full w-full dark:md:block"
        style={{
          background:
            'radial-gradient(500px circle at var(--mx) var(--my), rgba(255, 255, 255, 0.042), transparent 60%)',
        }}
      />
    </div>
  );
}
