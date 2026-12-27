'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { Release } from '@/types/release';
import { SEED_RELEASES } from '@/lib/seed-data';
import {
  decodeSharePayload,
  encodeSharePayload,
  loadReleasesFromStorage,
} from '@/lib/storage';
import {
  FORMAT_META,
  extractVimeoId,
  extractYouTubeId,
  formatReleaseDate,
} from '@/lib/utils';
import { useCountdown } from '@/hooks/use-countdown';
import { useTheme } from '@/hooks/use-theme';
import { StatusBadge } from '@/components/ui/status-badge';
import { TiltCard } from '@/components/ui/tilt-card';
import { CountdownFlipUnit } from '@/components/ui/rolling-number';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Share2,
  Check,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Sparkles,
  Sun,
  Moon,
} from 'lucide-react';

export function PublicReleaseView({
  slug,
  encodedData,
}: {
  slug: string;
  encodedData?: string;
}) {
  const { theme, mounted, toggleTheme } = useTheme();
  const initialSeed = useMemo(
    () => SEED_RELEASES.find((r) => r.slug === slug) || null,
    [slug]
  );
  const [release, setRelease] = useState<Release | null>(initialSeed);
  const [checkedStorage, setCheckedStorage] = useState(false);
  const [mediaMode, setMediaMode] = useState<'cover' | 'video'>('cover');
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    if (encodedData) {
      const decoded = decodeSharePayload(encodedData);
      if (decoded) {
        setRelease(decoded);
        setCheckedStorage(true);
        return;
      }
    }
    const localList = loadReleasesFromStorage();
    const found = localList.find((r) => r.slug === slug);
    if (found) {
      setRelease(found);
    } else if (initialSeed) {
      setRelease(initialSeed);
    }
    setCheckedStorage(true);
  }, [slug, encodedData, initialSeed]);

  const countdown = useCountdown(release?.releaseDate);

  const youtubeId = extractYouTubeId(release?.links.youtube);
  const vimeoId = extractVimeoId(release?.links.vimeo);
  const embedSrc = youtubeId
    ? `https://www.youtube.com/embed/${youtubeId}?rel=0&modestbranding=1`
    : vimeoId
    ? `https://player.vimeo.com/video/${vimeoId}?title=0&byline=0&portrait=0`
    : null;

  async function handleCopyShare() {
    if (!release) return;
    const encoded = encodeSharePayload(release);
    const shareUrl = `${window.location.origin}/r/${release.slug}?data=${encoded}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 1800);
    } catch {
      // ignore
    }
  }

  if (!checkedStorage) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas text-ink transition-colors duration-300">
        <div className="flex items-center gap-3">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-accent" />
          <span className="font-display text-lg font-semibold tracking-[0.18em]">
            SLATE
          </span>
        </div>
      </div>
    );
  }

  if (!release) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
          404 · Not Found
        </p>
        <h1 className="mt-2 font-serif text-4xl text-ink">Release not on the slate.</h1>
        <Link
          href="/"
          className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-lg bg-inverse-bg px-4 text-xs font-medium text-inverse-ink hover:opacity-90"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Studio Slate
        </Link>
      </div>
    );
  }

  const platformButtons = [
    { label: 'YouTube', href: release.links.youtube, accent: 'hover:border-red-500/40' },
    { label: 'Spotify', href: release.links.spotify, accent: 'hover:border-emerald-500/40' },
    { label: 'Apple Music', href: release.links.appleMusic, accent: 'hover:border-pink-500/40' },
    { label: 'Vimeo', href: release.links.vimeo, accent: 'hover:border-sky-500/40' },
  ].filter((p) => Boolean(p.href));

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-canvas text-ink transition-colors duration-300">
      {/* Adaptive Ambient Backdrop */}
      <div
        className="pointer-events-none fixed inset-0 bg-cover bg-center opacity-[0.06] blur-3xl scale-110 transition-all duration-700 dark:opacity-20"
        style={{ backgroundImage: `url(${release.coverUrl})` }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-0 opacity-45 dark:opacity-100"
        style={{
          background: `radial-gradient(circle at 50% 8%, ${release.accentColor}26 0%, transparent 62%)`,
        }}
        aria-hidden="true"
      />
      <div className="studio-grid-bg pointer-events-none fixed inset-0 opacity-40 dark:opacity-30" aria-hidden="true" />

      {/* Minimal Top Nav */}
      <header className="relative z-10 mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-5 sm:px-6">
        <Link
          href="/"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-panel/80 px-3.5 text-xs text-ink backdrop-blur-md transition hover:border-line-strong hover:bg-panel-subtle"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Slate
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-panel/80 text-ink-muted backdrop-blur-md transition hover:border-line-strong hover:text-ink"
            aria-label="Toggle color theme"
            title={mounted && theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {mounted && theme === 'light' ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => void handleCopyShare()}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-panel/80 px-3.5 text-xs text-ink backdrop-blur-md transition hover:border-line-strong hover:bg-panel-subtle"
          >
            {copiedShare ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Link Copied
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                Share Release
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto flex max-w-5xl flex-col gap-10 px-4 pb-20 pt-2 sm:px-6 sm:pt-6">
        <section className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-10">
          {/* Cover / Optional Real Trailer Embed */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="md:col-span-6"
          >
            {embedSrc ? (
              <div className="mb-3 inline-flex max-w-full flex-wrap items-center gap-1 rounded-2xl border border-line bg-panel/85 p-1 backdrop-blur-md sm:rounded-full">
                {(
                  [
                    { id: 'cover', label: 'Cover Art', icon: ImageIcon },
                    { id: 'video', label: 'Trailer Embed', icon: Film },
                  ] as const
                ).map((m) => {
                  const active = mediaMode === m.id;
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMediaMode(m.id)}
                      className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors ${
                        active ? 'text-inverse-ink' : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {active ? (
                        <motion.span
                          layoutId="public-stage-mode-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-inverse-bg"
                        />
                      ) : null}
                      <Icon className="relative z-10 h-3 w-3" />
                      <span className="relative z-10">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            ) : null}

            {mediaMode === 'video' && embedSrc ? (
              <div className="overflow-hidden rounded-2xl border border-line-strong bg-black shadow-2xl">
                <div className="aspect-video w-full">
                  <iframe
                    src={embedSrc}
                    title={`${release.title} trailer`}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>
            ) : (
              <TiltCard accentColor={release.accentColor} maxTilt={5}>
                <div
                  className="conic-beam-frame shadow-xl dark:shadow-2xl"
                  style={{ '--beam-accent': release.accentColor } as React.CSSProperties}
                >
                  <div className="relative overflow-hidden rounded-[1rem] bg-black">
                    <img
                      src={release.coverUrl}
                      alt={release.title}
                      className="aspect-square w-full object-cover"
                    />
                    <div
                      className="pointer-events-none absolute inset-0 opacity-20 mix-blend-screen"
                      style={{
                        background: `radial-gradient(circle at 75% 20%, ${release.accentColor}, transparent 60%)`,
                      }}
                    />
                  </div>
                </div>
              </TiltCard>
            )}
          </motion.div>

          {/* Release Copy & Links */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col md:col-span-6"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
                Nocturne Labs · {release.catalogId}
              </span>
              <StatusBadge status={release.status} />
            </div>

            <h1 className="mt-3 font-serif text-5xl leading-[0.98] tracking-tight text-ink sm:text-6xl lg:text-7xl">
              {release.title}
            </h1>

            <p className="mt-3 font-mono text-xs uppercase tracking-[0.14em] text-ink-muted">
              {FORMAT_META[release.format].label} · {formatReleaseDate(release.releaseDate)} ·{' '}
              {release.runtime}
              {release.musicalKey ? ` · ${release.musicalKey}` : ''}
            </p>

            <p className="mt-5 text-sm leading-relaxed text-ink-muted sm:text-base">
              {release.logline}
            </p>

            {release.status !== 'released' && countdown.ready && !countdown.isPast ? (
              <div className="mt-6 flex w-fit max-w-full flex-wrap items-center gap-2.5 rounded-xl border border-line bg-panel/90 p-3 shadow-sm sm:gap-3">
                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-faint">
                  Premieres
                  <br />
                  In
                </span>
                <div className="flex items-start gap-1 sm:gap-1.5">
                  <CountdownFlipUnit value={countdown.days} label="Day" compact />
                  <CountdownFlipUnit value={countdown.hours} label="Hrs" compact />
                  <CountdownFlipUnit value={countdown.minutes} label="Min" compact />
                  <CountdownFlipUnit value={countdown.seconds} label="Sec" compact />
                </div>
              </div>
            ) : null}

            {/* Clean Release Spec Summary */}
            <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
              <div className="bg-panel px-3.5 py-3">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-faint">
                  Format
                </dt>
                <dd className="mt-1 text-xs font-medium text-ink">
                  {FORMAT_META[release.format].label}
                </dd>
              </div>
              <div className="bg-panel px-3.5 py-3">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-faint">
                  Runtime
                </dt>
                <dd className="mt-1 font-mono text-xs font-medium tabular-nums text-ink">
                  {release.runtime}
                </dd>
              </div>
              <div className="col-span-2 bg-panel px-3.5 py-3 sm:col-span-1">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-faint">
                  {release.aspectRatio ? 'Aspect / Spec' : 'Key / Tempo'}
                </dt>
                <dd className="mt-1 font-mono text-xs font-medium text-ink">
                  {release.aspectRatio ||
                    [release.musicalKey, release.bpm ? `${release.bpm} BPM` : '']
                      .filter(Boolean)
                      .join(' · ') ||
                    '—'}
                </dd>
              </div>
            </dl>

            {platformButtons.length > 0 ? (
              <div className="mt-6 flex flex-wrap gap-2">
                {platformButtons.map((btn) => (
                  <a
                    key={btn.label}
                    href={btn.href}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-panel px-4 text-xs font-medium text-ink transition hover:bg-panel-subtle ${btn.accent}`}
                  >
                    {btn.label}
                    <ExternalLink className="h-3 w-3 text-ink-faint" />
                  </a>
                ))}
              </div>
            ) : (
              <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                Distribution links will appear here once published in the Studio Inspector.
              </p>
            )}
          </motion.div>
        </section>

        {/* Credits & AI Colophon */}
        <section className="grid grid-cols-1 gap-5 border-t border-line pt-8 md:grid-cols-12">
          <div className="rounded-2xl border border-line bg-panel p-5 shadow-sm md:col-span-7">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint">
              Credits
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {release.credits.map((c) => (
                <div key={c.id} className="border-l border-line-strong pl-3">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                    {c.role}
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-ink">{c.name}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-panel p-5 shadow-sm md:col-span-5">
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint">
              <Sparkles className="h-3 w-3 text-accent" />
              Studio Pipeline &amp; Mood
            </p>
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {release.aiTools.map((tool) => (
                <span
                  key={tool}
                  className="rounded-full border border-line bg-panel-subtle px-2.5 py-1 font-mono text-[10px] text-ink"
                >
                  {tool}
                </span>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-line pt-3.5">
              {release.moodTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded border border-line bg-panel-subtle/60 px-2 py-0.5 text-[10px] text-ink-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </section>

        <footer className="flex flex-col items-center justify-between gap-2 border-t border-line pt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint sm:flex-row">
          <span>© 2026 Nocturne Labs</span>
          <span>Published with SLATE</span>
        </footer>
      </main>
    </div>
  );
}
