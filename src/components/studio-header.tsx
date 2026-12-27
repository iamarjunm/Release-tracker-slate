'use client';

import { Plus, Search, Settings2, Sun, Moon } from 'lucide-react';
import { useTheme } from '@/hooks/use-theme';

export function StudioHeader({
  totalCount,
  onOpenCommand,
  onOpenSettings,
  onOpenNew,
}: {
  totalCount: number;
  onOpenCommand: () => void;
  onOpenSettings: () => void;
  onOpenNew: () => void;
}) {
  const { theme, mounted, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/85 backdrop-blur-xl transition-colors duration-300">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand lockup */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-panel">
            <span className="h-2.5 w-2.5 rounded-full bg-accent" />
          </div>
          <div className="flex min-w-0 items-baseline gap-2.5">
            <span className="font-display text-lg font-semibold tracking-[0.14em] text-ink">
              SLATE
            </span>
            <span className="hidden h-3 w-px bg-line-strong sm:inline-block" />
            <span className="hidden truncate font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint sm:inline">
              Nocturne Labs · {totalCount} Catalog
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenCommand}
            className="flex h-9 items-center gap-2 rounded-lg border border-line bg-panel px-2.5 text-xs text-ink-muted transition hover:border-line-strong hover:text-ink sm:px-3"
            aria-label="Open command palette"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Jump to release…</span>
            <kbd className="hidden rounded border border-line bg-panel-subtle px-1.5 py-0.5 font-mono text-[10px] text-ink-faint md:inline">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-panel text-ink-muted transition hover:border-line-strong hover:text-ink"
            title={mounted && theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle color theme"
          >
            {mounted && theme === 'light' ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-panel text-ink-muted transition hover:border-line-strong hover:text-ink"
            title="Studio settings & backup"
            aria-label="Studio settings"
          >
            <Settings2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenNew}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3 text-xs font-medium text-white transition hover:opacity-90 active:scale-[0.98] sm:px-3.5"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            <span className="hidden sm:inline">New Release</span>
            <span className="sm:hidden">New</span>
          </button>
        </div>
      </div>
    </header>
  );
}
