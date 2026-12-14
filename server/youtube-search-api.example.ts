/**
 * Reference Production Backend Endpoint for Sriya's World YouTube Search
 * Deploy as an Express route, Vercel Function, or Cloudflare Worker.
 * Set `YOUTUBE_API_KEY` as a private server environment variable (NEVER in frontend code).
 *
 * Route: GET /api/youtube/search?q=<search_query>
 */

export async function handleYouTubeSearchRequest(query: string): Promise<{
  status: number;
  body: {
    ok: boolean;
    items: Array<{
      videoId: string;
      title: string;
      channel: string;
      thumbnailUrl: string;
      publishedAt?: string;
    }>;
    errorCode?: string;
    message?: string;
  };
}> {
  const clean = query.trim();
  if (!clean) {
    return {
      status: 400,
      body: { ok: false, items: [], errorCode: 'invalid_query', message: 'Missing query "q".' },
    };
  }

  const apiKey = (process.env.YOUTUBE_API_KEY || '').trim();
  if (!apiKey) {
    return {
      status: 200,
      body: {
        ok: false,
        items: [],
        errorCode: 'not_configured',
        message: 'Server YOUTUBE_API_KEY is not configured.',
      },
    };
  }

  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&safeSearch=moderate&maxResults=8&q=${encodeURIComponent(
    clean
  )}&key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url);
  if (!res.ok) {
    return {
      status: res.status,
      body: {
        ok: false,
        items: [],
        errorCode: res.status === 403 ? 'quota_exceeded' : 'api_error',
        message: `YouTube Data API error (${res.status}).`,
      },
    };
  }

  const data = (await res.json()) as {
    items?: Array<{
      id?: { videoId?: string };
      snippet?: {
        title?: string;
        channelTitle?: string;
        publishedAt?: string;
        thumbnails?: { medium?: { url?: string } };
      };
    }>;
  };

  const items = (data.items ?? [])
    .filter((i) => Boolean(i.id?.videoId))
    .map((i) => ({
      videoId: i.id!.videoId!,
      title: i.snippet?.title ?? 'YouTube Video',
      channel: i.snippet?.channelTitle ?? 'YouTube',
      thumbnailUrl:
        i.snippet?.thumbnails?.medium?.url ??
        `https://i.ytimg.com/vi/${i.id!.videoId!}/hqdefault.jpg`,
      publishedAt: i.snippet?.publishedAt,
    }));

  return { status: 200, body: { ok: true, items } };
}
