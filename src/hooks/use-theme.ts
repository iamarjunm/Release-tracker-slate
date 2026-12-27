'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ThemeMode } from '@/types/release';
import { loadThemeFromStorage, saveThemeToStorage } from '@/lib/storage';

const THEME_EVENT = 'slate-theme-change';

function applyThemeClass(mode: ThemeMode) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', mode === 'dark');
  document.documentElement.style.colorScheme = mode;
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeMode>('dark');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const current: ThemeMode = document.documentElement.classList.contains('dark')
      ? 'dark'
      : loadThemeFromStorage();
    setThemeState(current);
    applyThemeClass(current);
    setMounted(true);

    const handleSync = (e: Event) => {
      const next = (e as CustomEvent<ThemeMode>).detail;
      if (next === 'dark' || next === 'light') {
        setThemeState(next);
      }
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'slate_theme_v1' && (e.newValue === 'dark' || e.newValue === 'light')) {
        setThemeState(e.newValue);
        applyThemeClass(e.newValue);
      }
    };

    window.addEventListener(THEME_EVENT, handleSync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(THEME_EVENT, handleSync);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    applyThemeClass(next);
    saveThemeToStorage(next);
    window.dispatchEvent(new CustomEvent<ThemeMode>(THEME_EVENT, { detail: next }));
  }, []);

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
    setTheme(next);
  }, [setTheme]);

  return { theme, mounted, setTheme, toggleTheme };
}
