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

const TONE_GUIDANCE: Record<PromoTone, string> = {
  cinematic: 'A24-inspired poetic restraint, atmospheric tension, crisp editorial phrasing.',
  hype: 'High-retention teaser energy, curiosity gaps, punchy launch hook without clickbait spam.',
  minimalist: 'Ultra-clean lowercase/editorial gallery style, sparse words, high artistic confidence.',
  'lofi-editorial': 'Warm, reflective, late-night listening club aesthetic tailored to repeat plays.',
};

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

function buildPrompt(input: KitGenerationInput): string {
  const { release, tone } = input;
  const formatLabel = FORMAT_META[release.format].label;
  const dateLabel = formatReleaseDate(release.releaseDate);
  const creditsSummary = release.credits.map((c) => `${c.role}: ${c.name}`).join('; ');

  return `You are the creative director for NOCTURNE LABS, an acclaimed AI film and music studio.
Generate a ready-to-publish YouTube & social promo kit for this release.

Release details:
- Title: ${release.title} (${release.catalogId})
- Format: ${formatLabel}
- Release Date: ${dateLabel}
- Runtime: ${release.runtime}${release.bpm ? ` | BPM: ${release.bpm}` : ''}${release.musicalKey ? ` | Key: ${release.musicalKey}` : ''}${release.aspectRatio ? ` | Aspect: ${release.aspectRatio}` : ''}
- Logline / Concept: ${release.logline}
- Mood Tags: ${release.moodTags.join(', ')}
- AI Pipeline Tools: ${release.aiTools.join(', ')}
- Credits: ${creditsSummary}
- Tone Direction: ${tone} — ${TONE_GUIDANCE[tone]}

Return ONLY valid JSON matching this exact schema (no markdown fences):
{
  "titles": [
    { "title": "string (aim for varied lengths 38-72 chars)", "angle": "2-word angle label" }
  ],
  "description": "Formatted YouTube description with hook, story paragraph, AI colophon, credits, and timestamps/chapters",
  "hashtags": ["#Tag1", "#Tag2"],
  "thumbnails": ["3 distinct visual thumbnail direction ideas with 2-4 word text overlay"],
  "teaserHook": "A punchy 15-second vertical reel/short spoken or on-screen text hook"
}

Include exactly 5 titles, 10 hashtags, and 3 thumbnail concepts.`;
}

function extractJsonBlock(text: string): Record<string, unknown> | null {
  const stripped = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();
  try {
    return JSON.parse(stripped) as Record<string, unknown>;
  } catch {
    const start = stripped.indexOf('{');
    const end = stripped.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(stripped.slice(start, end + 1)) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function callGemini(prompt: string, apiKey: string): Promise<Record<string, unknown> | null> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.85,
          responseMimeType: 'application/json',
        },
      }),
    }
  );
  if (!res.ok) return null;
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;
  return extractJsonBlock(text);
}

async function callOpenAI(prompt: string, apiKey: string): Promise<Record<string, unknown> | null> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(12000),
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.85,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'You output strict JSON promo kits for an AI film and music studio.' },
        { role: 'user', content: prompt },
      ],
    }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content;
  if (!text) return null;
  return extractJsonBlock(text);
}

function buildFallbackStudioKit(input: KitGenerationInput): PromoKit {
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

function normalizeAiPayload(
  raw: Record<string, unknown>,
  engine: PromoKit['engine'],
  tone: PromoTone,
  fallback: PromoKit
): PromoKit {
  const titlesRaw = Array.isArray(raw.titles)
    ? raw.titles
        .filter((t) => t && typeof t === 'object' && typeof (t as { title?: unknown }).title === 'string')
        .map((t) => ({
          title: String((t as { title: string }).title),
          angle: typeof (t as { angle?: unknown }).angle === 'string' ? (t as { angle: string }).angle : 'AI Pick',
        }))
    : [];

  const hashtags = Array.isArray(raw.hashtags)
    ? raw.hashtags
        .map((h) => String(h).trim())
        .filter(Boolean)
        .map((h) => (h.startsWith('#') ? h : `#${h.replace(/\s+/g, '')}`))
        .slice(0, 10)
    : fallback.hashtags;

  const thumbnails = Array.isArray(raw.thumbnails)
    ? raw.thumbnails.map((t) => String(t).trim()).filter(Boolean).slice(0, 3)
    : fallback.thumbnails;

  return {
    engine,
    tone,
    titles: titlesRaw.length >= 3 ? decorateTitles(titlesRaw) : fallback.titles,
    description:
      typeof raw.description === 'string' && raw.description.trim().length > 20
        ? raw.description.trim()
        : fallback.description,
    hashtags: hashtags.length >= 5 ? hashtags : fallback.hashtags,
    thumbnails: thumbnails.length >= 2 ? thumbnails : fallback.thumbnails,
    teaserHook:
      typeof raw.teaserHook === 'string' && raw.teaserHook.trim().length > 10
        ? raw.teaserHook.trim()
        : fallback.teaserHook,
    generatedAt: new Date().toISOString(),
  };
}

export async function generateStudioReleaseKit(input: KitGenerationInput): Promise<PromoKit> {
  const fallback = buildFallbackStudioKit(input);
  const prompt = buildPrompt(input);

  const geminiKey = process.env.GEMINI_API_KEY || '';
  const openAiKey = process.env.OPENAI_API_KEY || '';

  try {
    if (geminiKey) {
      const json = await callGemini(prompt, geminiKey);
      if (json) return normalizeAiPayload(json, 'gemini-live', input.tone, fallback);
    }
    if (openAiKey) {
      const json = await callOpenAI(prompt, openAiKey);
      if (json) return normalizeAiPayload(json, 'openai-live', input.tone, fallback);
    }
  } catch {
    // Gracefully fall through to deterministic studio engine so live links never break
  }

  return fallback;
}
