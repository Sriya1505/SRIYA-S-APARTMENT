import {
  getYouTubeThumbnailUrl,
  getYouTubeWatchUrl,
} from './YouTubeUrlParser';

export interface YouTubeSearchVideoResult {
  videoId: string;
  title: string;
  channel: string;
  thumbnailUrl: string;
  publishedAt?: string;
}

export interface YouTubeSearchResponse {
  ok: boolean;
  items: YouTubeSearchVideoResult[];
  errorCode?: 'not_configured' | 'quota_exceeded' | 'network_error' | 'invalid_query' | 'api_error';
  message?: string;
}

/**
 * Optional custom backend search endpoint URL (NEVER an API key!).
 * Defaults to the local secure server route `/api/youtube/search` which reads
 * `process.env.YOUTUBE_API_KEY` strictly on the server side.
 */
const SEARCH_ENDPOINT =
  ((import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ?.VITE_YOUTUBE_SEARCH_ENDPOINT ?? '/api/youtube/search'
  ).trim();

/**
 * Queries real YouTube Data API v3 through the secure backend proxy endpoint.
 * Never embeds or exposes any private YouTube API key in frontend code.
 * Never fabricates fake search results.
 */
export async function searchYouTubeVideos(query: string): Promise<YouTubeSearchResponse> {
  const clean = query.trim();
  if (!clean) {
    return {
      ok: false,
      items: [],
      errorCode: 'invalid_query',
      message: 'Enter a search term or paste a YouTube video URL.',
    };
  }

  try {
    const sep = SEARCH_ENDPOINT.includes('?') ? '&' : '?';
    const res = await fetch(`${SEARCH_ENDPOINT}${sep}q=${encodeURIComponent(clean)}`, {
      headers: { Accept: 'application/json' },
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        items: [],
        errorCode: 'not_configured',
        message:
          'YouTube keyword search requires a backend API endpoint with server env YOUTUBE_API_KEY configured. You can paste any YouTube URL above to play it directly inside the TV without an API key.',
      };
    }

    const data = (await res.json()) as {
      ok?: boolean;
      errorCode?: YouTubeSearchResponse['errorCode'];
      message?: string;
      items?: YouTubeSearchVideoResult[];
    };

    if (!res.ok || data.ok === false) {
      return {
        ok: false,
        items: [],
        errorCode: data.errorCode ?? (res.status === 403 ? 'quota_exceeded' : 'api_error'),
        message:
          data.message ??
          (res.status === 403
            ? 'YouTube Data API daily quota was exceeded. You can still paste any YouTube URL directly to watch on the TV.'
            : `YouTube search backend returned status ${res.status}.`),
      };
    }

    const items = Array.isArray(data.items) ? data.items : [];
    return {
      ok: true,
      items,
      message: items.length === 0 ? `No embeddable YouTube videos found for "${clean}".` : undefined,
    };
  } catch {
    return {
      ok: false,
      items: [],
      errorCode: 'network_error',
      message:
        'Could not reach the YouTube search backend. Check your connection or paste any YouTube URL directly to play inside the TV.',
    };
  }
}

/**
 * Resolves real public video title & channel name via official YouTube oEmbed
 * (no API key required!). Falls back cleanly to videoId label if CORS/offline.
 */
export async function fetchYouTubeVideoMetadata(videoId: string): Promise<{
  videoId: string;
  title: string;
  channel: string;
  thumbnailUrl: string;
}> {
  let title = `YouTube Video (${videoId})`;
  let channel = 'YouTube';

  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
      getYouTubeWatchUrl(videoId)
    )}&format=json`;
    const res = await fetch(oembedUrl);
    if (res.ok) {
      const meta = (await res.json()) as { title?: string; author_name?: string };
      if (meta.title) title = meta.title;
      if (meta.author_name) channel = meta.author_name;
    }
  } catch {
    // Official IFrame Player still loads cleanly by videoId even if oEmbed is unreachable
  }

  return {
    videoId,
    title,
    channel,
    thumbnailUrl: getYouTubeThumbnailUrl(videoId),
  };
}
