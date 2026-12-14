import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

interface NodeRuntimeGlobal {
  process?: { env?: Record<string, string | undefined> };
  URL: new (input: string, base?: string) => { searchParams: { get: (k: string) => string | null } };
  fetch: (
    url: string
  ) => Promise<{
    ok: boolean;
    status: number;
    json: () => Promise<unknown>;
  }>;
}

/**
 * Secure Server-Side YouTube Data API v3 Search Proxy Middleware.
 * - Reads `process.env.YOUTUBE_API_KEY` strictly on the Node server (NEVER exposed to browser bundle).
 * - Never hardcodes any fake API key.
 * - Returns real embeddable YouTube search results when configured, or a clear JSON config message when missing.
 */
function youtubeSearchProxyPlugin(): Plugin {
  return {
    name: 'sriya-youtube-search-proxy',
    configureServer(server) {
      server.middlewares.use('/api/youtube/search', async (req, res) => {
        const runtime = globalThis as unknown as NodeRuntimeGlobal;
        const incoming = req as unknown as { url?: string };
        res.setHeader('Content-Type', 'application/json; charset=utf-8');

        const reqUrl = new runtime.URL(incoming.url || '/', 'http://localhost');
        const query = (reqUrl.searchParams.get('q') || '').trim();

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

        const apiKey = (runtime.process?.env?.YOUTUBE_API_KEY || '').trim();
        if (!apiKey) {
          res.statusCode = 200;
          res.end(
            JSON.stringify({
              ok: false,
              items: [],
              errorCode: 'not_configured',
              message:
                'YouTube keyword search backend is not configured yet (set server environment variable YOUTUBE_API_KEY and restart the dev server). Direct YouTube URL playback inside the TV works right now without an API key!',
            })
          );
          return;
        }

        try {
          const endpoint = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&safeSearch=moderate&maxResults=8&q=${encodeURIComponent(
            query
          )}&key=${encodeURIComponent(apiKey)}`;
          const ytRes = await runtime.fetch(endpoint);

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
                title: item.snippet?.title ?? 'YouTube Video',
                channel: item.snippet?.channelTitle ?? 'YouTube',
                thumbnailUrl:
                  item.snippet?.thumbnails?.medium?.url ??
                  item.snippet?.thumbnails?.high?.url ??
                  `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
                publishedAt: item.snippet?.publishedAt,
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
              message:
                'Network error while contacting YouTube Data API v3. Direct YouTube URL playback still works.',
            })
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), youtubeSearchProxyPlugin()],
});
