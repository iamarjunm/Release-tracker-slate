import { NextRequest, NextResponse } from 'next/server';

const ALLOWED_OEMBED_PROVIDERS: Array<{
  hosts: string[];
  endpoint: (url: string) => string;
  provider: string;
}> = [
  {
    hosts: ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'],
    endpoint: (url) => `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`,
    provider: 'YouTube',
  },
  {
    hosts: ['vimeo.com', 'www.vimeo.com', 'player.vimeo.com'],
    endpoint: (url) => `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(url)}`,
    provider: 'Vimeo',
  },
  {
    hosts: ['open.spotify.com'],
    endpoint: (url) => `https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`,
    provider: 'Spotify',
  },
  {
    hosts: ['soundcloud.com', 'www.soundcloud.com'],
    endpoint: (url) => `https://soundcloud.com/oembed?url=${encodeURIComponent(url)}&format=json`,
    provider: 'SoundCloud',
  },
];

export async function GET(req: NextRequest) {
  const rawUrl = req.nextUrl.searchParams.get('url')?.trim();
  if (!rawUrl) {
    return NextResponse.json({ error: 'Missing url parameter.' }, { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return NextResponse.json({ error: 'Invalid URL format.' }, { status: 400 });
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return NextResponse.json({ error: 'Only HTTP/HTTPS URLs are supported.' }, { status: 400 });
  }

  const host = parsed.hostname.toLowerCase();
  const matched = ALLOWED_OEMBED_PROVIDERS.find((p) => p.hosts.includes(host));
  if (!matched) {
    return NextResponse.json(
      { error: 'Unsupported provider. Try a YouTube, Vimeo, Spotify, or SoundCloud link.' },
      { status: 400 }
    );
  }

  try {
    const res = await fetch(matched.endpoint(parsed.toString()), {
      signal: AbortSignal.timeout(6000),
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: `${matched.provider} returned ${res.status} for that link.` },
        { status: 502 }
      );
    }
    const data = (await res.json()) as {
      title?: string;
      author_name?: string;
      provider_name?: string;
      thumbnail_url?: string;
      html?: string;
    };

    return NextResponse.json({
      title: data.title || '',
      authorName: data.author_name || '',
      providerName: data.provider_name || matched.provider,
      thumbnailUrl: data.thumbnail_url || '',
      html: data.html || '',
    });
  } catch {
    return NextResponse.json(
      { error: `Timed out contacting ${matched.provider} oEmbed.` },
      { status: 504 }
    );
  }
}
