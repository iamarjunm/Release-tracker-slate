'use client';

import { useCallback, useEffect, useState } from 'react';
import type { PromoKit, Release, ReleaseStatus } from '@/types/release';
import { SEED_RELEASES } from '@/lib/seed-data';
import {
  loadReleasesFromStorage,
  saveReleasesToStorage,
} from '@/lib/storage';
import { slugify } from '@/lib/utils';

export function useReleases() {
  const [releases, setReleases] = useState<Release[]>(SEED_RELEASES);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setReleases(loadReleasesFromStorage());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveReleasesToStorage(releases);
  }, [releases, hydrated]);

  const addRelease = useCallback((newRelease: Omit<Release, 'id' | 'slug' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    let created: Release | null = null;
    setReleases((prev) => {
      const baseSlug = slugify(newRelease.title);
      const existingSlugs = new Set(prev.map((r) => r.slug));
      let uniqueSlug = baseSlug;
      let suffix = 2;
      while (existingSlugs.has(uniqueSlug)) {
        uniqueSlug = `${baseSlug}-${suffix}`;
        suffix += 1;
      }
      const item: Release = {
        ...newRelease,
        id: `rel-${Date.now()}`,
        slug: uniqueSlug,
        createdAt: now,
        updatedAt: now,
      };
      created = item;
      return [item, ...prev];
    });
    return created;
  }, []);

  const updateRelease = useCallback((id: string, patch: Partial<Release>) => {
    const now = new Date().toISOString();
    setReleases((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...patch, updatedAt: now } : r))
    );
  }, []);

  const updateStatus = useCallback((id: string, status: ReleaseStatus) => {
    const now = new Date().toISOString();
    setReleases((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status, updatedAt: now } : r))
    );
  }, []);

  const toggleChecklistItem = useCallback((releaseId: string, itemId: string) => {
    const now = new Date().toISOString();
    setReleases((prev) =>
      prev.map((r) => {
        if (r.id !== releaseId) return r;
        return {
          ...r,
          updatedAt: now,
          checklist: r.checklist.map((item) =>
            item.id === itemId ? { ...item, done: !item.done } : item
          ),
        };
      })
    );
  }, []);

  const savePromoKit = useCallback((releaseId: string, promoKit: PromoKit) => {
    const now = new Date().toISOString();
    setReleases((prev) =>
      prev.map((r) => (r.id === releaseId ? { ...r, promoKit, updatedAt: now } : r))
    );
  }, []);

  const deleteRelease = useCallback((id: string) => {
    setReleases((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const replaceAllReleases = useCallback((next: Release[]) => {
    setReleases(next);
  }, []);

  const resetDemoData = useCallback(() => {
    setReleases(SEED_RELEASES);
  }, []);

  return {
    releases,
    hydrated,
    addRelease,
    updateRelease,
    updateStatus,
    toggleChecklistItem,
    savePromoKit,
    deleteRelease,
    replaceAllReleases,
    resetDemoData,
  };
}
