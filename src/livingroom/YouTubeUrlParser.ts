/**
 * Dedicated YouTube URL Parser & Validator for Sriya's Apartment Smart TV.
 * Supports:
 * - Standard watch URLs: https://www.youtube.com/watch?v=VIDEO_ID
 * - Shortened URLs: https://youtu.be/VIDEO_ID
 * - Shorts URLs: https://www.youtube.com/shorts/VIDEO_ID
 * - Embed / Live / Mobile / Music / NoCookie URLs
 * - Direct 11-character YouTube video IDs
 */

export const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

export function isValidYouTubeVideoId(id: string | null | undefined): id is string {
  return Boolean(id && YOUTUBE_ID_REGEX.test(id.trim()));
}

export function looksLikeUrl(input: string): boolean {
  const s = input.trim().toLowerCase();
  return (
    s.startsWith('http://') ||
    s.startsWith('https://') ||
    s.startsWith('www.') ||
    s.includes('youtube.com') ||
    s.includes('youtu.be') ||
    s.includes('youtube-nocookie.com')
  );
}

export function parseYouTubeUrl(raw: string): string | null {
  const input = raw.trim();
  if (!input) return null;

  if (YOUTUBE_ID_REGEX.test(input)) {
    return input;
  }

  try {
    const normalized = /^https?:\/\//i.test(input) ? input : `https://${input}`;
    const url = new URL(normalized);
    const host = url.hostname.replace(/^www\./i, '').toLowerCase();

    if (host === 'youtu.be') {
      const seg = url.pathname.split('/').filter(Boolean)[0];
      if (isValidYouTubeVideoId(seg)) return seg;
    }

    if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com' ||
      host === 'youtube-nocookie.com'
    ) {
      const vParam = url.searchParams.get('v');
      if (isValidYouTubeVideoId(vParam)) return vParam;

      const parts = url.pathname.split('/').filter(Boolean);
      if (
        parts.length >= 2 &&
        (parts[0] === 'embed' ||
          parts[0] === 'shorts' ||
          parts[0] === 'live' ||
          parts[0] === 'v')
      ) {
        if (isValidYouTubeVideoId(parts[1])) return parts[1];
      }
    }
  } catch {
    // Fallback extraction if extra surrounding text was pasted
    const match = input.match(
      /(?:[?&]v=|youtu\.be\/|youtube\.com\/(?:embed|shorts|live|v)\/)([a-zA-Z0-9_-]{11})/i
    );
    if (match?.[1] && isValidYouTubeVideoId(match[1])) {
      return match[1];
    }
  }

  return null;
}

export function getYouTubeWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
}

export function getYouTubeThumbnailUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;
}

export function getYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?enablejsapi=1&rel=0&playsinline=1`;
}
