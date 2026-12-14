interface ReqLike {
  url?: string;
}

interface ResLike {
  statusCode: number;
  setHeader: (name: string, value: string) => void;
  end: (body: string) => void;
}

/**
 * Vercel Serverless Function for YouTube Data API v3 search proxy.
 * Keeps YOUTUBE_API_KEY strictly server-side and returns a helpful JSON message if not yet configured.
 */
export default async function handler(req: ReqLike, res: ResLike) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  const url = new URL(req.url || '/', 'https://sriyas-world.vercel.app');
  const query = (url.searchParams.get('q') || '').trim();

  if (!query) {
    res.statusCode = 400;
    res.end(
      JSON.stringify({
        ok: false,
        items: [],
        errorCode: 'invalid_query',
        message: 'Missing search query parameter "q".',
      })
    );
    return;
  }

  const apiKey = (process.env.YOUTUBE_API_KEY || '').trim();
  if (!apiKey) {
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: false,
        items: [],
        errorCode: 'not_configured',
        message:
          'YouTube keyword search is not configured yet (add YOUTUBE_API_KEY in Vercel Environment Variables). Direct YouTube URL playback works right now without an API key!',
      })
    );
    return;
  }

  try {
    const endpoint = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&safeSearch=moderate&maxResults=8&q=${encodeURIComponent(
      query
    )}&key=${encodeURIComponent(apiKey)}`;
    const ytRes = await fetch(endpoint);

    if (!ytRes.ok) {
      const isQuota = ytRes.status === 403;
      res.statusCode = ytRes.status;
      res.end(
        JSON.stringify({
          ok: false,
          items: [],
          errorCode: isQuota ? 'quota_exceeded' : 'api_error',
          message: isQuota
            ? 'YouTube Data API v3 quota limit exceeded or key restricted. Direct YouTube URL playback still works inside the TV.'
            : `YouTube Data API returned HTTP ${ytRes.status}.`,
        })
      );
      return;
    }

    const payload = (await ytRes.json()) as {
      items?: Array<{
        id?: { videoId?: string };
        snippet?: {
          title?: string;
          channelTitle?: string;
          publishedAt?: string;
          thumbnails?: { high?: { url?: string }; medium?: { url?: string } };
        };
      }>;
    };

    const items = (payload.items ?? [])
      .filter((item) => Boolean(item.id?.videoId))
      .map((item) => {
        const vid = item.id!.videoId!;
        return {
          videoId: vid,
          title: item.snippet?.title || 'Untitled Video',
          channelTitle: item.snippet?.channelTitle || 'YouTube',
          publishedAt: item.snippet?.publishedAt || '',
          thumbnailUrl:
            item.snippet?.thumbnails?.high?.url ||
            item.snippet?.thumbnails?.medium?.url ||
            `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
        };
      });

    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true, items }));
  } catch {
    res.statusCode = 502;
    res.end(
      JSON.stringify({
        ok: false,
        items: [],
        errorCode: 'network_error',
        message: 'Could not reach YouTube Data API right now. Try pasting a YouTube URL directly.',
      })
    );
  }
}
