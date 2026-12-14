export const DEFAULT_BROWSER_HOMEPAGE = 'https://www.google.com/';
export const BROWSER_STORAGE_KEY = 'dream-os-browser-v1';

export interface BrowserHistoryEntry {
  id: string;
  url: string;
  title: string;
  visitedAt: string;
}

export interface BrowserRecentTab {
  id: string;
  url: string;
  title: string;
  recordedAt: string;
}

export interface BrowserPreferences {
  homepage: string;
  autoOpenBlockedSearch: boolean;
  history: BrowserHistoryEntry[];
  recentTabs: BrowserRecentTab[];
}

export const DEFAULT_BROWSER_PREFERENCES: BrowserPreferences = {
  homepage: DEFAULT_BROWSER_HOMEPAGE,
  autoOpenBlockedSearch: true,
  history: [],
  recentTabs: [],
};

// Hosts known to enforce X-Frame-Options: SAMEORIGIN / DENY or strict CSP frame-ancestors
const KNOWN_IFRAME_BLOCKING_HOSTS = new Set([
  'google.com',
  'www.google.com',
  'mail.google.com',
  'docs.google.com',
  'drive.google.com',
  'accounts.google.com',
  'github.com',
  'www.github.com',
  'gist.github.com',
  'developer.mozilla.org',
  'youtube.com',
  'www.youtube.com',
  'x.com',
  'twitter.com',
  'instagram.com',
  'www.instagram.com',
  'reddit.com',
  'www.reddit.com',
  'linkedin.com',
  'www.linkedin.com',
  'facebook.com',
  'www.facebook.com',
  'stackoverflow.com',
  'openai.com',
  'chatgpt.com',
  'claude.ai',
  'notion.so',
  'www.notion.so',
  'figma.com',
  'www.figma.com',
  'discord.com',
  'slack.com',
  'spotify.com',
  'open.spotify.com',
  'netflix.com',
  'www.netflix.com',
  'amazon.com',
  'www.amazon.com',
]);

export interface ParsedBrowserInput {
  url: string;
  kind: 'vfs' | 'google-home' | 'google-search' | 'url';
  searchQuery?: string;
}

/**
 * Determines if raw user input looks like a domain/host (e.g. "wikipedia.org",
 * "github.com/user", "localhost:5173") rather than a plain search query ("cats",
 * "pixel art", "Google", "Python programming tutorials").
 */
function looksLikeBareDomain(input: string): boolean {
  if (/\s/.test(input)) return false;
  if (/^localhost(:\d+)?(\/.*)?$/i.test(input)) return true;
  if (/^\d{1,3}(\.\d{1,3}){3}(:\d+)?(\/.*)?$/.test(input)) return true;
  // Require at least one dot with a 2+ letter TLD (e.g. wikipedia.org, github.com, bbc.co.uk)
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+\.[a-z]{2,}(:\d+)?(\/.*)?$/i.test(input) ||
    /^[a-z0-9-]+\.[a-z]{2,}(:\d+)?(\/.*)?$/i.test(input);
}

export function buildGoogleSearchUrl(query: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(query.trim())}`;
}

export function extractGoogleSearchQuery(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    if ((host === 'www.google.com' || host === 'google.com') && parsed.pathname === '/search') {
      const q = parsed.searchParams.get('q');
      return q ? q.trim() : '';
    }
  } catch {
    // not a valid URL
  }
  return null;
}

export function isGoogleHomepageUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    return (
      (host === 'www.google.com' || host === 'google.com') &&
      (parsed.pathname === '/' || parsed.pathname === '') &&
      !parsed.searchParams.has('q')
    );
  } catch {
    return false;
  }
}

/**
 * Parses address bar input into either:
 * - local `vfs://` file
 * - direct HTTP(S) URL (including bare domains like `wikipedia.org` or `github.com`)
 * - Google Search URL (`https://www.google.com/search?q=...`) for queries
 */
export function parseAddressBarInput(raw: string): ParsedBrowserInput | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.toLowerCase().startsWith('vfs://')) {
    return { url: trimmed, kind: 'vfs' };
  }

  let candidateUrl: string | null = null;
  if (/^https?:\/\//i.test(trimmed)) {
    candidateUrl = trimmed;
  } else if (looksLikeBareDomain(trimmed)) {
    const isLocal = /^localhost|^127\.|^0\.0\.0\.0/i.test(trimmed);
    candidateUrl = `${isLocal ? 'http' : 'https'}://${trimmed}`;
  }

  if (candidateUrl) {
    try {
      const parsed = new URL(candidateUrl);
      const normalized = parsed.toString();
      if (isGoogleHomepageUrl(normalized)) {
        return { url: DEFAULT_BROWSER_HOMEPAGE, kind: 'google-home' };
      }
      const q = extractGoogleSearchQuery(normalized);
      if (q !== null) {
        return { url: normalized, kind: 'google-search', searchQuery: q };
      }
      return { url: normalized, kind: 'url' };
    } catch {
      // Fall back to Google Search if malformed URL
    }
  }

  return {
    url: buildGoogleSearchUrl(trimmed),
    kind: 'google-search',
    searchQuery: trimmed,
  };
}

export function isKnownIframeBlockedUrl(url: string): boolean {
  if (url.startsWith('vfs://')) return false;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    if (KNOWN_IFRAME_BLOCKING_HOSTS.has(host)) return true;
    for (const blocked of KNOWN_IFRAME_BLOCKING_HOSTS) {
      if (host.endsWith(`.${blocked}`)) return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function getDisplayTitleForUrl(url: string): string {
  if (url.startsWith('vfs://')) {
    return url.replace('vfs://', '');
  }
  if (isGoogleHomepageUrl(url)) return 'Google';
  const q = extractGoogleSearchQuery(url);
  if (q !== null) return q ? `${q} - Google Search` : 'Google Search';
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    const path = parsed.pathname === '/' ? '' : parsed.pathname;
    return path ? `${host}${path.slice(0, 18)}` : host;
  } catch {
    return url.slice(0, 24);
  }
}

export function sanitizeHomepageUrl(raw: string): string {
  const parsed = parseAddressBarInput(raw);
  if (!parsed || parsed.kind === 'google-search') return DEFAULT_BROWSER_HOMEPAGE;
  // Never allow legacy hardcoded Wikipedia Pixel Art default to persist as accidental default
  if (parsed.url === 'https://en.wikipedia.org/wiki/Pixel_art') {
    return DEFAULT_BROWSER_HOMEPAGE;
  }
  return parsed.url;
}

export function loadBrowserPreferences(): BrowserPreferences {
  try {
    const raw = window.localStorage.getItem(BROWSER_STORAGE_KEY);
    if (!raw) return DEFAULT_BROWSER_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<BrowserPreferences>;
    const homepage =
      typeof parsed.homepage === 'string' && parsed.homepage.trim()
        ? sanitizeHomepageUrl(parsed.homepage)
        : DEFAULT_BROWSER_HOMEPAGE;
    return {
      homepage,
      autoOpenBlockedSearch:
        typeof parsed.autoOpenBlockedSearch === 'boolean'
          ? parsed.autoOpenBlockedSearch
          : true,
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 40) : [],
      recentTabs: Array.isArray(parsed.recentTabs) ? parsed.recentTabs.slice(0, 12) : [],
    };
  } catch {
    return DEFAULT_BROWSER_PREFERENCES;
  }
}

export function saveBrowserPreferences(prefs: BrowserPreferences): void {
  try {
    window.localStorage.setItem(
      BROWSER_STORAGE_KEY,
      JSON.stringify({
        homepage: prefs.homepage,
        autoOpenBlockedSearch: prefs.autoOpenBlockedSearch,
        history: prefs.history.slice(0, 40),
        recentTabs: prefs.recentTabs.slice(0, 12),
      })
    );
  } catch {
    // ignore storage quota errors
  }
}
