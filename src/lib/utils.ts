import type { ChecklistItem, Release, ReleaseFormat, ReleaseStatus } from '@/types/release';

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export const STATUS_ORDER: ReleaseStatus[] = [
  'concept',
  'in-production',
  'mastering',
  'scheduled',
  'released',
];

export const STATUS_META: Record<
  ReleaseStatus,
  {
    label: string;
    shortLabel: string;
    dot: string;
    text: string;
    bg: string;
    border: string;
    description: string;
  }
> = {
  concept: {
    label: 'Concept',
    shortLabel: 'Concept',
    dot: 'bg-zinc-500 dark:bg-zinc-400',
    text: 'text-zinc-700 dark:text-zinc-300',
    bg: 'bg-zinc-500/10',
    border: 'border-zinc-500/25',
    description: 'Treatment, moodboard & early prompts',
  },
  'in-production': {
    label: 'In Production',
    shortLabel: 'In Prod',
    dot: 'bg-sky-500 dark:bg-sky-400',
    text: 'text-sky-700 dark:text-sky-300',
    bg: 'bg-sky-500/10',
    border: 'border-sky-600/25 dark:border-sky-400/25',
    description: 'Active visual / audio generation',
  },
  mastering: {
    label: 'Mastering',
    shortLabel: 'Mastering',
    dot: 'bg-amber-500 dark:bg-amber-400',
    text: 'text-amber-800 dark:text-amber-300',
    bg: 'bg-amber-500/10',
    border: 'border-amber-600/25 dark:border-amber-400/25',
    description: 'Final grade, mix, stems & sleeve QC',
  },
  scheduled: {
    label: 'Scheduled',
    shortLabel: 'Scheduled',
    dot: 'bg-violet-500 dark:bg-violet-400',
    text: 'text-violet-700 dark:text-violet-300',
    bg: 'bg-violet-500/10',
    border: 'border-violet-600/25 dark:border-violet-400/25',
    description: 'Delivered to platforms, awaiting drop',
  },
  released: {
    label: 'Released',
    shortLabel: 'Released',
    dot: 'bg-emerald-500 dark:bg-emerald-400',
    text: 'text-emerald-700 dark:text-emerald-300',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-600/25 dark:border-emerald-400/25',
    description: 'Live across catalog & channels',
  },
};

export const FORMAT_META: Record<
  ReleaseFormat,
  {
    label: string;
    shortLabel: string;
    kind: 'film' | 'music';
  }
> = {
  'short-film': { label: 'Short Film', shortLabel: 'Film', kind: 'film' },
  'music-video': { label: 'Music Video', shortLabel: 'Video', kind: 'film' },
  single: { label: 'Single', shortLabel: 'Single', kind: 'music' },
  ep: { label: 'EP', shortLabel: 'EP', kind: 'music' },
  album: { label: 'Album', shortLabel: 'Album', kind: 'music' },
};

export function calculateReadiness(checklist: ChecklistItem[]): number {
  if (!checklist.length) return 100;
  const done = checklist.reduce((acc, item) => acc + (item.done ? 1 : 0), 0);
  return Math.round((done / checklist.length) * 100);
}

export function getChecklistProgress(checklist: ChecklistItem[]): {
  done: number;
  total: number;
  percent: number;
} {
  const total = checklist.length;
  const done = checklist.reduce((acc, item) => acc + (item.done ? 1 : 0), 0);
  const percent = total === 0 ? 100 : Math.round((done / total) * 100);
  return { done, total, percent };
}

export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

export function formatReleaseDate(
  dateStr: string,
  options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }
): string {
  const date = parseLocalDate(dateStr);
  return date.toLocaleDateString('en-US', options);
}

export function formatMonthYear(dateStr: string): string {
  const date = parseLocalDate(dateStr);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function getTodayMidnightMs(referenceNowMs: number): number {
  const d = new Date(referenceNowMs);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function isUpcomingRelease(release: Release, referenceNowMs: number): boolean {
  if (release.status === 'released') return false;
  const relMs = parseLocalDate(release.releaseDate).getTime();
  return relMs >= getTodayMidnightMs(referenceNowMs);
}

export function getRelativeDaysLabel(
  dateStr: string,
  status: ReleaseStatus,
  referenceNowMs: number
): string {
  const relMs = parseLocalDate(dateStr).getTime();
  const todayMs = getTodayMidnightMs(referenceNowMs);
  const diffDays = Math.round((relMs - todayMs) / (1000 * 60 * 60 * 24));

  if (status === 'released') {
    if (diffDays === 0) return 'Dropped today';
    if (diffDays < 0) return `${Math.abs(diffDays)}d ago`;
    return `In ${diffDays}d`;
  }
  if (diffDays === 0) return 'Drops today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays > 1) return `T−${diffDays}d`;
  return `${Math.abs(diffDays)}d overdue`;
}

export function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return base || `release-${Date.now()}`;
}

export function getNextCatalogId(releases: Release[]): string {
  let maxNum = 10;
  for (const r of releases) {
    const match = r.catalogId.match(/(\d+)$/);
    if (match) {
      const n = Number.parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `NS-${String(maxNum + 1).padStart(3, '0')}`;
}

export function extractYouTubeId(url?: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname === '/watch') {
        const v = parsed.searchParams.get('v');
        return v && /^[a-zA-Z0-9_-]{11}$/.test(v) ? v : null;
      }
      const embedMatch = parsed.pathname.match(/^\/(?:embed|shorts)\/([a-zA-Z0-9_-]{11})/);
      if (embedMatch) return embedMatch[1];
    }
  } catch {
    return null;
  }
  return null;
}

export function extractVimeoId(url?: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const m = parsed.pathname.match(/(?:video\/)?(\d{6,12})/);
      return m ? m[1] : null;
    }
  } catch {
    return null;
  }
  return null;
}
