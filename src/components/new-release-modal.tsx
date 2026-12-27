'use client';

import { useEffect, useRef, useState } from 'react';
import type { Release, ReleaseFormat, ReleaseStatus } from '@/types/release';
import { STUDIO_COVER_PRESETS, createDefaultChecklist } from '@/lib/seed-data';
import { compressImageFileToDataUrl } from '@/lib/color-extract';
import { FORMAT_META, STATUS_META, STATUS_ORDER, cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, UploadCloud, Sparkles } from 'lucide-react';

export function NewReleaseModal({
  open,
  suggestedCatalogId,
  onClose,
  onCreate,
}: {
  open: boolean;
  suggestedCatalogId: string;
  onClose: () => void;
  onCreate: (release: Omit<Release, 'id' | 'slug' | 'createdAt' | 'updatedAt'>) => void;
}) {
  const [title, setTitle] = useState('');
  const [catalogId, setCatalogId] = useState(suggestedCatalogId);
  const [format, setFormat] = useState<ReleaseFormat>('short-film');
  const [status, setStatus] = useState<ReleaseStatus>('concept');
  const [releaseDate, setReleaseDate] = useState('2027-01-29');
  const [runtime, setRuntime] = useState('04:20');
  const [subtitle, setSubtitle] = useState('');
  const [logline, setLogline] = useState('');
  const [moodInput, setMoodInput] = useState('Atmospheric, Nocturnal, Minimal');
  const [coverUrl, setCoverUrl] = useState(STUDIO_COVER_PRESETS[0].url);
  const [accentColor, setAccentColor] = useState(STUDIO_COVER_PRESETS[0].accentColor);
  const [detectedAccent, setDetectedAccent] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewPreset, setPreviewPreset] = useState<NonNullable<Release['previewPreset']>>(
    STUDIO_COVER_PRESETS[0].previewPreset
  );
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setCatalogId(suggestedCatalogId);
      setDetectedAccent(null);
    }
  }, [open, suggestedCatalogId]);

  async function handleFile(file: File | undefined) {
    if (!file || !file.type.startsWith('image/')) return;
    setUploading(true);
    try {
      const { dataUrl, accentColor: extracted } = await compressImageFileToDataUrl(file);
      setCoverUrl(dataUrl);
      setAccentColor(extracted);
      setDetectedAccent(extracted);
    } finally {
      setUploading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    onCreate({
      title: title.trim(),
      catalogId: catalogId.trim() || suggestedCatalogId,
      subtitle: subtitle.trim() || `${FORMAT_META[format].label} from Nocturne Labs.`,
      format,
      status,
      releaseDate,
      coverUrl: coverUrl.trim() || STUDIO_COVER_PRESETS[0].url,
      accentColor,
      runtime: runtime.trim() || '04:00',
      bpm: format === 'short-film' ? 76 : 96,
      musicalKey: 'D minor',
      aspectRatio:
        format === 'short-film' || format === 'music-video' ? '2.39:1 Cinema' : '1:1 Sleeve',
      logline:
        logline.trim() ||
        `A new ${FORMAT_META[format].label.toLowerCase()} exploring nocturnal space, texture, and sound.`,
      moodTags: moodInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      aiTools:
        format === 'short-film' || format === 'music-video'
          ? ['Veo 3', 'Runway Gen-4', 'DaVinci Resolve']
          : ['Suno v4.5', 'Ableton Live 12'],
      credits: [{ id: `cr-${Date.now()}`, role: 'Director / Producer', name: 'Nocturne Labs' }],
      links: {},
      checklist: createDefaultChecklist(format),
      previewPreset,
    });

    setTitle('');
    setSubtitle('');
    setLogline('');
    setDetectedAccent(null);
    onClose();
  }

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="relative z-10 max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-line-strong bg-panel p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:p-6"
          >
            <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
                  Studio Slate
                </p>
                <h2 className="mt-0.5 font-serif text-3xl leading-none text-ink">
                  New Release
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-panel-subtle text-ink-muted hover:border-line-strong hover:text-ink"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="sm:col-span-2 block">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                    Release Title *
                  </span>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Chrome Meridian"
                    className="mt-1 h-10 w-full rounded-lg border border-line bg-panel-subtle/50 px-3 text-sm text-ink placeholder:text-ink-faint outline-none focus:border-line-strong"
                  />
                </label>
                <label className="block">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                    Catalog ID
                  </span>
                  <input
                    type="text"
                    value={catalogId}
                    onChange={(e) => setCatalogId(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-line bg-panel-subtle/50 px-3 font-mono text-xs text-ink outline-none focus:border-line-strong"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <label className="col-span-2 block sm:col-span-1">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                    Format
                  </span>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value as ReleaseFormat)}
                    className="mt-1 h-9 w-full rounded-lg border border-line bg-panel px-2.5 text-xs text-ink outline-none focus:border-line-strong"
                  >
                    {(Object.keys(FORMAT_META) as ReleaseFormat[]).map((f) => (
                      <option key={f} value={f}>
                        {FORMAT_META[f].label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="col-span-2 block sm:col-span-1">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                    Status
                  </span>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ReleaseStatus)}
                    className="mt-1 h-9 w-full rounded-lg border border-line bg-panel px-2.5 text-xs text-ink outline-none focus:border-line-strong"
                  >
                    {STATUS_ORDER.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_META[s].label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                    Drop Date
                  </span>
                  <input
                    type="date"
                    value={releaseDate}
                    onChange={(e) => setReleaseDate(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-line bg-panel-subtle/50 px-2 font-mono text-[11px] text-ink outline-none focus:border-line-strong"
                  />
                </label>

                <label className="block">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                    Runtime
                  </span>
                  <input
                    type="text"
                    value={runtime}
                    onChange={(e) => setRuntime(e.target.value)}
                    placeholder="04:20"
                    className="mt-1 h-9 w-full rounded-lg border border-line bg-panel-subtle/50 px-3 font-mono text-xs text-ink outline-none focus:border-line-strong"
                  />
                </label>
              </div>

              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                  Short Subtitle
                </span>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="A one-line tagline for the release card & public page"
                  className="mt-1 h-9 w-full rounded-lg border border-line bg-panel-subtle/50 px-3 text-xs text-ink placeholder:text-ink-faint outline-none focus:border-line-strong"
                />
              </label>

              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                  Logline / Concept
                </span>
                <textarea
                  rows={2}
                  value={logline}
                  onChange={(e) => setLogline(e.target.value)}
                  placeholder="Describe the world, mood, or story…"
                  className="mt-1 w-full rounded-lg border border-line bg-panel-subtle/50 p-3 text-xs text-ink placeholder:text-ink-faint outline-none focus:border-line-strong"
                />
              </label>

              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                  Mood Tags (comma separated)
                </span>
                <input
                  type="text"
                  value={moodInput}
                  onChange={(e) => setMoodInput(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-line bg-panel-subtle/50 px-3 text-xs text-ink outline-none focus:border-line-strong"
                />
              </label>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                    Cover Art (Upload, Preset, or URL)
                  </span>
                  {detectedAccent ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel-subtle px-2 py-0.5 font-mono text-[10px] text-ink">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: detectedAccent }}
                      />
                      Auto Accent {detectedAccent}
                    </span>
                  ) : null}
                </div>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    void handleFile(e.dataTransfer.files?.[0]);
                  }}
                  onClick={() => fileRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileRef.current?.click();
                    }
                  }}
                  className={cn(
                    'mt-2 flex cursor-pointer items-center gap-3.5 rounded-xl border border-dashed p-3 transition',
                    dragging
                      ? 'border-accent bg-accent/10'
                      : 'border-line-strong bg-panel-subtle/40 hover:bg-panel-subtle'
                  )}
                >
                  <img
                    src={coverUrl}
                    alt="Cover preview"
                    className="h-14 w-14 shrink-0 rounded-lg border border-line object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-ink">
                      <UploadCloud className="h-3.5 w-3.5 text-accent" />
                      {uploading
                        ? 'Extracting dominant accent…'
                        : 'Drop cover image or click to upload'}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-ink-faint">
                      <Sparkles className="h-2.5 w-2.5" />
                      Automatically matches card &amp; stage glow color to your art
                    </p>
                  </div>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      void handleFile(e.target.files?.[0]);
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
                        setCoverUrl(preset.url);
                        setAccentColor(preset.accentColor);
                        setPreviewPreset(preset.previewPreset);
                        setDetectedAccent(null);
                      }}
                      className={cn(
                        'overflow-hidden rounded-lg border transition',
                        coverUrl === preset.url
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
                  value={coverUrl.startsWith('data:') ? '' : coverUrl}
                  onChange={(e) => {
                    setCoverUrl(e.target.value);
                    setDetectedAccent(null);
                  }}
                  placeholder={
                    coverUrl.startsWith('data:')
                      ? 'Uploaded custom image ready'
                      : 'Or paste custom image URL…'
                  }
                  className="mt-2 h-8 w-full rounded-lg border border-line bg-panel-subtle/50 px-3 text-[11px] text-ink placeholder:text-ink-faint outline-none focus:border-line-strong"
                />
              </div>

              <div className="mt-2 flex items-center justify-end gap-2 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-9 rounded-lg border border-line px-4 text-xs text-ink-muted hover:bg-panel-subtle"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-medium text-white transition hover:opacity-90"
                >
                  <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                  Add to Slate
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
