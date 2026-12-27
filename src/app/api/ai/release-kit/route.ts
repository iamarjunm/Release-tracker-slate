import { NextRequest, NextResponse } from 'next/server';
import { generateStudioReleaseKit } from '@/lib/studio-kit-engine';
import type { PromoTone, Release } from '@/types/release';

const VALID_TONES: PromoTone[] = ['cinematic', 'hype', 'minimalist', 'lofi-editorial'];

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

    const kit = generateStudioReleaseKit({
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
