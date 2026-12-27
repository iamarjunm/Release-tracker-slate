'use client';

import { useEffect, useRef } from 'react';
import type { AmbientPreviewPlayer } from '@/lib/web-audio-preview';
import { cn } from '@/lib/utils';

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
}

export function CinemaCanvas({
  accentColor = '#FF5436',
  player,
  playing = false,
  mode = 'stage',
  className,
}: {
  accentColor?: string;
  player?: AmbientPreviewPlayer | null;
  playing?: boolean;
  mode?: 'ribbon' | 'stage';
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const liveRef = useRef<{
    levels: number[];
    energy: number;
    playing: boolean;
    accentColor: string;
  }>({
    levels: [],
    energy: 0,
    playing,
    accentColor,
  });

  useEffect(() => {
    liveRef.current.playing = playing;
    liveRef.current.accentColor = accentColor;
    if (!playing) {
      liveRef.current.energy = 0;
    }
  }, [playing, accentColor]);

  // Direct zero-rerender subscription to audio engine FFT frames
  useEffect(() => {
    if (!player) return;
    return player.subscribe((state) => {
      liveRef.current.levels = state.levels;
      liveRef.current.energy = state.playing ? state.energy : 0;
    });
  }, [player]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particleCount = mode === 'stage' ? 36 : 16;
    const particles: Particle[] = Array.from({ length: particleCount }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: mode === 'stage' ? 1.5 + Math.random() * 4 : 1 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.0005,
      vy: -0.0002 - Math.random() * 0.0005,
      alpha: 0.16 + Math.random() * 0.5,
    }));

    let rafId = 0;
    let time = 0;
    let lastDrawMs = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(1.75, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = (nowMs: number) => {
      const minInterval = liveRef.current.playing ? 16 : mode === 'ribbon' ? 40 : 32;
      if (nowMs - lastDrawMs < minInterval) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }
      lastDrawMs = nowMs;

      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w <= 0 || h <= 0) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }

      const { levels: curLevels, energy: curEnergy, playing: isPlaying, accentColor: color } =
        liveRef.current;
      const drive = isPlaying ? 0.5 + curEnergy * 1.4 : 0.3;
      time += isPlaying ? 0.032 + curEnergy * 0.028 : 0.012;

      ctx.clearRect(0, 0, w, h);

      if (mode === 'stage') {
        const bg = ctx.createRadialGradient(
          w * 0.5 + Math.sin(time * 0.6) * w * 0.12,
          h * 0.45 + Math.cos(time * 0.5) * h * 0.08,
          w * 0.05,
          w * 0.5,
          h * 0.5,
          Math.max(w, h) * 0.72
        );
        bg.addColorStop(0, `${color}${isPlaying ? '58' : '30'}`);
        bg.addColorStop(0.45, `${color}14`);
        bg.addColorStop(1, '#08080A');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const ringCount = 4;
        for (let r = 0; r < ringCount; r += 1) {
          const baseRadius = Math.min(w, h) * (0.14 + r * 0.085);
          const radius =
            baseRadius *
            (1 + Math.sin(time * 1.2 + r * 0.9) * 0.05 * drive + (isPlaying ? curEnergy * 0.14 : 0));
          ctx.beginPath();
          ctx.arc(w / 2, h / 2, radius, 0, Math.PI * 2);
          ctx.strokeStyle = color;
          ctx.globalAlpha = (isPlaying ? 0.28 : 0.14) * (1 - r / (ringCount + 1));
          ctx.lineWidth = r === 0 ? 1.8 : 1;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      const ribbonCount = mode === 'stage' ? 4 : 3;
      for (let k = 0; k < ribbonCount; k += 1) {
        ctx.beginPath();
        const midY =
          mode === 'stage' ? h * (0.5 + (k - 1.5) * 0.045) : h * (0.62 + (k - 1) * 0.08);
        const amp = (mode === 'stage' ? h * 0.18 : h * 0.26) * (0.5 + k * 0.2) * drive;
        const segments = 48;

        for (let i = 0; i <= segments; i += 1) {
          const t = i / segments;
          const x = t * w;
          const env = Math.sin(t * Math.PI);
          const bin = curLevels.length
            ? curLevels[Math.min(curLevels.length - 1, Math.floor(t * curLevels.length))]
            : 0.2;
          const audioBump = isPlaying ? (bin - 0.18) * h * 0.18 : 0;
          const y =
            midY +
            Math.sin(t * Math.PI * (2.5 + k * 0.7) + time * (1.2 + k * 0.35)) * amp * env +
            Math.cos(t * Math.PI * 4 - time * 1.6 + k) * (amp * 0.28 + audioBump) * env;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.strokeStyle = k === 0 ? '#FFFFFF' : color;
        ctx.globalAlpha =
          k === 0 ? (isPlaying ? 0.58 : 0.24) : (isPlaying ? 0.44 : 0.25) - k * 0.05;
        ctx.lineWidth = k === 0 ? 1.5 : 1.25;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      for (const p of particles) {
        p.x += p.vx * (1 + drive);
        p.y += p.vy * (1 + drive * 1.2);
        if (p.y < -0.05) {
          p.y = 1.05;
          p.x = Math.random();
        }
        if (p.x < -0.05) p.x = 1.05;
        if (p.x > 1.05) p.x = -0.05;

        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r * (isPlaying ? 1 + curEnergy * 0.35 : 1), 0, Math.PI * 2);
        ctx.fillStyle = p.alpha > 0.45 ? color : '#FFFFFF';
        ctx.globalAlpha = p.alpha * (isPlaying ? 0.78 : 0.4);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn('block h-full w-full', className)}
    />
  );
}
