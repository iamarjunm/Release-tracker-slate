'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Release, ViewMode } from '@/types/release';
import { STATUS_META } from '@/lib/utils';
import { useTheme } from '@/hooks/use-theme';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  Plus,
  LayoutGrid,
  Table2,
  CalendarRange,
  ArrowRight,
  Sun,
  Moon,
} from 'lucide-react';

export function CommandPalette({
  open,
  releases,
  onClose,
  onSelectRelease,
  onSwitchView,
  onOpenNew,
}: {
  open: boolean;
  releases: Release[];
  onClose: () => void;
  onSelectRelease: (release: Release) => void;
  onSwitchView: (mode: ViewMode) => void;
  onOpenNew: () => void;
}) {
  const [query, setQuery] = useState('');
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  const matchingReleases = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return releases.slice(0, 6);
    return releases.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.catalogId.toLowerCase().includes(q) ||
        r.moodTags.some((t) => t.toLowerCase().includes(q)) ||
        r.format.toLowerCase().includes(q)
    );
  }, [releases, query]);

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-line-strong bg-panel shadow-2xl"
          >
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              <Search className="h-4 w-4 text-ink-faint" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search releases, catalog ID, or action…"
                className="w-full bg-transparent text-sm text-ink placeholder:text-ink-faint outline-none"
              />
              <kbd className="rounded border border-line bg-panel-subtle px-1.5 py-0.5 font-mono text-[10px] text-ink-faint">
                ESC
              </kbd>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-2">
              <p className="px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
                Quick Actions
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenNew();
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-ink transition hover:bg-panel-subtle"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Plus className="h-3.5 w-3.5 text-accent" />
                  Create New Release
                </span>
                <kbd className="font-mono text-[10px] text-ink-faint">N</kbd>
              </button>

              <button
                type="button"
                onClick={() => {
                  toggleTheme();
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-ink-muted transition hover:bg-panel-subtle hover:text-ink"
              >
                <span className="inline-flex items-center gap-2.5">
                  {theme === 'dark' ? (
                    <Sun className="h-3.5 w-3.5 text-ink-faint" />
                  ) : (
                    <Moon className="h-3.5 w-3.5 text-ink-faint" />
                  )}
                  Switch to {theme === 'dark' ? 'Light' : 'Dark'} Mode
                </span>
                <kbd className="font-mono text-[10px] text-ink-faint">T</kbd>
              </button>

              {(
                [
                  { id: 'grid', label: 'Switch to Gallery View', icon: LayoutGrid, key: '1' },
                  { id: 'table', label: 'Switch to Table View', icon: Table2, key: '2' },
                  { id: 'timeline', label: 'Switch to Timeline View', icon: CalendarRange, key: '3' },
                ] as const
              ).map((v) => {
                const Icon = v.icon;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      onSwitchView(v.id);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-ink-muted transition hover:bg-panel-subtle hover:text-ink"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="h-3.5 w-3.5 text-ink-faint" />
                      {v.label}
                    </span>
                    <kbd className="font-mono text-[10px] text-ink-faint">{v.key}</kbd>
                  </button>
                );
              })}

              <p className="mt-2 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
                Releases
              </p>
              {matchingReleases.length > 0 ? (
                matchingReleases.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      onSelectRelease(r);
                      onClose();
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition hover:bg-panel-subtle"
                  >
                    <img
                      src={r.coverUrl}
                      alt={r.title}
                      className="h-8 w-8 shrink-0 rounded-md border border-line object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-ink">{r.title}</p>
                      <p className="font-mono text-[10px] text-ink-faint">
                        {r.catalogId} · {STATUS_META[r.status].label}
                      </p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-ink-faint" />
                  </button>
                ))
              ) : (
                <p className="px-2.5 py-4 text-center text-xs text-ink-faint">
                  No releases match &ldquo;{query}&rdquo;.
                </p>
              )}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
