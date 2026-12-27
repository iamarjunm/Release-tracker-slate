'use client';

import Link from 'next/link';
import type { Release, ReleaseStatus } from '@/types/release';
import {
  STATUS_META,
  STATUS_ORDER,
  calculateReadiness,
  formatReleaseDate,
  getRelativeDaysLabel,
} from '@/lib/utils';
import { FormatBadge } from '@/components/ui/status-badge';
import { ArrowUpRight, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';

export function ReleaseTable({
  releases,
  nowMs,
  onHoverAccent,
  onInspect,
  onStatusChange,
}: {
  releases: Release[];
  nowMs: number;
  onHoverAccent: (color: string | null) => void;
  onInspect: (release: Release) => void;
  onStatusChange: (id: string, status: ReleaseStatus) => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-panel shadow-sm dark:shadow-none">
      {/* Desktop Linear-style table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-line font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
              <th className="py-3 pl-5 pr-3 font-medium">Release</th>
              <th className="px-3 py-3 font-medium">Format</th>
              <th className="px-3 py-3 font-medium">Status</th>
              <th className="px-3 py-3 font-medium">Drop Date</th>
              <th className="px-3 py-3 font-medium">Readiness</th>
              <th className="px-3 py-3 font-medium">Runtime</th>
              <th className="py-3 pl-3 pr-5 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {releases.map((release, idx) => {
              const readiness = calculateReadiness(release.checklist);
              const meta = STATUS_META[release.status];
              const relLabel = nowMs
                ? getRelativeDaysLabel(release.releaseDate, release.status, nowMs)
                : '';

              return (
                <motion.tr
                  key={release.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: Math.min(idx * 0.035, 0.22) }}
                  onMouseEnter={() => onHoverAccent(release.accentColor)}
                  onMouseLeave={() => onHoverAccent(null)}
                  className="group relative transition hover:bg-panel-subtle/65"
                >
                  <td className="relative py-3 pl-5 pr-3">
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 top-0 w-[3px] origin-center scale-y-0 transition-transform duration-200 group-hover:scale-y-100"
                      style={{ backgroundColor: release.accentColor }}
                    />
                    <button
                      type="button"
                      onClick={() => onInspect(release)}
                      className="flex items-center gap-3 text-left"
                    >
                      <img
                        src={release.coverUrl}
                        alt={release.title}
                        className="h-11 w-11 shrink-0 rounded-lg border border-line object-cover transition group-hover:scale-105"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] text-ink-faint">
                            {release.catalogId}
                          </span>
                          <span className="font-serif text-xl leading-none text-ink">
                            {release.title}
                          </span>
                        </div>
                        <p className="mt-1 max-w-xs truncate text-[11px] text-ink-muted">
                          {release.credits[0]
                            ? `${release.credits[0].name} · ${release.moodTags[0] || ''}`
                            : release.moodTags.slice(0, 2).join(' · ')}
                        </p>
                      </div>
                    </button>
                  </td>

                  <td className="px-3 py-3">
                    <FormatBadge format={release.format} />
                  </td>

                  <td className="px-3 py-3">
                    <div className="relative inline-flex items-center">
                      <span
                        className={`pointer-events-none absolute left-2.5 h-1.5 w-1.5 rounded-full ${meta.dot}`}
                      />
                      <select
                        value={release.status}
                        onChange={(e) =>
                          onStatusChange(release.id, e.target.value as ReleaseStatus)
                        }
                        aria-label={`Change status for ${release.title}`}
                        className={`h-7 cursor-pointer appearance-none rounded-full border pl-5 pr-6 font-mono text-[10px] uppercase tracking-[0.08em] outline-none ${meta.bg} ${meta.border} ${meta.text}`}
                      >
                        {STATUS_ORDER.map((st) => (
                          <option key={st} value={st} className="bg-panel text-ink">
                            {STATUS_META[st].label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className={`pointer-events-none absolute right-2 h-3 w-3 opacity-70 ${meta.text}`}
                      />
                    </div>
                  </td>

                  <td className="px-3 py-3 font-mono text-xs text-ink whitespace-nowrap">
                    <div>{formatReleaseDate(release.releaseDate)}</div>
                    {relLabel ? (
                      <div className="mt-0.5 text-[10px] text-ink-faint">{relLabel}</div>
                    ) : null}
                  </td>

                  <td className="px-3 py-3">
                    <div className="flex w-28 items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${readiness}%`,
                            backgroundColor:
                              readiness === 100 ? '#10B981' : release.accentColor,
                          }}
                        />
                      </div>
                      <span className="w-8 font-mono text-[11px] tabular-nums text-ink-muted">
                        {readiness}%
                      </span>
                    </div>
                  </td>

                  <td className="px-3 py-3 font-mono text-xs tabular-nums text-ink-muted">
                    {release.runtime}
                  </td>

                  <td className="py-3 pl-3 pr-5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onInspect(release)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-panel-subtle px-2.5 text-[11px] font-medium text-ink transition hover:border-line-strong hover:bg-panel-hover"
                      >
                        <SlidersHorizontal className="h-3 w-3" />
                        Inspect
                      </button>
                      <Link
                        href={`/r/${release.slug}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-panel-subtle text-ink-muted transition hover:border-line-strong hover:text-ink"
                        title="Open Public Release Page"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Compact Rows */}
      <div className="divide-y divide-line md:hidden">
        {releases.map((release) => {
          const readiness = calculateReadiness(release.checklist);
          const meta = STATUS_META[release.status];
          return (
            <div key={release.id} className="flex items-center gap-3 p-3.5">
              <button
                type="button"
                onClick={() => onInspect(release)}
                className="shrink-0"
              >
                <img
                  src={release.coverUrl}
                  alt={release.title}
                  className="h-14 w-14 rounded-xl border border-line object-cover"
                />
              </button>
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onInspect(release)}
                  className="block w-full text-left"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-ink-faint">
                      {release.catalogId}
                    </span>
                    <span className="font-mono text-[10px] text-ink-muted">
                      {formatReleaseDate(release.releaseDate, { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <p className="truncate font-serif text-xl leading-tight text-ink">
                    {release.title}
                  </p>
                </button>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="relative inline-flex items-center">
                    <span
                      className={`pointer-events-none absolute left-2 h-1.5 w-1.5 rounded-full ${meta.dot}`}
                    />
                    <select
                      value={release.status}
                      onChange={(e) =>
                        onStatusChange(release.id, e.target.value as ReleaseStatus)
                      }
                      className={`h-6 appearance-none rounded-full border pl-4 pr-3 font-mono text-[9px] uppercase tracking-[0.08em] outline-none ${meta.bg} ${meta.border} ${meta.text}`}
                    >
                      {STATUS_ORDER.map((st) => (
                        <option key={st} value={st} className="bg-panel text-ink">
                          {STATUS_META[st].shortLabel}
                        </option>
                      ))}
                    </select>
                  </div>
                  <span className="font-mono text-[10px] tabular-nums text-ink-muted">
                    {readiness}%
                  </span>
                </div>
              </div>
              <Link
                href={`/r/${release.slug}`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-panel-subtle text-ink-muted"
                aria-label={`Public release page for ${release.title}`}
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
