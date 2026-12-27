'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  Release,
  ReleaseFormat,
  ReleaseStatus,
  SortOption,
  TimeframeFilter,
  ToastMessage,
  ViewMode,
} from '@/types/release';
import { useReleases } from '@/hooks/use-releases';
import { useTheme } from '@/hooks/use-theme';
import {
  FORMAT_META,
  STATUS_META,
  calculateReadiness,
  getNextCatalogId,
  isUpcomingRelease,
  parseLocalDate,
} from '@/lib/utils';
import { getDashboardAudioPlayer } from '@/lib/web-audio-preview';
import { AmbientStage } from '@/components/ui/ambient-stage';
import { CelebrationBurst, type BurstEvent } from '@/components/ui/celebration-burst';
import { StudioHeader } from '@/components/studio-header';
import { HeroSpotlight } from '@/components/hero-spotlight';
import { FilterBar } from '@/components/filter-bar';
import { ReleaseGrid } from '@/components/release-grid';
import { ReleaseTable } from '@/components/release-table';
import { ReleaseTimeline } from '@/components/release-timeline';
import { ReleaseInspector } from '@/components/release-inspector';
import { NewReleaseModal } from '@/components/new-release-modal';
import { CommandPalette } from '@/components/command-palette';
import { SettingsModal } from '@/components/settings-modal';
import { ToastContainer } from '@/components/ui/toast-container';
import { Disc3 } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export function StudioDashboard() {
  const {
    releases,
    addRelease,
    updateRelease,
    updateStatus,
    toggleChecklistItem,
    savePromoKit,
    deleteRelease,
    replaceAllReleases,
    resetDemoData,
  } = useReleases();
  const { toggleTheme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [nowMs, setNowMs] = useState(0);
  useEffect(() => {
    setNowMs(Date.now());
    setMounted(true);
  }, []);

  // View & Filters
  const [timeframe, setTimeframe] = useState<TimeframeFilter>('all');
  const [selectedStatus, setSelectedStatus] = useState<ReleaseStatus | 'all'>('all');
  const [selectedFormat, setSelectedFormat] = useState<ReleaseFormat | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('date-asc');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  // Reactive Ambient Stage & Celebrations
  const [hoveredAccent, setHoveredAccent] = useState<string | null>(null);
  const [burstEvent, setBurstEvent] = useState<BurstEvent | null>(null);

  // Shared inline audio preview controller (zero 60fps React re-renders)
  const [playingReleaseId, setPlayingReleaseId] = useState<string | null>(null);
  const dashboardPlayer = useMemo(
    () => (typeof window !== 'undefined' ? getDashboardAudioPlayer() : null),
    []
  );

  useEffect(() => {
    const player = getDashboardAudioPlayer();
    const unsub = player.subscribe((state) => {
      if (!state.playing) {
        setPlayingReleaseId((prev) => (prev !== null ? null : prev));
      }
    });
    return () => {
      unsub();
      player.pause();
    };
  }, []);

  const handleToggleAudio = useCallback(
    (release: Release) => {
      const player = getDashboardAudioPlayer();
      if (playingReleaseId === release.id && player.isPlaying()) {
        player.pause();
        setPlayingReleaseId(null);
        return;
      }
      player.pause();
      player.configure(release.previewPreset || 'noir', release.bpm || 76);
      setPlayingReleaseId(release.id);
      player.play();
    },
    [playingReleaseId]
  );

  // Drawers / Modals
  const [activeReleaseId, setActiveReleaseId] = useState<string | null>(null);
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const pushToast = useCallback(
    (title: string, description?: string, tone: ToastMessage['tone'] = 'default') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Keyboard shortcuts (⌘K / Ctrl+K, /, N, T, 1/2/3, Esc)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((o) => !o);
        return;
      }

      if (e.key === 'Escape') {
        if (commandOpen) setCommandOpen(false);
        else if (newModalOpen) setNewModalOpen(false);
        else if (settingsOpen) setSettingsOpen(false);
        else if (activeReleaseId) setActiveReleaseId(null);
        return;
      }

      if (inInput) return;

      if (e.key === '/') {
        e.preventDefault();
        setCommandOpen(true);
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setNewModalOpen(true);
      } else if (e.key.toLowerCase() === 't') {
        toggleTheme();
      } else if (e.key === '1') {
        setViewMode('grid');
      } else if (e.key === '2') {
        setViewMode('table');
      } else if (e.key === '3') {
        setViewMode('timeline');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commandOpen, newModalOpen, settingsOpen, activeReleaseId, toggleTheme]);

  const stats = useMemo(() => {
    const refMs = nowMs || new Date('2026-12-25T12:00:00Z').getTime();
    const upcoming = releases
      .filter((r) => isUpcomingRelease(r, refMs))
      .sort((a, b) => parseLocalDate(a.releaseDate).getTime() - parseLocalDate(b.releaseDate).getTime());

    const released = releases
      .filter((r) => r.status === 'released')
      .sort((a, b) => parseLocalDate(b.releaseDate).getTime() - parseLocalDate(a.releaseDate).getTime());

    const upcomingFilmCount = upcoming.filter((r) => FORMAT_META[r.format].kind === 'film').length;
    const upcomingMusicCount = upcoming.length - upcomingFilmCount;

    const totalChecklistItems = releases.reduce((acc, r) => acc + r.checklist.length, 0);
    const totalChecklistDone = releases.reduce(
      (acc, r) => acc + r.checklist.filter((c) => c.done).length,
      0
    );
    const avgReadiness =
      releases.length > 0
        ? Math.round(
            releases.reduce((acc, r) => acc + calculateReadiness(r.checklist), 0) /
              releases.length
          )
        : 0;

    return {
      nextRelease: upcoming[0] || releases[0] || null,
      upcomingCount: upcoming.length,
      upcomingFilmCount,
      upcomingMusicCount,
      releasedCount: released.length,
      latestReleasedTitle: released[0]?.title || null,
      avgReadiness,
      totalChecklistDone,
      totalChecklistItems,
    };
  }, [releases, nowMs]);

  const timeframeCounts = useMemo(() => {
    const refMs = nowMs || new Date('2026-12-25T12:00:00Z').getTime();
    const upcomingCount = releases.filter((r) => isUpcomingRelease(r, refMs)).length;
    return {
      all: releases.length,
      upcoming: upcomingCount,
      past: releases.length - upcomingCount,
    };
  }, [releases, nowMs]);

  const statusCounts = useMemo(() => {
    const counts: Record<ReleaseStatus | 'all', number> = {
      all: releases.length,
      concept: 0,
      'in-production': 0,
      mastering: 0,
      scheduled: 0,
      released: 0,
    };
    for (const r of releases) {
      counts[r.status] += 1;
    }
    return counts;
  }, [releases]);

  const filteredReleases = useMemo(() => {
    const refMs = nowMs || new Date('2026-12-25T12:00:00Z').getTime();
    const q = searchQuery.trim().toLowerCase();

    const list = releases.filter((r) => {
      if (timeframe === 'upcoming' && !isUpcomingRelease(r, refMs)) return false;
      if (timeframe === 'past' && isUpcomingRelease(r, refMs)) return false;
      if (selectedStatus !== 'all' && r.status !== selectedStatus) return false;
      if (selectedFormat !== 'all' && r.format !== selectedFormat) return false;
      if (q) {
        const hay = [
          r.title,
          r.catalogId,
          r.subtitle || '',
          r.logline,
          ...r.moodTags,
          ...r.aiTools,
          ...r.credits.map((c) => c.name),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'date-asc') {
        return parseLocalDate(a.releaseDate).getTime() - parseLocalDate(b.releaseDate).getTime();
      }
      if (sortBy === 'date-desc') {
        return parseLocalDate(b.releaseDate).getTime() - parseLocalDate(a.releaseDate).getTime();
      }
      if (sortBy === 'readiness-desc') {
        return calculateReadiness(b.checklist) - calculateReadiness(a.checklist);
      }
      return a.title.localeCompare(b.title);
    });
  }, [releases, timeframe, selectedStatus, selectedFormat, searchQuery, sortBy, nowMs]);

  const activeRelease = useMemo(
    () => releases.find((r) => r.id === activeReleaseId) || null,
    [releases, activeReleaseId]
  );

  const hasActiveFilters =
    timeframe !== 'all' ||
    selectedStatus !== 'all' ||
    selectedFormat !== 'all' ||
    searchQuery.trim().length > 0;

  const handleResetFilters = useCallback(() => {
    setTimeframe('all');
    setSelectedStatus('all');
    setSelectedFormat('all');
    setSearchQuery('');
  }, []);

  const handleQuickStatusChange = useCallback(
    (id: string, status: ReleaseStatus) => {
      const item = releases.find((r) => r.id === id);
      updateStatus(id, status);
      if (status === 'released' && item?.status !== 'released') {
        setBurstEvent({ id: Date.now(), color: item?.accentColor || '#10B981' });
      }
      pushToast(
        `Status → ${STATUS_META[status].label}`,
        item ? item.title : undefined,
        'success'
      );
    },
    [updateStatus, releases, pushToast]
  );

  const handleToggleChecklist = useCallback(
    (releaseId: string, itemId: string) => {
      const target = releases.find((r) => r.id === releaseId);
      if (target) {
        const before = calculateReadiness(target.checklist);
        const nextChecklist = target.checklist.map((c) =>
          c.id === itemId ? { ...c, done: !c.done } : c
        );
        const after = calculateReadiness(nextChecklist);
        if (before < 100 && after === 100) {
          setBurstEvent({ id: Date.now(), color: target.accentColor });
          pushToast('Launch ready · 100%', `${target.title} deliverables locked.`, 'success');
        }
      }
      toggleChecklistItem(releaseId, itemId);
    },
    [releases, toggleChecklistItem, pushToast]
  );

  const handleCreateRelease = useCallback(
    (draft: Omit<Release, 'id' | 'slug' | 'createdAt' | 'updatedAt'>) => {
      const created = addRelease(draft);
      pushToast('Release added to slate', draft.title, 'success');
      if (created) {
        setActiveReleaseId((created as Release).id);
      }
    },
    [addRelease, pushToast]
  );

  const handleDeleteRelease = useCallback(
    (id: string) => {
      const target = releases.find((r) => r.id === id);
      if (playingReleaseId === id) {
        getDashboardAudioPlayer().pause();
        setPlayingReleaseId(null);
      }
      deleteRelease(id);
      pushToast('Release removed', target?.title);
    },
    [releases, deleteRelease, playingReleaseId, pushToast]
  );

  const stageAccent =
    hoveredAccent ||
    activeRelease?.accentColor ||
    stats.nextRelease?.accentColor ||
    '#FF5436';

  if (!mounted) {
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

  return (
    <div className="relative min-h-screen bg-canvas text-ink transition-colors duration-300">
      <AmbientStage accentColor={stageAccent} />
      <CelebrationBurst burst={burstEvent} />

      <div className="relative z-10">
        <StudioHeader
          totalCount={releases.length}
          onOpenCommand={() => setCommandOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenNew={() => setNewModalOpen(true)}
        />

        <main className="mx-auto flex max-w-[1400px] flex-col gap-6 px-4 pb-16 pt-5 sm:px-6 lg:px-8">
          <HeroSpotlight
            nextRelease={stats.nextRelease}
            upcomingCount={stats.upcomingCount}
            upcomingFilmCount={stats.upcomingFilmCount}
            upcomingMusicCount={stats.upcomingMusicCount}
            releasedCount={stats.releasedCount}
            latestReleasedTitle={stats.latestReleasedTitle}
            avgReadiness={stats.avgReadiness}
            totalChecklistDone={stats.totalChecklistDone}
            totalChecklistItems={stats.totalChecklistItems}
            playingReleaseId={playingReleaseId}
            audioPlayer={dashboardPlayer}
            onToggleAudio={handleToggleAudio}
            onInspect={(r) => setActiveReleaseId(r.id)}
          />

          <FilterBar
            timeframe={timeframe}
            onTimeframeChange={setTimeframe}
            timeframeCounts={timeframeCounts}
            selectedStatus={selectedStatus}
            onStatusChange={setSelectedStatus}
            statusCounts={statusCounts}
            selectedFormat={selectedFormat}
            onFormatChange={setSelectedFormat}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            sortBy={sortBy}
            onSortChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            totalFiltered={filteredReleases.length}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
          />

          <AnimatePresence mode="wait">
            {filteredReleases.length === 0 ? (
              <motion.div
                key="empty-state"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-panel/60 px-6 py-16 text-center"
              >
                <Disc3 className="h-8 w-8 text-ink-faint" />
                <h2 className="mt-3 font-serif text-3xl text-ink">No releases match this filter</h2>
                <p className="mt-1 max-w-sm text-xs text-ink-muted">
                  Try loosening your search query, status pill, or format filter — or add a new release to the slate.
                </p>
                <div className="mt-5 flex items-center gap-2">
                  {hasActiveFilters ? (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="h-9 rounded-lg border border-line-strong bg-panel-subtle px-4 text-xs font-medium text-ink hover:bg-panel-hover"
                    >
                      Reset Filters
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setNewModalOpen(true)}
                    className="h-9 rounded-lg bg-accent px-4 text-xs font-medium text-white hover:opacity-90"
                  >
                    + New Release
                  </button>
                </div>
              </motion.div>
            ) : viewMode === 'grid' ? (
              <motion.div
                key="view-grid"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <ReleaseGrid
                  releases={filteredReleases}
                  nowMs={nowMs}
                  playingReleaseId={playingReleaseId}
                  onToggleAudio={handleToggleAudio}
                  onHoverAccent={setHoveredAccent}
                  onInspect={(r) => setActiveReleaseId(r.id)}
                  onStatusChange={handleQuickStatusChange}
                />
              </motion.div>
            ) : viewMode === 'table' ? (
              <motion.div
                key="view-table"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <ReleaseTable
                  releases={filteredReleases}
                  nowMs={nowMs}
                  onHoverAccent={setHoveredAccent}
                  onInspect={(r) => setActiveReleaseId(r.id)}
                  onStatusChange={handleQuickStatusChange}
                />
              </motion.div>
            ) : (
              <motion.div
                key="view-timeline"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <ReleaseTimeline
                  releases={filteredReleases}
                  nowMs={nowMs}
                  onHoverAccent={setHoveredAccent}
                  onInspect={(r) => setActiveReleaseId(r.id)}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <footer className="mt-4 flex flex-col items-center justify-between gap-2 border-t border-line pt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint sm:flex-row">
            <span>SLATE · Nocturne Labs Release Control</span>
            <span className="hidden sm:inline">Shortcuts: ⌘K Search · N New · T Theme · 1/2/3 Views</span>
          </footer>
        </main>
      </div>

      <ReleaseInspector
        release={activeRelease}
        onClose={() => setActiveReleaseId(null)}
        onUpdateRelease={updateRelease}
        onUpdateStatus={handleQuickStatusChange}
        onToggleChecklist={handleToggleChecklist}
        onSavePromoKit={savePromoKit}
        onDeleteRelease={handleDeleteRelease}
        onToast={pushToast}
      />

      <NewReleaseModal
        open={newModalOpen}
        suggestedCatalogId={getNextCatalogId(releases)}
        onClose={() => setNewModalOpen(false)}
        onCreate={handleCreateRelease}
      />

      <CommandPalette
        open={commandOpen}
        releases={releases}
        onClose={() => setCommandOpen(false)}
        onSelectRelease={(r) => setActiveReleaseId(r.id)}
        onSwitchView={setViewMode}
        onOpenNew={() => setNewModalOpen(true)}
      />

      <SettingsModal
        open={settingsOpen}
        releases={releases}
        onClose={() => setSettingsOpen(false)}
        onImportReleases={replaceAllReleases}
        onResetDemo={resetDemoData}
        onToast={pushToast}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
