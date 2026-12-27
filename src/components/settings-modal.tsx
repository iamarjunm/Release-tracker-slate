'use client';

import { useRef } from 'react';
import type { Release } from '@/types/release';
import { useTheme } from '@/hooks/use-theme';
import { validateImportedReleases } from '@/lib/storage';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Download, Upload, RotateCcw, Sun, Moon } from 'lucide-react';

export function SettingsModal({
  open,
  releases,
  onClose,
  onImportReleases,
  onResetDemo,
  onToast,
}: {
  open: boolean;
  releases: Release[];
  onClose: () => void;
  onImportReleases: (next: Release[]) => void;
  onResetDemo: () => void;
  onToast: (title: string, description?: string, tone?: 'default' | 'success' | 'error') => void;
}) {
  const { theme, setTheme } = useTheme();
  const fileRef = useRef<HTMLInputElement>(null);

  function handleExport() {
    const blob = new Blob([JSON.stringify(releases, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `slate-nocturne-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('Catalog exported', `${releases.length} releases saved as JSON`, 'success');
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const valid = validateImportedReleases(parsed);
        if (!valid) {
          onToast('Invalid backup file', 'Expected a SLATE JSON release array.', 'error');
          return;
        }
        onImportReleases(valid);
        onToast('Catalog imported', `Loaded ${valid.length} releases`, 'success');
        onClose();
      } catch {
        onToast('Import failed', 'Could not parse JSON file.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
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
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-line-strong bg-panel p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-line pb-3.5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint">
                  Preferences
                </p>
                <h2 className="mt-0.5 font-serif text-3xl leading-none text-ink">
                  Studio Settings
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-panel-subtle text-ink-muted transition hover:border-line-strong hover:text-ink"
                aria-label="Close settings"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Appearance — Dark & Light Mode */}
            <div className="mt-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
                Appearance
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg border text-xs font-medium transition ${
                    theme === 'dark'
                      ? 'border-inverse-bg bg-inverse-bg text-inverse-ink'
                      : 'border-line bg-panel-subtle text-ink-muted hover:border-line-strong hover:text-ink'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  Dark Mode
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg border text-xs font-medium transition ${
                    theme === 'light'
                      ? 'border-inverse-bg bg-inverse-bg text-inverse-ink'
                      : 'border-line bg-panel-subtle text-ink-muted hover:border-line-strong hover:text-ink'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                  Light Mode
                </button>
              </div>
              <p className="mt-2 text-[11px] text-ink-faint">
                Switch between the Obsidian Screening Room and Warm Archival Print themes.
              </p>
            </div>

            {/* Catalog Backup & Reset */}
            <div className="mt-5 border-t border-line pt-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
                Catalog Backup
              </p>
              <p className="mt-1 text-[11px] text-ink-muted">
                All releases and checklists are stored locally in your browser. Export a snapshot anytime.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleExport}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-panel-subtle text-xs font-medium text-ink transition hover:border-line-strong hover:bg-panel-hover"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export JSON
                </button>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-panel-subtle text-xs font-medium text-ink transition hover:border-line-strong hover:bg-panel-hover"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Import JSON
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  onResetDemo();
                  onToast('Demo catalog restored', 'Reset to Nocturne Labs default slate.', 'success');
                  onClose();
                }}
                className="mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-transparent text-xs font-medium text-ink-muted transition hover:border-accent/40 hover:text-accent"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo Slate
              </button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
