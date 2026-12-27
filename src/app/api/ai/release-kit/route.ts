import { NextRequest, NextResponse } from 'next/server';
import { generateStudioReleaseKit } from '@/lib/studio-kit-engine';
import type { PromoTone, Release } from '@/types/release';

const VALID_TONES: PromoTone[] = ['cinematic', 'hype', 'minimalist', 'lofi-editorial'];

// Lightweight in-memory sliding-window rate limiter (protects server env AI keys)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 15;
const ipBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = ipBuckets.get(ip) || [];
  const recent = prev.filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    ipBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipBuckets.set(ip, recent);
  return false;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      release?: Partial<Release>;
      tone?: PromoTone;
    };

    if (!body?.release || typeof body.release.title !== 'string' || !body.release.title.trim()) {
      return NextResponse.json(
        { error: 'Release payload with a valid title is required.' },
        { status: 400 }
      );
    }

    const r = body.release;
    const tone: PromoTone = VALID_TONES.includes(body.tone as PromoTone)
      ? (body.tone as PromoTone)
      : 'cinematic';

    const hasServerKey = Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY);
    if (hasServerKey) {
      const ip =
        req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
        req.headers.get('x-real-ip') ||
        'local';
      if (isRateLimited(ip)) {
        return NextResponse.json(
          { error: 'Rate limit reached (15 live generations / 10 min). Please try again shortly.' },
          { status: 429 }
        );
      }
    }

    const kit = await generateStudioReleaseKit({
      release: {
        title: r.title!.trim(),
        subtitle: r.subtitle || '',
        format: r.format || 'short-film',
        releaseDate: r.releaseDate || '2026-12-31',
        runtime: r.runtime || '04:00',
        bpm: r.bpm,
        musicalKey: r.musicalKey,
        aspectRatio: r.aspectRatio,
        logline: r.logline || '',
        moodTags: Array.isArray(r.moodTags) ? r.moodTags : [],
        aiTools: Array.isArray(r.aiTools) ? r.aiTools : [],
        credits: Array.isArray(r.credits) ? r.credits : [],
        catalogId: r.catalogId || 'NS-000',
        accentColor: r.accentColor || '#FF5436',
      },
      tone,
    });

    return NextResponse.json(kit, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'Unable to generate promo kit at this time.' },
      { status: 500 }
    );
  }
}
