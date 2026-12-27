'use client';

import Link from 'next/link';
import type { Release, ReleaseStatus } from '@/types/release';
import {
  FORMAT_META,
  STATUS_META,
  STATUS_ORDER,
  calculateReadiness,
  formatReleaseDate,
  getRelativeDaysLabel,
} from '@/lib/utils';
import { FormatBadge } from '@/components/ui/status-badge';
import { TiltCard } from '@/components/ui/tilt-card';
import { ArrowUpRight, Clock, Play, Pause, ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';

export function ReleaseGrid({
  releases,
  nowMs,
  playingReleaseId,
  onToggleAudio,
  onHoverAccent,
  onInspect,
  onStatusChange,
}: {
  releases: Release[];
  nowMs: number;
  playingReleaseId: string | null;
  onToggleAudio: (release: Release) => void;
  onHoverAccent: (color: string | null) => void;
  onInspect: (release: Release) => void;
  onStatusChange: (id: string, status: ReleaseStatus) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {releases.map((release, idx) => {
        const readiness = calculateReadiness(release.checklist);
        const statusMeta = STATUS_META[release.status];
        const isFilm = FORMAT_META[release.format].kind === 'film';
        const isPlaying = playingReleaseId === release.id;
        const relLabel = nowMs
          ? getRelativeDaysLabel(release.releaseDate, release.status, nowMs)
          : formatReleaseDate(release.releaseDate, { month: 'short', day: 'numeric' });

        return (
          <motion.div
            key={release.id}
            layout
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.32,
              delay: Math.min(idx * 0.045, 0.25),
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <TiltCard
              accentColor={release.accentColor}
              onMouseEnter={() => onHoverAccent(release.accentColor)}
              onMouseLeave={() => onHoverAccent(null)}
              className="h-full"
            >
              <article
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-panel shadow-sm transition duration-300 hover:border-line-strong hover:shadow-md dark:shadow-none dark:hover:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]"
                style={
                  isPlaying
                    ? {
                        boxShadow: `0 0 0 1px ${release.accentColor}77, 0 20px 50px -22px ${release.accentColor}44`,
                      }
                    : undefined
                }
              >
                {/* Square Cover Art Stage */}
                <div className="relative aspect-square w-full overflow-hidden bg-black">
                  {/* Music Release Signature: Peeking Spinning Vinyl Disc */}
                  {!isFilm ? (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute right-1 top-1/2 z-0 h-[82%] w-[82%] -translate-y-1/2 translate-x-[58%] rounded-full border border-white/25 bg-[repeating-radial-gradient(circle_at_center,#1b1b20_0px,#1b1b20_3px,#09090b_4px,#09090b_6px)] shadow-[0_0_40px_rgba(0,0,0,0.95)] transition-transform duration-500 ease-out md:group-hover:translate-x-[22%]"
                    >
                      <div className="vinyl-spin-on-hover flex h-full w-full items-center justify-center rounded-full">
                        <div
                          className="flex h-[34%] w-[34%] items-center justify-center rounded-full border-2 border-black/80 shadow-inner"
                          style={{ backgroundColor: release.accentColor }}
                        >
                          <span className="h-2.5 w-2.5 rounded-full bg-black" />
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {/* Cover Image */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => onInspect(release)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onInspect(release);
                      }
                    }}
                    className={`relative z-10 h-full w-full cursor-pointer overflow-hidden transition-transform duration-500 ease-out ${
                      !isFilm
                        ? 'md:group-hover:-translate-x-[30%] md:group-hover:shadow-[22px_0_45px_rgba(0,0,0,0.9)]'
                        : ''
                    }`}
                  >
                    <img
                      src={release.coverUrl}
                      alt={release.title}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />

                    {/* Film Release Signature: Anamorphic Viewfinder Reticle on Hover */}
                    {isFilm ? (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-3 opacity-0 transition duration-500 md:group-hover:opacity-100"
                      >
                        <span className="absolute left-0 top-0 h-4 w-4 border-l-2 border-t-2 border-white/75" />
                        <span className="absolute right-0 top-0 h-4 w-4 border-r-2 border-t-2 border-white/75" />
                        <span className="absolute bottom-8 left-0 h-4 w-4 border-b-2 border-l-2 border-white/75" />
                        <span className="absolute bottom-8 right-0 h-4 w-4 border-b-2 border-r-2 border-white/75" />
                        <div className="absolute left-1/2 top-1.5 flex -translate-x-1/2 items-center gap-1.5 rounded bg-black/70 px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] text-zinc-100 backdrop-blur-sm">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FF5436]" />
                          REC · 24FPS · {release.aspectRatio?.split(' ')[0] || '2.39:1'}
                        </div>
                      </div>
                    ) : null}
                  </div>

                  {/* Top Overlay Row (always dark scrim over photography for legibility) */}
                  <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2">
                    <span className="rounded-md border border-white/15 bg-black/65 px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.14em] text-zinc-100 backdrop-blur-md">
                      {release.catalogId}
                    </span>
                    <span className="rounded-md border border-white/15 bg-black/65 px-2 py-0.5 font-mono text-[10px] tabular-nums text-zinc-100 backdrop-blur-md">
                      {relLabel}
                    </span>
                  </div>

                  {/* Bottom Overlay Format + Inline Audio Preview Button */}
                  <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <FormatBadge format={release.format} onPhoto />
                      <span className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-black/65 px-2 py-0.5 font-mono text-[10px] text-zinc-100 backdrop-blur-md">
                        <Clock className="h-2.5 w-2.5 text-zinc-300" />
                        {release.runtime}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleAudio(release);
                      }}
                      aria-label={
                        isPlaying
                          ? `Pause ${release.title} preview`
                          : `Play ${release.title} preview`
                      }
                      className="flex h-8 items-center gap-1.5 rounded-full border border-white/20 bg-black/70 px-2.5 text-white shadow-lg backdrop-blur-md transition hover:scale-105"
                      style={
                        isPlaying
                          ? {
                              backgroundColor: release.accentColor,
                              color: '#08080A',
                              borderColor: 'transparent',
                            }
                          : undefined
                      }
                    >
                      {isPlaying ? (
                        <>
                          <div className="flex h-3 items-end gap-[2px]">
                            {[0, 1, 2].map((b) => (
                              <span
                                key={b}
                                className="h-full w-[2px] origin-bottom rounded-full bg-current"
                                style={{
                                  animation: `eq-bounce 0.7s ease-in-out ${b * 0.14}s infinite`,
                                }}
                              />
                            ))}
                          </div>
                          <Pause className="h-3 w-3 fill-current" />
                        </>
                      ) : (
                        <Play className="h-3 w-3 fill-current" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Card Content */}
                <div className="relative z-10 flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onInspect(release)}
                      className="text-left"
                    >
                      <h2 className="font-serif text-[26px] leading-tight tracking-tight text-ink">
                        {release.title}
                      </h2>
                    </button>
                    <Link
                      href={`/r/${release.slug}`}
                      title="Open Public Release Page"
                      className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-panel-subtle text-ink-muted transition hover:border-line-strong hover:text-ink"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                    {release.subtitle || release.logline}
                  </p>

                  {/* Mood chips */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {release.moodTags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-line bg-panel-subtle/70 px-1.5 py-0.5 text-[10px] text-ink-muted"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Footer: Quick Status + Readiness */}
                  <div className="mt-auto pt-4">
                    <div className="mb-2 flex items-center justify-between font-mono text-[10px]">
                      <span className="text-ink-faint">
                        {formatReleaseDate(release.releaseDate)}
                      </span>
                      <span className="tabular-nums text-ink-muted">{readiness}% ready</span>
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-line">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${readiness}%`,
                          backgroundColor: readiness === 100 ? '#10B981' : release.accentColor,
                        }}
                      />
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
                      <div className="relative inline-flex items-center">
                        <span
                          className={`pointer-events-none absolute left-2.5 h-1.5 w-1.5 rounded-full ${statusMeta.dot}`}
                        />
                        <select
                          value={release.status}
                          onChange={(e) =>
                            onStatusChange(release.id, e.target.value as ReleaseStatus)
                          }
                          aria-label={`Change status for ${release.title}`}
                          className={`h-7 cursor-pointer appearance-none rounded-full border pl-5 pr-6 font-mono text-[10px] uppercase tracking-[0.08em] outline-none transition hover:brightness-95 dark:hover:brightness-110 ${statusMeta.bg} ${statusMeta.border} ${statusMeta.text}`}
                        >
                          {STATUS_ORDER.map((st) => (
                            <option
                              key={st}
                              value={st}
                              className="bg-panel text-ink"
                            >
                              {STATUS_META[st].label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className={`pointer-events-none absolute right-2 h-3 w-3 opacity-70 ${statusMeta.text}`}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => onInspect(release)}
                        className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted transition hover:text-ink"
                      >
                        Open Slate →
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            </TiltCard>
          </motion.div>
        );
      })}
    </div>
  );
}
