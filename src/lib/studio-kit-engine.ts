import type {
  PromoKit,
  PromoTitleSuggestion,
  PromoTone,
  Release,
} from '@/types/release';
import { FORMAT_META, formatReleaseDate } from '@/lib/utils';

export interface KitGenerationInput {
  release: Pick<
    Release,
    | 'title'
    | 'subtitle'
    | 'format'
    | 'releaseDate'
    | 'runtime'
    | 'bpm'
    | 'musicalKey'
    | 'aspectRatio'
    | 'logline'
    | 'moodTags'
    | 'aiTools'
    | 'credits'
    | 'catalogId'
    | 'accentColor'
  >;
  tone: PromoTone;
}

function decorateTitles(raw: Array<{ title: string; angle: string }>): PromoTitleSuggestion[] {
  return raw.slice(0, 5).map(({ title, angle }) => {
    const clean = title.trim();
    return {
      title: clean,
      angle: angle.trim() || 'Editorial',
      charCount: clean.length,
      truncatedOnMobile: clean.length > 60,
    };
  });
}

export function generateStudioReleaseKit(input: KitGenerationInput): PromoKit {
  const { release, tone } = input;
  const formatLabel = FORMAT_META[release.format].label;
  const isFilm = FORMAT_META[release.format].kind === 'film';
  const primaryMood = release.moodTags[0] || (isFilm ? 'Sci-Fi Noir' : 'Ambient');
  const secondMood = release.moodTags[1] || 'Nocturnal';
  const leadTool = release.aiTools[0] || 'Generative Pipeline';
  const dateLabel = formatReleaseDate(release.releaseDate);
  const year = release.releaseDate.slice(0, 4) || '2026';

  const titlesByTone: Record<PromoTone, Array<{ title: string; angle: string }>> = {
    cinematic: [
      { title: `${release.title} — ${formatLabel} | Nocturne Labs`, angle: 'Prestige Classic' },
      { title: `${release.title} (${year}) — A ${primaryMood} ${formatLabel}`, angle: 'Festival Billing' },
      { title: `Inside ${release.title}: ${primaryMood} Cinema Built With AI`, angle: 'Curiosity Hook' },
      { title: `${release.title} — Official ${isFilm ? '4K Film' : 'Visual Stream'}`, angle: 'Clean Premiere' },
      { title: `When Silence Turns to Light: ${release.title} (${release.catalogId})`, angle: 'Poetic Lead' },
    ],
    hype: [
      { title: `We Built "${release.title}" in ${leadTool} — Watch in 4K`, angle: 'Process Reveal' },
      { title: `${release.title} Just Dropped (${primaryMood} ${formatLabel})`, angle: 'Launch Urgency' },
      { title: `Is This the Future of ${primaryMood} ${isFilm ? 'Film' : 'Sound'}?`, angle: 'Debate Hook' },
      { title: `${release.title} — Headphones On, Lights Off (${release.runtime})`, angle: 'Direct CTA' },
      { title: `From Prompt to Premiere: ${release.title} | ${release.catalogId}`, angle: 'Behind Scenes' },
    ],
    minimalist: [
      { title: `${release.title.toLowerCase()} — ${release.catalogId.toLowerCase()}`, angle: 'Gallery Sparse' },
      { title: `${release.title} · ${formatLabel}`, angle: 'Monograph' },
      { title: `${release.title} (${year})`, angle: 'Archive Entry' },
      { title: `Nocturne Labs — ${release.title}`, angle: 'Label Stamp' },
      { title: `${release.title} / ${primaryMood.toLowerCase()} study`, angle: 'Study Note' },
    ],
    'lofi-editorial': [
      { title: `${release.title} — ${secondMood} Session (${release.runtime})`, angle: 'Late Night' },
      { title: `Put On ${release.title} After Midnight | ${primaryMood}`, angle: 'Mood Promise' },
      { title: `${release.title} • ${release.bpm ? `${release.bpm} BPM ` : ''}${primaryMood} Drift`, angle: 'Audio Detail' },
      { title: `${release.title} — A Quiet ${formatLabel} From Nocturne Labs`, angle: 'Warm Invite' },
      { title: `Replay ${release.title} for Focus, Rain & Night Walks`, angle: 'Utility Hook' },
    ],
  };

  const chapters = isFilm
    ? [
        '00:00 — Opening Signal',
        '01:12 — Into the Architecture',
        '03:40 — Turning Point',
        `${release.runtime === '07:18' ? '06:05' : '04:30'} — Final Resolve & Credits`,
      ]
    : [
        '00:00 — Movement I: Fade In',
        '01:24 — Harmonic Drift',
        '02:58 — Sub-Bass Bloom',
        '03:45 — Outro & Tape Decay',
      ];

  const creditsLines = release.credits.map((c) => `${c.role} — ${c.name}`).join('\n');
  const description = [
    `${release.title} (${release.catalogId}) — ${release.subtitle || release.logline}`,
    '',
    release.logline,
    '',
    `Release Date: ${dateLabel}`,
    `Runtime: ${release.runtime}${release.bpm ? ` · ${release.bpm} BPM` : ''}${release.musicalKey ? ` · ${release.musicalKey}` : ''}${release.aspectRatio ? ` · ${release.aspectRatio}` : ''}`,
    '',
    'CHAPTERS',
    ...chapters,
    '',
    'CREDITS',
    creditsLines || 'Directed & Produced by Nocturne Labs',
    '',
    'STUDIO PIPELINE',
    `Crafted with ${release.aiTools.join(', ') || 'human direction & generative tools'}.`,
    '',
    `Follow Nocturne Labs for ${primaryMood.toLowerCase()} releases every month.`,
  ].join('\n');

  const safeTag = (t: string) =>
    '#' +
    t
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .split(/\s+/)
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
      .join('');

  const rawTags = [
    '#NocturneLabs',
    safeTag(release.title),
    isFilm ? '#AIFilm' : '#AIMusic',
    safeTag(formatLabel),
    ...release.moodTags.slice(0, 4).map(safeTag),
    isFilm ? '#IndieCinema' : '#SoundDesign',
    `#${year}Release`,
  ];
  const hashtags = Array.from(new Set(rawTags.filter((t) => t.length > 1))).slice(0, 10);

  const thumbnails = [
    `Hero Frame Crop: Push contrast on the focal silhouette with a single clean serif word "${release.title.split(' ')[0].toUpperCase()}" bottom-left.`,
    `Split Color Study: Accent edge glow (${release.accentColor}) framing the center subject + subtle badge "${release.catalogId} · 4K".`,
    `Minimal Letterbox: 2.39:1 black bars with tiny monospace caption "${formatLabel.toUpperCase()} — ${release.runtime}" top-right, no loud arrows.`,
  ];

  const teaserHook = isFilm
    ? `Hold on frame 01 for 1.8s with room tone, then flash text: "Every ${primaryMood.toLowerCase()} dream leaves an archive." Cut straight to the climax beat of ${release.title}.`
    : `Open with 2s of filtered sub-bass and cover-art motion, overlay: "Put headphones on for ${release.title} (${release.runtime})." Drop the main chord at 0:03.`;

  return {
    engine: 'studio-engine',
    tone,
    titles: decorateTitles(titlesByTone[tone]),
    description,
    hashtags,
    thumbnails,
    teaserHook,
    generatedAt: new Date().toISOString(),
  };
}
