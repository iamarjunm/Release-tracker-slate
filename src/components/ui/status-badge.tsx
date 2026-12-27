'use client';

import type { ReleaseFormat, ReleaseStatus } from '@/types/release';
import { FORMAT_META, STATUS_META, cn } from '@/lib/utils';
import { Disc3, Film, Music, Clapperboard, Layers } from 'lucide-react';

export function StatusBadge({
  status,
  compact = false,
  className,
}: {
  status: ReleaseStatus;
  compact?: boolean;
  className?: string;
}) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.1em] whitespace-nowrap',
        meta.bg,
        meta.border,
        meta.text,
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', meta.dot)} />
      {compact ? meta.shortLabel : meta.label}
    </span>
  );
}

export function FormatBadge({
  format,
  onPhoto = false,
  className,
}: {
  format: ReleaseFormat;
  onPhoto?: boolean;
  className?: string;
}) {
  const meta = FORMAT_META[format];
  const Icon =
    format === 'short-film'
      ? Film
      : format === 'music-video'
      ? Clapperboard
      : format === 'ep'
      ? Layers
      : format === 'album'
      ? Disc3
      : Music;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] whitespace-nowrap',
        onPhoto
          ? 'border-white/15 bg-black/65 text-zinc-100 backdrop-blur-md'
          : 'border-line bg-panel-subtle text-ink-muted',
        className
      )}
    >
      <Icon className={cn('h-3 w-3', onPhoto ? 'text-zinc-300' : 'text-ink-faint')} />
      {meta.label}
    </span>
  );
}
