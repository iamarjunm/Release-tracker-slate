import type { Release, ThemeMode } from '@/types/release';
import { SEED_RELEASES } from '@/lib/seed-data';

const RELEASES_STORAGE_KEY = 'slate_studio_releases_v1';
const THEME_STORAGE_KEY = 'slate_theme_v1';

function sanitizeSeedPlaceholderLinks(list: Release[]): Release[] {
  const dummyYouTube = 'aqz-KE-bpKQ';
  const dummyVimeo = 'vimeo.com/76979871';
  const dummyHomepages = new Set([
    'https://open.spotify.com/',
    'https://open.spotify.com',
    'https://music.apple.com/',
    'https://music.apple.com',
    'https://www.youtube.com/',
    'https://www.youtube.com',
  ]);

  return list.map((r) => {
    if (!r.id.startsWith('rel-') || !r.links) return r;
    const nextLinks = { ...r.links };
    let changed = false;

    if (
      nextLinks.youtube &&
      (nextLinks.youtube.includes(dummyYouTube) || dummyHomepages.has(nextLinks.youtube))
    ) {
      delete nextLinks.youtube;
      changed = true;
    }
    if (nextLinks.vimeo && nextLinks.vimeo.includes(dummyVimeo)) {
      delete nextLinks.vimeo;
      changed = true;
    }
    if (nextLinks.spotify && dummyHomepages.has(nextLinks.spotify)) {
      delete nextLinks.spotify;
      changed = true;
    }
    if (nextLinks.appleMusic && dummyHomepages.has(nextLinks.appleMusic)) {
      delete nextLinks.appleMusic;
      changed = true;
    }

    return changed ? { ...r, links: nextLinks } : r;
  });
}

export function loadReleasesFromStorage(): Release[] {
  if (typeof window === 'undefined') return SEED_RELEASES;
  try {
    const raw = window.localStorage.getItem(RELEASES_STORAGE_KEY);
    if (!raw) return SEED_RELEASES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return SEED_RELEASES;
    return sanitizeSeedPlaceholderLinks(parsed as Release[]);
  } catch {
    return SEED_RELEASES;
  }
}

export function saveReleasesToStorage(releases: Release[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RELEASES_STORAGE_KEY, JSON.stringify(releases));
  } catch {
    // Ignore quota / privacy mode errors gracefully
  }
}

export function loadThemeFromStorage(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return raw === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveThemeToStorage(theme: ThemeMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

export function validateImportedReleases(json: unknown): Release[] | null {
  if (!Array.isArray(json) || json.length === 0) return null;
  const valid = json.every(
    (item) =>
      item &&
      typeof item === 'object' &&
      typeof (item as Release).id === 'string' &&
      typeof (item as Release).title === 'string' &&
      typeof (item as Release).slug === 'string' &&
      typeof (item as Release).releaseDate === 'string' &&
      Array.isArray((item as Release).checklist)
  );
  return valid ? (json as Release[]) : null;
}

/** Encode a release object into a URL-safe base64url string for portable /r/[slug]?data=... share links */
export function encodeSharePayload(release: Release): string {
  const compact: Release = {
    ...release,
    promoKit: undefined,
  };
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Decode a portable share link payload safely */
export function decodeSharePayload(encoded: string): Release | null {
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + '='.repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = JSON.parse(new TextDecoder().decode(bytes)) as Release;
    if (
      !json ||
      typeof json.id !== 'string' ||
      typeof json.title !== 'string' ||
      typeof json.releaseDate !== 'string'
    ) {
      return null;
    }
    return json;
  } catch {
    return null;
  }
}
