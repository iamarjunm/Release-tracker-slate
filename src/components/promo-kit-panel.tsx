'use client';

import { useState } from 'react';
import type { PromoKit, PromoTone, Release } from '@/types/release';
import {
  Sparkles,
  Copy,
  Check,
  Monitor,
  Smartphone,
  RefreshCw,
  AlertTriangle,
  Film,
  Hash,
  MessageSquareQuote,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const TONE_OPTIONS: Array<{ id: PromoTone; label: string; hint: string }> = [
  { id: 'cinematic', label: 'Cinematic', hint: 'A24 prestige' },
  { id: 'hype', label: 'Hype / Teaser', hint: 'High retention' },
  { id: 'minimalist', label: 'Minimalist', hint: 'Gallery sparse' },
  { id: 'lofi-editorial', label: 'Lo-Fi Editorial', hint: 'Late-night vibe' },
];

export function PromoKitPanel({
  release,
  onSavePromoKit,
  onToast,
}: {
  release: Release;
  onSavePromoKit: (releaseId: string, kit: PromoKit) => void;
  onToast: (title: string, description?: string, tone?: 'default' | 'success' | 'error') => void;
}) {
  const [tone, setTone] = useState<PromoTone>(release.promoKit?.tone || 'cinematic');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTitleIdx, setSelectedTitleIdx] = useState(0);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const kit = release.promoKit;
  const activeTitle =
    kit?.titles[selectedTitleIdx]?.title ||
    kit?.titles[0]?.title ||
    `${release.title} — Official Release | Nocturne Labs`;

  async function handleCopy(key: string, text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onToast('Copied to clipboard', label, 'success');
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      onToast('Clipboard unavailable', 'Select text manually to copy.', 'error');
    }
  }

  async function handleGenerate() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/release-kit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ release, tone }),
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(errBody?.error || `Request failed (${res.status})`);
      }
      const data = (await res.json()) as PromoKit;
      onSavePromoKit(release.id, data);
      setSelectedTitleIdx(0);
      const engineLabel =
        data.engine === 'gemini-live'
          ? 'Gemini Live'
          : data.engine === 'openai-live'
          ? 'OpenAI Live'
          : 'Studio Engine';
      onToast('Promo kit generated', `Powered by ${engineLabel}`, 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate kit.');
      onToast('Generation failed', 'Try again in a moment.', 'error');
    } finally {
      setLoading(false);
    }
  }

  const engineBadge =
    kit?.engine === 'gemini-live'
      ? { label: 'Gemini Live', cls: 'border-sky-600/25 bg-sky-500/10 text-sky-700 dark:text-sky-300' }
      : kit?.engine === 'openai-live'
      ? { label: 'OpenAI Live', cls: 'border-emerald-600/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' }
      : { label: 'Studio Engine', cls: 'border-amber-600/25 bg-amber-500/10 text-amber-800 dark:text-amber-300' };

  return (
    <div className="flex flex-col gap-5">
      {/* Tone Selector + Generate Action */}
      <div className="rounded-xl border border-line bg-panel-subtle/50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-semibold text-ink">
              YouTube & Promo Kit Generator
            </h3>
            <p className="mt-0.5 text-[11px] text-ink-muted">
              Generate tailored titles, description, chapters, hashtags, and thumbnail direction.
            </p>
          </div>
          {kit ? (
            <span
              className={cn(
                'rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em]',
                engineBadge.cls
              )}
            >
              {engineBadge.label}
            </span>
          ) : null}
        </div>

        <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TONE_OPTIONS.map((opt) => {
            const active = tone === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTone(opt.id)}
                className={cn(
                  'rounded-lg border px-2.5 py-2 text-left transition',
                  active
                    ? 'border-inverse-bg bg-inverse-bg text-inverse-ink'
                    : 'border-line bg-panel text-ink-muted hover:border-line-strong hover:text-ink'
                )}
              >
                <p className="text-[11px] font-medium">{opt.label}</p>
                <p
                  className={cn(
                    'mt-0.5 font-mono text-[9px]',
                    active ? 'opacity-70' : 'text-ink-faint'
                  )}
                >
                  {opt.hint}
                </p>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="mt-3.5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-xs font-medium text-white transition hover:opacity-90 disabled:opacity-60"
        >
          {loading ? (
            <>
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              Generating studio package…
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              {kit ? 'Regenerate Promo Kit' : 'Generate YouTube & Promo Kit'}
            </>
          )}
        </button>

        {error ? (
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-accent">
            <AlertTriangle className="h-3.5 w-3.5" />
            {error}
          </p>
        ) : null}
      </div>

      {/* Live YouTube Preview + Generated Content */}
      {kit ? (
        <>
          <div className="rounded-xl border border-line bg-panel-subtle/40 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">
                Live YouTube Preview
              </span>
              <div className="flex items-center gap-0.5 rounded-lg border border-line bg-panel p-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium transition',
                    previewDevice === 'desktop'
                      ? 'bg-inverse-bg text-inverse-ink'
                      : 'text-ink-faint hover:text-ink'
                  )}
                >
                  <Monitor className="h-3 w-3" />
                  Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium transition',
                    previewDevice === 'mobile'
                      ? 'bg-inverse-bg text-inverse-ink'
                      : 'text-ink-faint hover:text-ink'
                  )}
                >
                  <Smartphone className="h-3 w-3" />
                  Mobile
                </button>
              </div>
            </div>

            <div
              className={cn(
                'mx-auto overflow-hidden rounded-xl border border-line bg-white transition-all dark:bg-[#0F0F0F]',
                previewDevice === 'mobile' ? 'max-w-[300px]' : 'w-full'
              )}
            >
              <div
                className={cn(
                  'flex gap-3 p-3',
                  previewDevice === 'mobile' ? 'flex-col' : 'flex-col sm:flex-row sm:items-start'
                )}
              >
                <div
                  className={cn(
                    'relative shrink-0 overflow-hidden rounded-lg bg-zinc-900',
                    previewDevice === 'mobile' ? 'aspect-video w-full' : 'aspect-video w-full sm:w-44'
                  )}
                >
                  <img
                    src={release.coverUrl}
                    alt={release.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-1.5 right-1.5 rounded bg-black/85 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white">
                    {release.runtime}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 font-sans text-sm font-semibold leading-snug text-zinc-900 dark:text-white">
                    {previewDevice === 'mobile' && activeTitle.length > 60
                      ? `${activeTitle.slice(0, 60)}…`
                      : activeTitle}
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-600 dark:text-zinc-400">
                    Nocturne Labs · 12K views · Premiere
                  </p>
                  {previewDevice === 'desktop' ? (
                    <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-zinc-500">
                      {release.logline}
                    </p>
                  ) : null}
                  {activeTitle.length > 60 ? (
                    <p className="mt-2 inline-flex items-center gap-1 rounded border border-amber-600/25 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[9px] text-amber-800 dark:text-amber-300">
                      <AlertTriangle className="h-2.5 w-2.5" />
                      {activeTitle.length} chars · truncates on mobile (~60)
                    </p>
                  ) : (
                    <p className="mt-2 inline-flex items-center gap-1 rounded border border-emerald-600/25 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[9px] text-emerald-700 dark:text-emerald-300">
                      <Check className="h-2.5 w-2.5" />
                      {activeTitle.length} chars · optimal length
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 5 Selectable Titles */}
          <div className="flex flex-col gap-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">
              Title Options (Click to Preview)
            </p>
            {kit.titles.map((item, idx) => {
              const selected = idx === selectedTitleIdx;
              return (
                <div
                  key={`${item.title}-${idx}`}
                  onClick={() => setSelectedTitleIdx(idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedTitleIdx(idx);
                    }
                  }}
                  className={cn(
                    'flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 transition',
                    selected
                      ? 'border-accent/60 bg-accent/10'
                      : 'border-line bg-panel-subtle/40 hover:border-line-strong'
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium leading-snug text-ink">
                      {item.title}
                    </p>
                    <div className="mt-1 flex items-center gap-2 font-mono text-[10px]">
                      <span className="text-ink-faint">{item.angle}</span>
                      <span className="text-line-strong">·</span>
                      <span
                        className={cn(
                          item.truncatedOnMobile
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-emerald-700 dark:text-emerald-300'
                        )}
                      >
                        {item.charCount} chars
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleCopy(`title-${idx}`, item.title, 'Title copied');
                    }}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-panel text-ink-muted transition hover:border-line-strong hover:text-ink"
                    aria-label="Copy title"
                  >
                    {copiedKey === `title-${idx}` ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Description */}
          <div className="rounded-xl border border-line bg-panel-subtle/40 p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">
                YouTube Description
              </span>
              <button
                type="button"
                onClick={() => void handleCopy('desc', kit.description, 'Description copied')}
                className="inline-flex items-center gap-1 rounded-md border border-line bg-panel px-2 py-1 font-mono text-[10px] text-ink-muted transition hover:border-line-strong hover:text-ink"
              >
                {copiedKey === 'desc' ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <pre className="max-h-52 overflow-y-auto whitespace-pre-wrap rounded-lg border border-line bg-panel p-3 font-sans text-xs leading-relaxed text-ink-muted">
              {kit.description}
            </pre>
          </div>

          {/* Hashtags */}
          <div className="rounded-xl border border-line bg-panel-subtle/40 p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">
                <Hash className="h-3 w-3" />
                Hashtags
              </span>
              <button
                type="button"
                onClick={() =>
                  void handleCopy('tags', kit.hashtags.join(' '), 'Hashtags copied')
                }
                className="inline-flex items-center gap-1 rounded-md border border-line bg-panel px-2 py-1 font-mono text-[10px] text-ink-muted transition hover:border-line-strong hover:text-ink"
              >
                {copiedKey === 'tags' ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy All
                  </>
                )}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {kit.hashtags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-line bg-panel px-2.5 py-0.5 font-mono text-[11px] text-ink-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Thumbnail Concepts + Teaser Hook */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-panel-subtle/40 p-3.5">
              <p className="mb-2 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">
                <Film className="h-3 w-3" />
                Thumbnail Concepts
              </p>
              <ul className="space-y-2 text-xs leading-relaxed text-ink-muted">
                {kit.thumbnails.map((concept, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="font-mono text-[10px] text-accent">0{idx + 1}</span>
                    <span>{concept}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-line bg-panel-subtle/40 p-3.5">
              <div className="mb-2 flex items-center justify-between">
                <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">
                  <MessageSquareQuote className="h-3 w-3" />
                  15s Teaser Hook
                </p>
                <button
                  type="button"
                  onClick={() => void handleCopy('hook', kit.teaserHook, 'Teaser hook copied')}
                  className="text-ink-faint hover:text-ink"
                  aria-label="Copy teaser hook"
                >
                  {copiedKey === 'hook' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              <p className="text-xs italic leading-relaxed text-ink-muted">
                &ldquo;{kit.teaserHook}&rdquo;
              </p>
            </div>
          </div>
        </>
      ) : (
        <div className="rounded-xl border border-dashed border-line-strong bg-panel-subtle/30 px-5 py-8 text-center">
          <Sparkles className="mx-auto h-6 w-6 text-ink-faint" />
          <p className="mt-2 text-xs font-medium text-ink">
            No promo kit generated yet
          </p>
          <p className="mt-1 text-[11px] text-ink-muted">
            Choose a creative tone above and generate 5 YouTube titles, a formatted description,
            chapters, hashtags, thumbnail directions, and a 15s teaser hook.
          </p>
        </div>
      )}
    </div>
  );
}
