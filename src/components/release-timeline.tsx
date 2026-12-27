'use client';

import Link from 'next/link';
import type { Release } from '@/types/release';
import {
  calculateReadiness,
  formatMonthYear,
  formatReleaseDate,
  getRelativeDaysLabel,
  getTodayMidnightMs,
  parseLocalDate,
} from '@/lib/utils';
import { FormatBadge, StatusBadge } from '@/components/ui/status-badge';
import { ReadinessRing } from '@/components/ui/readiness-ring';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';

export function ReleaseTimeline({
  releases,
  nowMs,
  onHoverAccent,
  onInspect,
}: {
  releases: Release[];
  nowMs: number;
  onHoverAccent: (color: string | null) => void;
  onInspect: (release: Release) => void;
}) {
  const sorted = [...releases].sort(
    (a, b) => parseLocalDate(a.releaseDate).getTime() - parseLocalDate(b.releaseDate).getTime()
  );

  const todayMs = nowMs ? getTodayMidnightMs(nowMs) : 0;

  let todayInsertIndex = -1;
  if (todayMs > 0 && sorted.length > 0) {
    todayInsertIndex = sorted.findIndex((r) => parseLocalDate(r.releaseDate).getTime() >= todayMs);
    if (todayInsertIndex === -1) todayInsertIndex = sorted.length;
  }

  type TimelineEntry =
    | { kind: 'today' }
    | { kind: 'month'; label: string }
    | { kind: 'release'; release: Release };

  const entries: TimelineEntry[] = [];
  let lastMonth = '';
  let insertedToday = false;

  sorted.forEach((release, idx) => {
    if (!insertedToday && idx === todayInsertIndex) {
      entries.push({ kind: 'today' });
      insertedToday = true;
      lastMonth = '';
    }
    const monthLabel = formatMonthYear(release.releaseDate);
    if (monthLabel !== lastMonth) {
      entries.push({ kind: 'month', label: monthLabel });
      lastMonth = monthLabel;
    }
    entries.push({ kind: 'release', release });
  });

  if (!insertedToday && todayInsertIndex === sorted.length && sorted.length > 0) {
    entries.push({ kind: 'today' });
  }

  let releaseStagger = 0;

  return (
    <div className="relative rounded-2xl border border-line bg-panel p-4 shadow-sm dark:shadow-none sm:p-6">
      <div className="relative flex flex-col gap-4 pl-6 sm:pl-8">
        <div
          className="pointer-events-none absolute bottom-2 left-[9px] top-2 w-px bg-line-strong sm:left-[13px]"
          aria-hidden="true"
        />

        {entries.map((entry, idx) => {
          if (entry.kind === 'today') {
            return (
              <div key="today-divider" className="relative flex items-center gap-3 py-2">
                <span className="absolute -left-6 flex h-5 w-5 items-center justify-center sm:-left-8">
                  <span className="absolute h-4 w-4 animate-ping rounded-full bg-accent/40" />
                  <span className="relative h-2.5 w-2.5 rounded-full bg-accent" />
                </span>
                <div className="h-px flex-1 bg-gradient-to-r from-accent via-accent/45 to-transparent" />
                <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
                  Today ·{' '}
                  {nowMs
                    ? new Date(nowMs).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : ''}
                </span>
                <div className="h-px flex-1 bg-gradient-to-l from-transparent via-accent/30 to-accent/45" />
              </div>
            );
          }

          if (entry.kind === 'month') {
            return (
              <div
                key={`month-${entry.label}-${idx}`}
                className="relative pt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint"
              >
                {entry.label}
              </div>
            );
          }

          const r = entry.release;
          const readiness = calculateReadiness(r.checklist);
          const relLabel = nowMs
            ? getRelativeDaysLabel(r.releaseDate, r.status, nowMs)
            : '';
          const delay = Math.min(releaseStagger * 0.045, 0.25);
          releaseStagger += 1;

          return (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.28, delay, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={() => onHoverAccent(r.accentColor)}
              onMouseLeave={() => onHoverAccent(null)}
              className="relative"
            >
              <span
                className="absolute -left-[22px] top-6 h-2.5 w-2.5 rounded-full border-2 border-panel sm:-left-[26px]"
                style={{ backgroundColor: r.accentColor }}
              />
              <div className="group flex flex-col gap-3 rounded-xl border border-line bg-panel-subtle/45 p-3.5 transition hover:border-line-strong hover:bg-panel-subtle sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => onInspect(r)}
                  className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
                >
                  <img
                    src={r.coverUrl}
                    alt={r.title}
                    className="h-14 w-14 shrink-0 rounded-lg border border-line object-cover transition group-hover:scale-105 sm:h-16 sm:w-16"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] text-ink-faint">
                        {r.catalogId}
                      </span>
                      <StatusBadge status={r.status} compact />
                      <FormatBadge format={r.format} />
                    </div>
                    <h3 className="mt-1 truncate font-serif text-2xl leading-tight text-ink">
                      {r.title}
                    </h3>
                    <p className="font-mono text-[11px] text-ink-muted">
                      {formatReleaseDate(r.releaseDate)}
                      {relLabel ? ` · ${relLabel}` : ''} · {r.runtime}
                    </p>
                  </div>
                </button>

                <div className="flex items-center justify-between gap-3 border-t border-line pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
                  <ReadinessRing
                    percent={readiness}
                    accentColor={r.accentColor}
                    size={40}
                  />
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onInspect(r)}
                      className="h-8 rounded-lg border border-line bg-panel px-3 text-[11px] font-medium text-ink transition hover:border-line-strong hover:bg-panel-hover"
                    >
                      Inspect
                    </button>
                    <Link
                      href={`/r/${r.slug}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-panel text-ink-muted transition hover:border-line-strong hover:text-ink"
                      title="Public Release Page"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
