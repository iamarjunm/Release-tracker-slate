export type ReleaseFormat =
  | 'short-film'
  | 'music-video'
  | 'single'
  | 'ep'
  | 'album';

export type ReleaseStatus =
  | 'concept'
  | 'in-production'
  | 'mastering'
  | 'scheduled'
  | 'released';

export type ViewMode = 'grid' | 'table' | 'timeline';

export type TimeframeFilter = 'all' | 'upcoming' | 'past';

export type SortOption = 'date-asc' | 'date-desc' | 'readiness-desc' | 'title-asc';

export type PromoTone =
  | 'cinematic'
  | 'hype'
  | 'minimalist'
  | 'lofi-editorial';

export type ThemeMode = 'dark' | 'light';

export interface ChecklistItem {
  id: string;
  label: string;
  category: 'creative' | 'audio-video' | 'metadata' | 'distribution';
  done: boolean;
}

export interface Credit {
  id: string;
  role: string;
  name: string;
}

export interface PlatformLinks {
  youtube?: string;
  spotify?: string;
  appleMusic?: string;
  vimeo?: string;
}

export interface PromoTitleSuggestion {
  title: string;
  angle: string;
  charCount: number;
  truncatedOnMobile: boolean;
}

export interface PromoKit {
  engine: 'gemini-live' | 'openai-live' | 'studio-engine';
  tone: PromoTone;
  titles: PromoTitleSuggestion[];
  description: string;
  hashtags: string[];
  thumbnails: string[];
  teaserHook: string;
  generatedAt: string;
}

export interface Release {
  id: string;
  slug: string;
  catalogId: string;
  title: string;
  subtitle?: string;
  format: ReleaseFormat;
  status: ReleaseStatus;
  releaseDate: string; // YYYY-MM-DD
  coverUrl: string;
  accentColor: string; // Hex color matching cover atmosphere
  runtime: string; // e.g. "06:42" or "38:15"
  bpm?: number;
  musicalKey?: string;
  aspectRatio?: string;
  logline: string;
  moodTags: string[];
  aiTools: string[];
  credits: Credit[];
  links: PlatformLinks;
  checklist: ChecklistItem[];
  promoKit?: PromoKit;
  previewPreset?: 'noir' | 'glass' | 'lotus' | 'rain' | 'solar' | 'monolith';
  createdAt: string;
  updatedAt: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone?: 'default' | 'success' | 'error';
}
