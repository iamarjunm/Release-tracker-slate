'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type {
  ChecklistItem,
  PromoKit,
  Release,
  ReleaseFormat,
  ReleaseStatus,
} from '@/types/release';
import { STUDIO_COVER_PRESETS } from '@/lib/seed-data';
import { compressImageFileToDataUrl } from '@/lib/color-extract';
import {
  FORMAT_META,
  STATUS_META,
  STATUS_ORDER,
  cn,
  formatReleaseDate,
  getChecklistProgress,
} from '@/lib/utils';
import { FormatBadge } from '@/components/ui/status-badge';
import { ReadinessRing } from '@/components/ui/readiness-ring';
import { PromoKitPanel } from '@/components/promo-kit-panel';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  ArrowUpRight,
  Check,
  Plus,
  Trash2,
  Sparkles,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  UploadCloud,
} from 'lucide-react';

type InspectorTab = 'overview' | 'promo' | 'credits' | 'edit';

const ACCENT_SWATCHES = ['#FF5436', '#60A5FA', '#A78BFA', '#F59E0B', '#F97316', '#34D399'];

export function ReleaseInspector({
  release,
  onClose,
  onUpdateRelease,
  onUpdateStatus,
  onToggleChecklist,
  onSavePromoKit,
  onDeleteRelease,
  onToast,
}: {
  release: Release | null;
  onClose: () => void;
  onUpdateRelease: (id: string, patch: Partial<Release>) => void;
  onUpdateStatus: (id: string, status: ReleaseStatus) => void;
  onToggleChecklist: (releaseId: string, itemId: string) => void;
  onSavePromoKit: (releaseId: string, kit: PromoKit) => void;
  onDeleteRelease: (id: string) => void;
  onToast: (title: string, description?: string, tone?: 'default' | 'success' | 'error') => void;
}) {
  const [tab, setTab] = useState<InspectorTab>('overview');
  const [newTaskLabel, setNewTaskLabel] = useState('');
  const [newCreditRole, setNewCreditRole] = useState('');
  const [newCreditName, setNewCreditName] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [oembedLoading, setOembedLoading] = useState(false);
  const [oembedResult, setOembedResult] = useState<{
    title: string;
    authorName: string;
    providerName: string;
    thumbnailUrl?: string;
  } | null>(null);
  const [oembedError, setOembedError] = useState<string | null>(null);

  const [draftTitle, setDraftTitle] = useState('');
  const [draftCatalogId, setDraftCatalogId] = useState('');
  const [draftSubtitle, setDraftSubtitle] = useState('');
  const [draftFormat, setDraftFormat] = useState<ReleaseFormat>('short-film');
  const [draftDate, setDraftDate] = useState('');
  const [draftRuntime, setDraftRuntime] = useState('');
  const [draftBpm, setDraftBpm] = useState('');
  const [draftKey, setDraftKey] = useState('');
  const [draftAspect, setDraftAspect] = useState('');
  const [draftLogline, setDraftLogline] = useState('');
  const [draftMoods, setDraftMoods] = useState('');
  const [draftTools, setDraftTools] = useState('');
  const [draftCover, setDraftCover] = useState('');
  const [draftAccent, setDraftAccent] = useState('#FF5436');
  const [detectedAccent, setDetectedAccent] = useState<string | null>(null);
  const [draggingCover, setDraggingCover] = useState(false);
  const coverFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!release) return;
    setTab('overview');
    setConfirmDelete(false);
    setOembedResult(null);
    setOembedError(null);
    setDetectedAccent(null);
    setDraftTitle(release.title);
    setDraftCatalogId(release.catalogId);
    setDraftSubtitle(release.subtitle || '');
    setDraftFormat(release.format);
    setDraftDate(release.releaseDate);
    setDraftRuntime(release.runtime);
    setDraftBpm(release.bpm ? String(release.bpm) : '');
    setDraftKey(release.musicalKey || '');
    setDraftAspect(release.aspectRatio || '');
    setDraftLogline(release.logline);
    setDraftMoods(release.moodTags.join(', '));
    setDraftTools(release.aiTools.join(', '));
    setDraftCover(release.coverUrl);
    setDraftAccent(release.accentColor);
  }, [release?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleCoverUpload(file: File | undefined) {
    if (!file || !file.type.startsWith('image/')) return;
    try {
      const { dataUrl, accentColor } = await compressImageFileToDataUrl(file);
      setDraftCover(dataUrl);
      setDraftAccent(accentColor);
      setDetectedAccent(accentColor);
      onToast('Cover loaded', `Auto-detected accent ${accentColor}`, 'success');
    } catch {
      onToast('Upload failed', 'Could not read image file.', 'error');
    }
  }

  function handleAddChecklistItem(e: React.FormEvent) {
    e.preventDefault();
    if (!release || !newTaskLabel.trim()) return;
    const nextItem: ChecklistItem = {
      id: `task-${Date.now()}`,
      label: newTaskLabel.trim(),
      category: 'creative',
      done: false,
    };
    onUpdateRelease(release.id, { checklist: [...release.checklist, nextItem] });
    setNewTaskLabel('');
    onToast('Checklist item added');
  }

  function handleDeleteChecklistItem(itemId: string) {
    if (!release) return;
    onUpdateRelease(release.id, {
      checklist: release.checklist.filter((c) => c.id !== itemId),
    });
  }

  function handleAddCredit(e: React.FormEvent) {
    e.preventDefault();
    if (!release || !newCreditRole.trim() || !newCreditName.trim()) return;
    onUpdateRelease(release.id, {
      credits: [
        ...release.credits,
        { id: `cr-${Date.now()}`, role: newCreditRole.trim(), name: newCreditName.trim() },
      ],
    });
    setNewCreditRole('');
    setNewCreditName('');
    onToast('Credit added', undefined, 'success');
  }

  function handleRemoveCredit(creditId: string) {
    if (!release) return;
    onUpdateRelease(release.id, {
      credits: release.credits.filter((c) => c.id !== creditId),
    });
  }

  function handleLinkChange(field: keyof Release['links'], value: string) {
    if (!release) return;
    onUpdateRelease(release.id, {
      links: { ...release.links, [field]: value },
    });
  }

  async function handleFetchOembed() {
    if (!release) return;
    const url =
      release.links.youtube?.trim() ||
      release.links.vimeo?.trim() ||
      release.links.spotify?.trim();
    if (!url) {
      setOembedError('Add a YouTube, Vimeo, or Spotify URL first.');
      return;
    }
    setOembedLoading(true);
    setOembedError(null);
    setOembedResult(null);
    try {
      const res = await fetch(`/api/oembed?url=${encodeURIComponent(url)}`);
      const data = (await res.json()) as {
        error?: string;
        title?: string;
        authorName?: string;
        providerName?: string;
        thumbnailUrl?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Could not verify link.');
      }
      setOembedResult({
        title: data.title || 'Verified Media',
        authorName: data.authorName || 'Unknown creator',
        providerName: data.providerName || 'Provider',
        thumbnailUrl: data.thumbnailUrl,
      });
      onToast('oEmbed metadata fetched', data.providerName, 'success');
    } catch (err) {
      setOembedError(err instanceof Error ? err.message : 'Unable to fetch metadata.');
    } finally {
      setOembedLoading(false);
    }
  }

  function handleSaveDetails(e: React.FormEvent) {
    e.preventDefault();
    if (!release || !draftTitle.trim()) return;
    onUpdateRelease(release.id, {
      title: draftTitle.trim(),
      catalogId: draftCatalogId.trim() || release.catalogId,
      subtitle: draftSubtitle.trim(),
      format: draftFormat,
      releaseDate: draftDate || release.releaseDate,
      runtime: draftRuntime.trim() || release.runtime,
      bpm: draftBpm ? Number.parseInt(draftBpm, 10) || undefined : undefined,
      musicalKey: draftKey.trim() || undefined,
      aspectRatio: draftAspect.trim() || undefined,
      logline: draftLogline.trim(),
      moodTags: draftMoods
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      aiTools: draftTools
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      coverUrl: draftCover.trim() || release.coverUrl,
      accentColor: draftAccent,
    });
    onToast('Release updated', draftTitle.trim(), 'success');
  }

  const progress = release ? getChecklistProgress(release.checklist) : null;

  return (
    <AnimatePresence>
      {release ? (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            className="relative z-10 flex h-[100dvh] w-full flex-col border-l border-line-strong bg-panel shadow-2xl sm:max-w-2xl"
          >
            {/* Subtle Header Banner */}
            <div className="relative overflow-hidden border-b border-line px-4 pb-4 pt-4 sm:px-6 sm:pt-5">
              <div
                className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.06] blur-2xl scale-110 dark:opacity-20"
                style={{ backgroundImage: `url(${release.coverUrl})` }}
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-panel/60 via-panel/90 to-panel"
                aria-hidden="true"
              />

              <div className="relative z-10">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <img
                      src={release.coverUrl}
                      alt={release.title}
                      className="h-16 w-16 shrink-0 rounded-xl border border-line object-cover shadow-md sm:h-[72px] sm:w-[72px]"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] tracking-[0.14em] text-ink-faint">
                          {release.catalogId}
                        </span>
                        <FormatBadge format={release.format} />
                      </div>
                      <h2 className="mt-1 truncate font-serif text-3xl leading-none text-ink sm:text-4xl">
                        {release.title}
                      </h2>
                      <p className="mt-1 font-mono text-[11px] text-ink-muted">
                        {formatReleaseDate(release.releaseDate)} · {release.runtime}
                        {release.bpm ? ` · ${release.bpm} BPM` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <Link
                      href={`/r/${release.slug}`}
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-inverse-bg px-2.5 text-[11px] font-medium text-inverse-ink transition hover:opacity-90"
                    >
                      <span className="hidden sm:inline">Release Page</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={onClose}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-panel-subtle text-ink-muted transition hover:border-line-strong hover:text-ink"
                      aria-label="Close inspector"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Clickable 5-Stage Status Pipeline */}
                <div className="no-scrollbar mt-4 flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {STATUS_ORDER.map((st, idx) => {
                    const meta = STATUS_META[st];
                    const active = release.status === st;
                    const currentIdx = STATUS_ORDER.indexOf(release.status);
                    const passed = idx < currentIdx;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => onUpdateStatus(release.id, st)}
                        className={cn(
                          'flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] transition',
                          active
                            ? 'border-inverse-bg bg-inverse-bg text-inverse-ink'
                            : passed
                            ? 'border-emerald-600/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                            : 'border-line bg-transparent text-ink-faint hover:border-line-strong hover:text-ink'
                        )}
                      >
                        <span
                          className={cn(
                            'h-1.5 w-1.5 rounded-full',
                            active ? meta.dot : passed ? 'bg-emerald-500' : 'bg-ink-faint/40'
                          )}
                        />
                        {meta.shortLabel}
                      </button>
                    );
                  })}
                </div>

                {/* Tabs with crisp underline indicator */}
                <div className="no-scrollbar mt-4 flex items-center gap-4 overflow-x-auto border-t border-line pt-2.5">
                  {(
                    [
                      { id: 'overview', label: 'Overview & Checklist' },
                      { id: 'promo', label: 'YouTube & Promo Kit', icon: Sparkles },
                      { id: 'credits', label: 'Credits & Links' },
                      { id: 'edit', label: 'Edit' },
                    ] as Array<{ id: InspectorTab; label: string; icon?: typeof Sparkles }>
                  ).map((t) => {
                    const active = tab === t.id;
                    const Icon = t.icon;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTab(t.id)}
                        className={cn(
                          'relative inline-flex shrink-0 items-center gap-1.5 pb-2 pt-1 text-xs font-medium transition-colors whitespace-nowrap',
                          active ? 'text-ink' : 'text-ink-faint hover:text-ink-muted'
                        )}
                      >
                        {Icon ? <Icon className="h-3 w-3 text-accent" /> : null}
                        <span>{t.label}</span>
                        {active ? (
                          <motion.span
                            layoutId="inspector-tab-underline"
                            transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                            className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-ink"
                          />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Scrollable Tab Content */}
            <div className="flex-1 overflow-y-auto px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 sm:px-6">
              {tab === 'overview' && progress ? (
                <div className="flex flex-col gap-5">
                  <div className="rounded-xl border border-line bg-panel-subtle/40 p-4">
                    <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
                      {release.logline}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {release.moodTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-line bg-panel px-2 py-0.5 text-[10px] text-ink-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    {release.aiTools.length > 0 ? (
                      <div className="mt-3 border-t border-line pt-3">
                        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-faint">
                          AI & Production Stack
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {release.aiTools.map((tool) => (
                            <span
                              key={tool}
                              className="rounded-full border border-accent/25 bg-accent/10 px-2.5 py-0.5 font-mono text-[10px] text-accent"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>

                  <div className="rounded-xl border border-line bg-panel-subtle/40 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display text-sm font-semibold text-ink">
                          Launch Readiness Checklist
                        </h3>
                        <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                          {progress.done} of {progress.total} deliverables locked
                        </p>
                      </div>
                      <ReadinessRing
                        percent={progress.percent}
                        accentColor={release.accentColor}
                        size={46}
                      />
                    </div>

                    <div className="mt-4 space-y-1.5">
                      {release.checklist.map((item) => (
                        <div
                          key={item.id}
                          className="group flex items-center justify-between gap-2 rounded-lg border border-line bg-panel px-3 py-2.5 transition hover:border-line-strong"
                        >
                          <button
                            type="button"
                            onClick={() => onToggleChecklist(release.id, item.id)}
                            className="flex min-w-0 flex-1 items-center gap-3 text-left"
                          >
                            <span
                              className={cn(
                                'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition',
                                item.done
                                  ? 'border-emerald-500 bg-emerald-500 text-white'
                                  : 'border-line-strong bg-panel-subtle'
                              )}
                            >
                              {item.done ? <Check className="h-3 w-3 stroke-[3]" /> : null}
                            </span>
                            <span
                              className={cn(
                                'truncate text-xs transition',
                                item.done ? 'text-ink-faint line-through' : 'text-ink'
                              )}
                            >
                              {item.label}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteChecklistItem(item.id)}
                            className="rounded p-1 text-ink-faint opacity-100 transition hover:bg-panel-subtle hover:text-accent sm:opacity-0 sm:group-hover:opacity-100"
                            aria-label={`Remove ${item.label}`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <form onSubmit={handleAddChecklistItem} className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={newTaskLabel}
                        onChange={(e) => setNewTaskLabel(e.target.value)}
                        placeholder="Add launch deliverable…"
                        className="h-9 flex-1 rounded-lg border border-line bg-panel px-3 text-xs text-ink placeholder:text-ink-faint outline-none focus:border-line-strong"
                      />
                      <button
                        type="submit"
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-line-strong bg-panel-subtle px-3 text-xs font-medium text-ink transition hover:bg-panel-hover"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add
                      </button>
                    </form>
                  </div>
                </div>
              ) : null}

              {tab === 'promo' ? (
                <PromoKitPanel
                  release={release}
                  onSavePromoKit={onSavePromoKit}
                  onToast={onToast}
                />
              ) : null}

              {tab === 'credits' ? (
                <div className="flex flex-col gap-5">
                  <div className="rounded-xl border border-line bg-panel-subtle/40 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-semibold text-ink">
                        Distribution & Media Links
                      </h3>
                      <button
                        type="button"
                        onClick={() => void handleFetchOembed()}
                        disabled={oembedLoading}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-panel px-2.5 py-1 font-mono text-[10px] text-ink transition hover:border-line-strong disabled:opacity-50"
                      >
                        <RefreshCw
                          className={cn('h-3 w-3', oembedLoading && 'animate-spin')}
                        />
                        Fetch oEmbed Metadata
                      </button>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {(
                        [
                          { key: 'youtube', label: 'YouTube URL', placeholder: 'https://www.youtube.com/watch?v=...' },
                          { key: 'vimeo', label: 'Vimeo URL', placeholder: 'https://vimeo.com/...' },
                          { key: 'spotify', label: 'Spotify URL', placeholder: 'https://open.spotify.com/...' },
                          { key: 'appleMusic', label: 'Apple Music URL', placeholder: 'https://music.apple.com/...' },
                        ] as const
                      ).map((field) => (
                        <label key={field.key} className="block">
                          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                            {field.label}
                          </span>
                          <div className="mt-1 flex gap-1.5">
                            <input
                              type="url"
                              value={release.links[field.key] || ''}
                              onChange={(e) => handleLinkChange(field.key, e.target.value)}
                              placeholder={field.placeholder}
                              className="h-9 w-full rounded-lg border border-line bg-panel px-2.5 text-xs text-ink placeholder:text-ink-faint outline-none focus:border-line-strong"
                            />
                            {release.links[field.key] ? (
                              <a
                                href={release.links[field.key]}
                                target="_blank"
                                rel="noreferrer"
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-panel text-ink-muted hover:text-ink"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            ) : null}
                          </div>
                        </label>
                      ))}
                    </div>

                    {oembedResult ? (
                      <div className="mt-3 flex items-center gap-3 rounded-lg border border-emerald-600/25 bg-emerald-500/10 p-2.5">
                        {oembedResult.thumbnailUrl ? (
                          <img
                            src={oembedResult.thumbnailUrl}
                            alt={oembedResult.title}
                            className="h-12 w-20 rounded object-cover"
                          />
                        ) : null}
                        <div className="min-w-0 flex-1">
                          <p className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" />
                            {oembedResult.providerName} Verified
                          </p>
                          <p className="truncate text-xs font-medium text-ink">
                            {oembedResult.title}
                          </p>
                          <p className="truncate text-[11px] text-ink-muted">
                            {oembedResult.authorName}
                          </p>
                        </div>
                      </div>
                    ) : null}

                    {oembedError ? (
                      <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-amber-700 dark:text-amber-300">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        {oembedError}
                      </p>
                    ) : null}
                  </div>

                  <div className="rounded-xl border border-line bg-panel-subtle/40 p-4">
                    <h3 className="font-display text-sm font-semibold text-ink">
                      Release Credits
                    </h3>
                    <div className="mt-3 space-y-2">
                      {release.credits.map((c) => (
                        <div
                          key={c.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-line bg-panel px-3 py-2"
                        >
                          <div className="min-w-0">
                            <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-faint">
                              {c.role}
                            </p>
                            <p className="text-xs font-medium text-ink">{c.name}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveCredit(c.id)}
                            className="rounded p-1.5 text-ink-faint hover:bg-panel-subtle hover:text-accent"
                            aria-label={`Remove ${c.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <form onSubmit={handleAddCredit} className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]">
                      <input
                        type="text"
                        value={newCreditRole}
                        onChange={(e) => setNewCreditRole(e.target.value)}
                        placeholder="Role (e.g. Colorist)"
                        className="h-9 rounded-lg border border-line bg-panel px-3 text-xs text-ink placeholder:text-ink-faint outline-none focus:border-line-strong"
                      />
                      <input
                        type="text"
                        value={newCreditName}
                        onChange={(e) => setNewCreditName(e.target.value)}
                        placeholder="Name"
                        className="h-9 rounded-lg border border-line bg-panel px-3 text-xs text-ink placeholder:text-ink-faint outline-none focus:border-line-strong"
                      />
                      <button
                        type="submit"
                        className="h-9 rounded-lg border border-line-strong bg-panel-subtle px-3.5 text-xs font-medium text-ink hover:bg-panel-hover"
                      >
                        Add
                      </button>
                    </form>
                  </div>
                </div>
              ) : null}

              {tab === 'edit' ? (
                <form onSubmit={handleSaveDetails} className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <label className="sm:col-span-2 block">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                        Title
                      </span>
                      <input
                        type="text"
                        value={draftTitle}
                        onChange={(e) => setDraftTitle(e.target.value)}
                        required
                        className="mt-1 h-9 w-full rounded-lg border border-line bg-panel-subtle/50 px-3 text-xs text-ink outline-none focus:border-line-strong"
                      />
                    </label>
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                        Catalog ID
                      </span>
                      <input
                        type="text"
                        value={draftCatalogId}
                        onChange={(e) => setDraftCatalogId(e.target.value)}
                        className="mt-1 h-9 w-full rounded-lg border border-line bg-panel-subtle/50 px-3 font-mono text-xs text-ink outline-none focus:border-line-strong"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                      Subtitle / One-Liner
                    </span>
                    <input
                      type="text"
                      value={draftSubtitle}
                      onChange={(e) => setDraftSubtitle(e.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-line bg-panel-subtle/50 px-3 text-xs text-ink outline-none focus:border-line-strong"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                        Format
                      </span>
                      <select
                        value={draftFormat}
                        onChange={(e) => setDraftFormat(e.target.value as ReleaseFormat)}
                        className="mt-1 h-9 w-full rounded-lg border border-line bg-panel px-2.5 text-xs text-ink outline-none focus:border-line-strong"
                      >
                        {(Object.keys(FORMAT_META) as ReleaseFormat[]).map((f) => (
                          <option key={f} value={f}>
                            {FORMAT_META[f].label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                        Release Date
                      </span>
                      <input
                        type="date"
                        value={draftDate}
                        onChange={(e) => setDraftDate(e.target.value)}
                        className="mt-1 h-9 w-full rounded-lg border border-line bg-panel-subtle/50 px-2.5 font-mono text-xs text-ink outline-none focus:border-line-strong"
                      />
                    </label>

                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                        Runtime
                      </span>
                      <input
                        type="text"
                        value={draftRuntime}
                        onChange={(e) => setDraftRuntime(e.target.value)}
                        placeholder="04:30"
                        className="mt-1 h-9 w-full rounded-lg border border-line bg-panel-subtle/50 px-3 font-mono text-xs text-ink outline-none focus:border-line-strong"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                        BPM
                      </span>
                      <input
                        type="number"
                        value={draftBpm}
                        onChange={(e) => setDraftBpm(e.target.value)}
                        className="mt-1 h-9 w-full rounded-lg border border-line bg-panel-subtle/50 px-3 font-mono text-xs text-ink outline-none focus:border-line-strong"
                      />
                    </label>
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                        Key
                      </span>
                      <input
                        type="text"
                        value={draftKey}
                        onChange={(e) => setDraftKey(e.target.value)}
                        placeholder="F minor"
                        className="mt-1 h-9 w-full rounded-lg border border-line bg-panel-subtle/50 px-3 text-xs text-ink outline-none focus:border-line-strong"
                      />
                    </label>
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                        Aspect
                      </span>
                      <input
                        type="text"
                        value={draftAspect}
                        onChange={(e) => setDraftAspect(e.target.value)}
                        placeholder="2.39:1"
                        className="mt-1 h-9 w-full rounded-lg border border-line bg-panel-subtle/50 px-3 text-xs text-ink outline-none focus:border-line-strong"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                      Logline / Concept
                    </span>
                    <textarea
                      rows={3}
                      value={draftLogline}
                      onChange={(e) => setDraftLogline(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-line bg-panel-subtle/50 p-3 text-xs leading-relaxed text-ink outline-none focus:border-line-strong"
                    />
                  </label>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                        Mood Tags (comma separated)
                      </span>
                      <input
                        type="text"
                        value={draftMoods}
                        onChange={(e) => setDraftMoods(e.target.value)}
                        className="mt-1 h-9 w-full rounded-lg border border-line bg-panel-subtle/50 px-3 text-xs text-ink outline-none focus:border-line-strong"
                      />
                    </label>
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                        AI Pipeline Tools
                      </span>
                      <input
                        type="text"
                        value={draftTools}
                        onChange={(e) => setDraftTools(e.target.value)}
                        className="mt-1 h-9 w-full rounded-lg border border-line bg-panel-subtle/50 px-3 text-xs text-ink outline-none focus:border-line-strong"
                      />
                    </label>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                        Cover Artwork
                      </span>
                      {detectedAccent ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel-subtle px-2 py-0.5 font-mono text-[10px] text-ink">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: detectedAccent }}
                          />
                          Auto {detectedAccent}
                        </span>
                      ) : null}
                    </div>

                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDraggingCover(true);
                      }}
                      onDragLeave={() => setDraggingCover(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDraggingCover(false);
                        void handleCoverUpload(e.dataTransfer.files?.[0]);
                      }}
                      onClick={() => coverFileRef.current?.click()}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          coverFileRef.current?.click();
                        }
                      }}
                      className={cn(
                        'mt-2 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed p-2.5 transition',
                        draggingCover
                          ? 'border-accent bg-accent/10'
                          : 'border-line-strong bg-panel-subtle/40 hover:bg-panel-subtle'
                      )}
                    >
                      <img
                        src={draftCover}
                        alt="Cover preview"
                        className="h-12 w-12 shrink-0 rounded-lg border border-line object-cover"
                      />
                      <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                        <UploadCloud className="h-3.5 w-3.5 text-accent" />
                        Drop image or click to replace cover &amp; auto-color
                      </span>
                      <input
                        ref={coverFileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          void handleCoverUpload(e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </div>

                    <div className="mt-2 grid grid-cols-6 gap-2">
                      {STUDIO_COVER_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setDraftCover(preset.url);
                            setDraftAccent(preset.accentColor);
                            setDetectedAccent(null);
                          }}
                          className={cn(
                            'overflow-hidden rounded-lg border transition',
                            draftCover === preset.url
                              ? 'border-accent ring-2 ring-accent/40'
                              : 'border-line opacity-75 hover:opacity-100'
                          )}
                          title={preset.label}
                        >
                          <img
                            src={preset.url}
                            alt={preset.label}
                            className="aspect-square w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={draftCover.startsWith('data:') ? '' : draftCover}
                      onChange={(e) => {
                        setDraftCover(e.target.value);
                        setDetectedAccent(null);
                      }}
                      placeholder={
                        draftCover.startsWith('data:')
                          ? 'Custom uploaded image ready'
                          : 'Or paste custom cover image URL…'
                      }
                      className="mt-2 h-9 w-full rounded-lg border border-line bg-panel-subtle/50 px-3 text-xs text-ink placeholder:text-ink-faint outline-none focus:border-line-strong"
                    />
                  </div>

                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                      Accent Glow
                    </span>
                    <div className="mt-2 flex items-center gap-2">
                      {ACCENT_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => setDraftAccent(hex)}
                          className={cn(
                            'h-6 w-6 rounded-full border-2 transition',
                            draftAccent === hex
                              ? 'scale-110 border-ink'
                              : 'border-transparent opacity-70'
                          )}
                          style={{ backgroundColor: hex }}
                          aria-label={`Select accent color ${hex}`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                    {!confirmDelete ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(true)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-600/25 bg-red-500/10 px-3 text-xs font-medium text-red-700 transition hover:bg-red-500/20 dark:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete Release
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteRelease(release.id);
                            onClose();
                          }}
                          className="h-9 rounded-lg bg-red-600 px-3 text-xs font-medium text-white hover:bg-red-700"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(false)}
                          className="h-9 rounded-lg border border-line px-3 text-xs text-ink-muted hover:bg-panel-subtle"
                        >
                          Cancel
                        </button>
                      </div>
                    )}

                    <button
                      type="submit"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-inverse-bg px-4 text-xs font-medium text-inverse-ink transition hover:opacity-90"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              ) : null}
            </div>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
