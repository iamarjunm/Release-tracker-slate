'use client';

import type {
  ReleaseFormat,
  ReleaseStatus,
  SortOption,
  TimeframeFilter,
  ViewMode,
} from '@/types/release';
import { FORMAT_META, STATUS_META, STATUS_ORDER, cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import {
  LayoutGrid,
  Table2,
  CalendarRange,
  Search,
  X,
  ChevronDown,
  RotateCcw,
} from 'lucide-react';

export function FilterBar({
  timeframe,
  onTimeframeChange,
  timeframeCounts,
  selectedStatus,
  onStatusChange,
  statusCounts,
  selectedFormat,
  onFormatChange,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  totalFiltered,
  hasActiveFilters,
  onResetFilters,
}: {
  timeframe: TimeframeFilter;
  onTimeframeChange: (v: TimeframeFilter) => void;
  timeframeCounts: Record<TimeframeFilter, number>;
  selectedStatus: ReleaseStatus | 'all';
  onStatusChange: (v: ReleaseStatus | 'all') => void;
  statusCounts: Record<ReleaseStatus | 'all', number>;
  selectedFormat: ReleaseFormat | 'all';
  onFormatChange: (v: ReleaseFormat | 'all') => void;
  searchQuery: string;
  onSearchChange: (v: string) => void;
  sortBy: SortOption;
  onSortChange: (v: SortOption) => void;
  viewMode: ViewMode;
  onViewModeChange: (v: ViewMode) => void;
  totalFiltered: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}) {
  const timeframes: Array<{ id: TimeframeFilter; label: string }> = [
    { id: 'all', label: 'All Slate' },
    { id: 'upcoming', label: 'Upcoming' },
    { id: 'past', label: 'Past' },
  ];

  const views: Array<{ id: ViewMode; label: string; icon: typeof LayoutGrid; keyHint: string }> = [
    { id: 'grid', label: 'Gallery', icon: LayoutGrid, keyHint: '1' },
    { id: 'table', label: 'Table', icon: Table2, keyHint: '2' },
    { id: 'timeline', label: 'Timeline', icon: CalendarRange, keyHint: '3' },
  ];

  return (
    <section className="flex flex-col border-y border-line">
      {/* Row 1: Editorial Underline Tabs + Search / Format / Sort / View */}
      <div className="flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:justify-between lg:py-0">
        {/* Underline Timeframe Tabs */}
        <div className="flex items-center justify-between gap-3 border-b border-line pb-2.5 lg:border-b-0 lg:pb-0">
          <nav className="flex items-center gap-5 sm:gap-6" aria-label="Timeframe filter">
            {timeframes.map((tf) => {
              const active = timeframe === tf.id;
              return (
                <button
                  key={tf.id}
                  type="button"
                  onClick={() => onTimeframeChange(tf.id)}
                  className={cn(
                    'relative inline-flex items-baseline gap-1.5 py-1 text-[13px] font-medium transition-colors whitespace-nowrap lg:py-4',
                    active ? 'text-ink' : 'text-ink-faint hover:text-ink-muted'
                  )}
                >
                  <span>{tf.label}</span>
                  <span
                    className={cn(
                      'font-mono text-[10px] tabular-nums',
                      active ? 'text-ink-muted' : 'text-ink-faint/70'
                    )}
                  >
                    {timeframeCounts[tf.id]}
                  </span>
                  {active ? (
                    <motion.span
                      layoutId="timeframe-underline"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-x-0 -bottom-[11px] h-[2px] rounded-full bg-ink lg:bottom-0"
                    />
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Compact mobile count / Reset */}
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <span className="font-mono text-[10px] tabular-nums uppercase tracking-[0.1em] text-ink-faint">
              {totalFiltered} {totalFiltered === 1 ? 'item' : 'items'}
            </span>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-accent transition hover:opacity-80"
              >
                <RotateCcw className="h-2.5 w-2.5" />
                Reset
              </button>
            ) : null}
          </div>
        </div>

        {/* Right Controls — consistent h-8 hairline geometry across breakpoints */}
        <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap lg:py-2.5">
          {/* Search Input */}
          <div className="relative w-full sm:w-52 sm:flex-none">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter by title, ID, mood…"
              className="h-8 w-full rounded-md border border-line bg-panel pl-8 pr-7 text-xs text-ink placeholder:text-ink-faint outline-none transition focus:border-line-strong"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-faint hover:text-ink"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          {/* Format Select (custom appearance for uniform vertical centering) */}
          <div className="relative min-w-[128px] flex-1 sm:flex-none">
            <select
              value={selectedFormat}
              onChange={(e) => onFormatChange(e.target.value as ReleaseFormat | 'all')}
              className="h-8 w-full cursor-pointer appearance-none whitespace-nowrap rounded-md border border-line bg-panel pl-2.5 pr-7 text-xs leading-none text-ink outline-none transition hover:border-line-strong focus:border-line-strong"
              aria-label="Filter by format"
            >
              <option value="all">All Formats</option>
              {(Object.keys(FORMAT_META) as ReleaseFormat[]).map((fmt) => (
                <option key={fmt} value={fmt}>
                  {FORMAT_META[fmt].label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
          </div>

          {/* Sort Select */}
          <div className="relative min-w-[128px] flex-1 sm:flex-none">
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="h-8 w-full cursor-pointer appearance-none whitespace-nowrap rounded-md border border-line bg-panel pl-2.5 pr-7 text-xs leading-none text-ink outline-none transition hover:border-line-strong focus:border-line-strong"
              aria-label="Sort releases"
            >
              <option value="date-asc">Soonest First</option>
              <option value="date-desc">Latest First</option>
              <option value="readiness-desc">Readiness ↓</option>
              <option value="title-asc">Title A–Z</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
          </div>

          {/* View Switcher — clean high-contrast segmented group */}
          <div className="flex h-8 shrink-0 items-center rounded-md border border-line bg-panel p-0.5">
            {views.map(({ id, label, icon: Icon, keyHint }) => {
              const active = viewMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onViewModeChange(id)}
                  title={`${label} view (${keyHint})`}
                  aria-label={`${label} view`}
                  className={cn(
                    'inline-flex h-full items-center gap-1.5 rounded-[4px] px-2 text-[11px] font-medium transition-colors',
                    active
                      ? 'bg-inverse-bg text-inverse-ink'
                      : 'text-ink-faint hover:text-ink'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden xl:inline">{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 2: Restrained Monochrome Status Rail */}
      <div className="flex items-center justify-between gap-4 border-t border-line py-2.5">
        <div className="no-scrollbar flex min-w-0 items-center gap-1.5 overflow-x-auto">
          <button
            type="button"
            onClick={() => onStatusChange('all')}
            className={cn(
              'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[11px] font-medium transition-colors whitespace-nowrap',
              selectedStatus === 'all'
                ? 'border-inverse-bg bg-inverse-bg text-inverse-ink'
                : 'border-line bg-transparent text-ink-muted hover:border-line-strong hover:text-ink'
            )}
          >
            All Status
            <span
              className={cn(
                'font-mono text-[10px] tabular-nums',
                selectedStatus === 'all' ? 'opacity-70' : 'text-ink-faint'
              )}
            >
              {statusCounts.all}
            </span>
          </button>

          {STATUS_ORDER.map((status) => {
            const meta = STATUS_META[status];
            const active = selectedStatus === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => onStatusChange(status)}
                className={cn(
                  'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[11px] font-medium transition-colors whitespace-nowrap',
                  active
                    ? 'border-inverse-bg bg-inverse-bg text-inverse-ink'
                    : 'border-line bg-transparent text-ink-muted hover:border-line-strong hover:text-ink'
                )}
              >
                <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', meta.dot)} />
                {meta.label}
                <span
                  className={cn(
                    'font-mono text-[10px] tabular-nums',
                    active ? 'opacity-70' : 'text-ink-faint'
                  )}
                >
                  {statusCounts[status]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint tabular-nums">
            Showing {totalFiltered} {totalFiltered === 1 ? 'release' : 'releases'}
          </span>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-accent transition hover:opacity-80"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
