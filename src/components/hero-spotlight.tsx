'use client';

import Link from 'next/link';
import type { Release } from '@/types/release';
import { useCountdown } from '@/hooks/use-countdown';
import { calculateReadiness, formatReleaseDate } from '@/lib/utils';
import { FormatBadge, StatusBadge } from '@/components/ui/status-badge';
import { ReadinessRing } from '@/components/ui/readiness-ring';
import { CountdownFlipUnit, RollingNumber } from '@/components/ui/rolling-number';
import { CinemaCanvas } from '@/components/cinema-canvas';
import type { AmbientPreviewPlayer } from '@/lib/web-audio-preview';
import {
  ArrowUpRight,
  SlidersHorizontal,
  Radio,
  Play,
  Pause,
} from 'lucide-react';
import { motion } from 'framer-motion';

export function HeroSpotlight({
  nextRelease,
  upcomingCount,
  upcomingFilmCount,
  upcomingMusicCount,
  releasedCount,
  latestReleasedTitle,
  avgReadiness,
  totalChecklistDone,
  totalChecklistItems,
  playingReleaseId,
  audioPlayer,
  onToggleAudio,
  onInspect,
}: {
  nextRelease: Release | null;
  upcomingCount: number;
  upcomingFilmCount: number;
  upcomingMusicCount: number;
  releasedCount: number;
  latestReleasedTitle: string | null;
  avgReadiness: number;
  totalChecklistDone: number;
  totalChecklistItems: number;
  playingReleaseId: string | null;
  audioPlayer: AmbientPreviewPlayer | null;
  onToggleAudio: (release: Release) => void;
  onInspect: (release: Release) => void;
}) {
  const countdown = useCountdown(nextRelease?.releaseDate);
  const isPlayingHero = Boolean(nextRelease && playingReleaseId === nextRelease.id);
  const filledSegments = Math.round(avgReadiness / 10);

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Main Spotlight Card with subtle rotating accent frame */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="conic-beam-frame shadow-sm dark:shadow-[0_24px_80px_-24px_rgba(0,0,0,0.85)] lg:col-span-8"
        style={
          {
            '--beam-accent': nextRelease?.accentColor || '#FF5436',
          } as React.CSSProperties
        }
      >
        <div className="relative h-full overflow-hidden rounded-[1rem] bg-panel p-4 sm:p-6">
          {nextRelease ? (
            <>
              <div
                className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-[0.12] blur-3xl transition-colors duration-700 dark:opacity-25"
                style={{ backgroundColor: nextRelease.accentColor }}
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.04] blur-2xl scale-110 dark:opacity-[0.08]"
                style={{ backgroundImage: `url(${nextRelease.coverUrl})` }}
                aria-hidden="true"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 opacity-40 dark:opacity-55">
                <CinemaCanvas
                  accentColor={nextRelease.accentColor}
                  player={isPlayingHero ? audioPlayer : null}
                  playing={isPlayingHero}
                  mode="ribbon"
                />
              </div>
            </>
          ) : null}

          <div className="relative z-10 flex h-full flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            {nextRelease ? (
              <>
                <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
                  {/* Cover Artwork with inline quick audio preview */}
                  <div className="group relative h-28 w-28 shrink-0 overflow-hidden rounded-xl border border-line bg-black shadow-lg sm:h-36 sm:w-36">
                    <button
                      type="button"
                      onClick={() => onInspect(nextRelease)}
                      className="block h-full w-full"
                      aria-label={`Inspect ${nextRelease.title}`}
                    >
                      <img
                        src={nextRelease.coverUrl}
                        alt={nextRelease.title}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleAudio(nextRelease)}
                      aria-label={isPlayingHero ? 'Pause preview' : 'Play preview'}
                      className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/75 text-white shadow-md backdrop-blur-md transition hover:scale-105"
                      style={
                        isPlayingHero
                          ? { backgroundColor: nextRelease.accentColor, color: '#08080A', borderColor: 'transparent' }
                          : undefined
                      }
                    >
                      {isPlayingHero ? (
                        <Pause className="h-3.5 w-3.5 fill-current" />
                      ) : (
                        <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                      )}
                    </button>
                  </div>

                  {/* Metadata */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                        <Radio className="h-3 w-3 animate-pulse" />
                        Next Drop
                      </span>
                      <span className="font-mono text-[10px] text-ink-faint">
                        {nextRelease.catalogId}
                      </span>
                      <StatusBadge status={nextRelease.status} />
                    </div>

                    <h1 className="mt-2 font-serif text-4xl leading-[1.02] tracking-tight text-ink sm:text-5xl">
                      {nextRelease.title}
                    </h1>
                    <p className="mt-2 line-clamp-2 max-w-md text-xs leading-relaxed text-ink-muted sm:text-sm">
                      {nextRelease.subtitle || nextRelease.logline}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <FormatBadge format={nextRelease.format} />
                      <span className="font-mono text-[11px] text-ink-muted">
                        {formatReleaseDate(nextRelease.releaseDate)}
                      </span>
                      <span className="font-mono text-[11px] text-ink-faint">·</span>
                      <span className="font-mono text-[11px] text-ink-faint">
                        {nextRelease.runtime}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Rail: Flip Countdown + Readiness + CTAs */}
                <div className="flex shrink-0 flex-col gap-3.5 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between xl:flex-col xl:items-end xl:justify-start xl:border-l xl:border-t-0 xl:pl-6 xl:pt-0">
                  <div className="flex flex-wrap items-center justify-between gap-3 sm:flex-nowrap sm:gap-5 xl:flex-col xl:items-end xl:gap-3">
                    <div>
                      <p className="mb-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-ink-faint xl:text-right">
                        {countdown.isPast ? 'Launch Window' : 'Countdown to Drop'}
                      </p>
                      {countdown.ready && !countdown.isPast ? (
                        <div className="flex items-start gap-1 sm:gap-1.5">
                          <CountdownFlipUnit value={countdown.days} label="Day" compact />
                          <span className="mt-1.5 font-mono text-xs text-ink-faint sm:mt-2">:</span>
                          <CountdownFlipUnit value={countdown.hours} label="Hrs" compact />
                          <span className="mt-1.5 font-mono text-xs text-ink-faint sm:mt-2">:</span>
                          <CountdownFlipUnit value={countdown.minutes} label="Min" compact />
                          <span className="mt-1.5 font-mono text-xs text-ink-faint sm:mt-2">:</span>
                          <CountdownFlipUnit value={countdown.seconds} label="Sec" compact />
                        </div>
                      ) : (
                        <p className="font-mono text-lg font-semibold text-ink">
                          {countdown.isPast ? 'LIVE / DUE' : '--:--:--:--'}
                        </p>
                      )}
                    </div>
                    <ReadinessRing
                      percent={calculateReadiness(nextRelease.checklist)}
                      accentColor={nextRelease.accentColor}
                      size={44}
                    />
                  </div>

                  <div className="flex items-center gap-2 sm:shrink-0">
                    <button
                      type="button"
                      onClick={() => onInspect(nextRelease)}
                      className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-line-strong bg-panel-subtle px-3 text-[11px] font-medium text-ink transition hover:bg-panel-hover sm:flex-none"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      Inspect
                    </button>
                    <Link
                      href={`/r/${nextRelease.slug}`}
                      className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-lg bg-inverse-bg px-3 text-[11px] font-medium text-inverse-ink transition hover:opacity-90 sm:flex-none"
                    >
                      Release Page
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-2 py-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">
                  Slate Empty
                </span>
                <h1 className="font-serif text-4xl text-ink">No upcoming drops scheduled.</h1>
                <p className="text-sm text-ink-muted">
                  Add a new film or music release to track readiness and build promo kits.
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Unified Swiss-Editorial Studio Telemetry Ledger (replaces generic SaaS KPI cards) */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
        className="grid grid-cols-3 divide-x divide-line overflow-hidden rounded-2xl border border-line bg-panel shadow-sm dark:shadow-none lg:col-span-4 lg:grid-cols-1 lg:divide-x-0 lg:divide-y"
      >
        {/* 01 · Upcoming */}
        <div className="flex min-w-0 flex-col justify-between gap-2 p-3.5 sm:p-5 lg:flex-row lg:items-end">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-faint sm:text-[10px] sm:tracking-[0.16em]">
              <span className="hidden sm:inline opacity-60">01</span>
              <span className="hidden sm:inline opacity-40">/</span>
              <span className="truncate">Upcoming</span>
            </p>
            <p className="mt-1.5 font-mono text-[10px] text-ink-muted hidden lg:block">
              {upcomingFilmCount} Film · {upcomingMusicCount} Music
            </p>
          </div>
          <div className="flex flex-col lg:items-end">
            <p className="font-display text-3xl font-medium leading-none tabular-nums tracking-tight text-ink sm:text-[40px]">
              <RollingNumber value={upcomingCount} />
            </p>
            <p className="mt-1.5 truncate font-mono text-[9px] text-ink-faint lg:hidden">
              {upcomingFilmCount}F · {upcomingMusicCount}M
            </p>
          </div>
        </div>

        {/* 02 · Readiness with 10-segment hardware step meter */}
        <div className="flex min-w-0 flex-col justify-between gap-2.5 p-3.5 sm:p-5">
          <div className="flex items-baseline justify-between gap-2">
            <p className="flex min-w-0 items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-faint sm:text-[10px] sm:tracking-[0.16em]">
              <span className="hidden sm:inline opacity-60">02</span>
              <span className="hidden sm:inline opacity-40">/</span>
              <span className="truncate">Readiness</span>
            </p>
            <span className="hidden font-mono text-[10px] tabular-nums text-ink-muted sm:inline">
              {totalChecklistDone}/{totalChecklistItems}
            </span>
          </div>

          <div className="flex items-end justify-between gap-3">
            <p className="font-display text-3xl font-medium leading-none tabular-nums tracking-tight text-ink sm:text-[40px]">
              <RollingNumber value={avgReadiness} suffix="%" />
            </p>

            {/* 10-Segment Studio Step Meter */}
            <div
              className="mb-1 hidden flex-1 items-center justify-end gap-[3px] sm:flex lg:max-w-[148px]"
              aria-label={`Average readiness ${avgReadiness}%`}
            >
              {Array.from({ length: 10 }, (_, idx) => {
                const filled = idx < filledSegments;
                return (
                  <span
                    key={idx}
                    className={`h-3.5 flex-1 rounded-[2px] transition-colors duration-300 ${
                      filled
                        ? avgReadiness === 100
                          ? 'bg-emerald-500'
                          : 'bg-ink'
                        : 'bg-line-strong/60'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Mobile compact step meter */}
          <div className="flex items-center gap-[2px] sm:hidden" aria-hidden="true">
            {Array.from({ length: 10 }, (_, idx) => {
              const filled = idx < filledSegments;
              return (
                <span
                  key={idx}
                  className={`h-1.5 flex-1 rounded-[1px] ${
                    filled
                      ? avgReadiness === 100
                        ? 'bg-emerald-500'
                        : 'bg-ink'
                      : 'bg-line-strong/60'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* 03 · Released */}
        <div className="flex min-w-0 flex-col justify-between gap-2 p-3.5 sm:p-5 lg:flex-row lg:items-end">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-faint sm:text-[10px] sm:tracking-[0.16em]">
              <span className="hidden sm:inline opacity-60">03</span>
              <span className="hidden sm:inline opacity-40">/</span>
              <span className="truncate">Released</span>
            </p>
            {latestReleasedTitle ? (
              <p className="mt-1.5 hidden max-w-[165px] truncate font-mono text-[10px] text-ink-muted lg:block">
                Latest: {latestReleasedTitle}
              </p>
            ) : null}
          </div>
          <div className="flex flex-col lg:items-end">
            <p className="font-display text-3xl font-medium leading-none tabular-nums tracking-tight text-ink sm:text-[40px]">
              <RollingNumber value={releasedCount} />
            </p>
            {latestReleasedTitle ? (
              <p className="mt-1.5 truncate font-mono text-[9px] text-ink-faint lg:hidden">
                {latestReleasedTitle}
              </p>
            ) : null}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
