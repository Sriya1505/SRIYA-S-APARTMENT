import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  ExternalLink,
  Globe,
  Home,
  Plus,
  RotateCw,
  Search,
  Settings,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { useOS } from '../OSContext';
import {
  BrowserPreferences,
  DEFAULT_BROWSER_HOMEPAGE,
  buildGoogleSearchUrl,
  extractGoogleSearchQuery,
  getDisplayTitleForUrl,
  isGoogleHomepageUrl,
  isKnownIframeBlockedUrl,
  loadBrowserPreferences,
  parseAddressBarInput,
  sanitizeHomepageUrl,
  saveBrowserPreferences,
} from './browserUtils';

interface BrowserTab {
  id: string;
  history: string[];
  historyIndex: number;
  reloadNonce: number;
  forceEmbed: boolean;
  openedExternallyAt?: string;
}

const BOOKMARK_SHORTCUTS = [
  { label: 'Google', url: DEFAULT_BROWSER_HOMEPAGE },
  { label: 'Wikipedia', url: 'https://www.wikipedia.org/' },
  { label: 'MDN Docs', url: 'https://developer.mozilla.org/' },
  { label: 'GitHub', url: 'https://github.com/' },
  { label: 'Example.com', url: 'https://example.com/' },
];

function createTab(initialUrl: string): BrowserTab {
  return {
    id: `tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    history: [initialUrl],
    historyIndex: 0,
    reloadNonce: 0,
    forceEmbed: false,
  };
}

export const BrowserApp: React.FC = () => {
  const { vfsNodes } = useOS();
  const htmlFiles = useMemo(
    () => vfsNodes.filter((n) => n.type === 'file' && n.name.toLowerCase().endsWith('.html')),
    [vfsNodes]
  );

  const [prefs, setPrefs] = useState<BrowserPreferences>(() => loadBrowserPreferences());
  const [tabs, setTabs] = useState<BrowserTab[]>(() => [createTab(loadBrowserPreferences().homepage)]);
  const [activeTabId, setActiveTabId] = useState<string>(() => '');
  const [urlInput, setUrlInput] = useState<string>(() => loadBrowserPreferences().homepage);
  const [googleSearchDraft, setGoogleSearchDraft] = useState('');
  const [openDrawer, setOpenDrawer] = useState<'none' | 'history' | 'settings'>('none');
  const [homepageDraft, setHomepageDraft] = useState<string>(() => loadBrowserPreferences().homepage);
  const [iframeLoading, setIframeLoading] = useState(false);

  const resolvedActiveTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];
  const currentTabId = resolvedActiveTab.id;
  const currentUrl = resolvedActiveTab.history[resolvedActiveTab.historyIndex] ?? prefs.homepage;

  // Keep activeTabId synchronized on initial mount
  useEffect(() => {
    if (!activeTabId && tabs[0]) {
      setActiveTabId(tabs[0].id);
    }
  }, [activeTabId, tabs]);

  // Persist browser preferences safely whenever updated
  useEffect(() => {
    saveBrowserPreferences(prefs);
  }, [prefs]);

  // Sync address bar input whenever the active tab or its current URL changes
  useEffect(() => {
    setUrlInput(currentUrl);
    const q = extractGoogleSearchQuery(currentUrl);
    if (q !== null) {
      setGoogleSearchDraft(q);
    } else if (isGoogleHomepageUrl(currentUrl)) {
      setGoogleSearchDraft('');
    }
  }, [currentTabId, currentUrl]);

  const openExternalUrl = (targetUrl: string): boolean => {
    try {
      const opened = window.open(targetUrl, '_blank', 'noopener,noreferrer');
      return Boolean(opened);
    } catch {
      return false;
    }
  };

  const recordHistoryVisit = (targetUrl: string) => {
    const title = getDisplayTitleForUrl(targetUrl);
    const visitedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setPrefs((prev) => ({
      ...prev,
      history: [
        {
          id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          url: targetUrl,
          title,
          visitedAt,
        },
        ...prev.history.filter((h) => h.url !== targetUrl),
      ].slice(0, 40),
    }));
  };

  const recordRecentTab = (targetUrl: string) => {
    const title = getDisplayTitleForUrl(targetUrl);
    const recordedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setPrefs((prev) => ({
      ...prev,
      recentTabs: [
        {
          id: `rtab-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          url: targetUrl,
          title,
          recordedAt,
        },
        ...prev.recentTabs.filter((t) => t.url !== targetUrl),
      ].slice(0, 12),
    }));
  };

  const navigateActiveTab = (
    rawInput: string,
    options?: { allowExternalPopup?: boolean }
  ) => {
    const parsed = parseAddressBarInput(rawInput);
    if (!parsed) return;

    const targetUrl = parsed.url;
    let openedTime: string | undefined;

    // For real Google Search queries, open Google Search externally when allowed so the user gets live results!
    if (
      parsed.kind === 'google-search' &&
      options?.allowExternalPopup &&
      prefs.autoOpenBlockedSearch
    ) {
      if (openExternalUrl(targetUrl)) {
        openedTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }
    }

    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== currentTabId) return tab;
        const cur = tab.history[tab.historyIndex];
        if (cur === targetUrl) {
          return {
            ...tab,
            reloadNonce: tab.reloadNonce + 1,
            forceEmbed: false,
            openedExternallyAt: openedTime ?? tab.openedExternallyAt,
          };
        }
        const nextHistory = [...tab.history.slice(0, tab.historyIndex + 1), targetUrl];
        return {
          ...tab,
          history: nextHistory,
          historyIndex: nextHistory.length - 1,
          reloadNonce: 0,
          forceEmbed: false,
          openedExternallyAt: openedTime,
        };
      })
    );

    setUrlInput(targetUrl);
    setOpenDrawer('none');
    recordHistoryVisit(targetUrl);
    if (!isKnownIframeBlockedUrl(targetUrl) && !targetUrl.startsWith('vfs://')) {
      setIframeLoading(true);
    }
  };

  const handleBack = () => {
    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== currentTabId || tab.historyIndex <= 0) return tab;
        return {
          ...tab,
          historyIndex: tab.historyIndex - 1,
          forceEmbed: false,
        };
      })
    );
  };

  const handleForward = () => {
    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== currentTabId || tab.historyIndex >= tab.history.length - 1) return tab;
        return {
          ...tab,
          historyIndex: tab.historyIndex + 1,
          forceEmbed: false,
        };
      })
    );
  };

  const handleRefresh = () => {
    if (!isKnownIframeBlockedUrl(currentUrl) && !currentUrl.startsWith('vfs://')) {
      setIframeLoading(true);
    }
    setTabs((prev) =>
      prev.map((tab) =>
        tab.id === currentTabId ? { ...tab, reloadNonce: tab.reloadNonce + 1 } : tab
      )
    );
  };

  const handleGoHome = () => {
    navigateActiveTab(prefs.homepage || DEFAULT_BROWSER_HOMEPAGE);
  };

  const handleNewTab = (initialUrl?: string) => {
    const target = initialUrl ?? prefs.homepage ?? DEFAULT_BROWSER_HOMEPAGE;
    const fresh = createTab(target);
    setTabs((prev) => [...prev, fresh]);
    setActiveTabId(fresh.id);
    setOpenDrawer('none');
    recordRecentTab(target);
  };

  const handleCloseTab = (tabId: string) => {
    const closing = tabs.find((t) => t.id === tabId);
    if (closing) {
      const closingUrl = closing.history[closing.historyIndex];
      if (closingUrl) recordRecentTab(closingUrl);
    }

    if (tabs.length <= 1) {
      const fresh = createTab(prefs.homepage || DEFAULT_BROWSER_HOMEPAGE);
      setTabs([fresh]);
      setActiveTabId(fresh.id);
      return;
    }

    const idx = tabs.findIndex((t) => t.id === tabId);
    const remaining = tabs.filter((t) => t.id !== tabId);
    setTabs(remaining);
    if (tabId === currentTabId) {
      const fallback = remaining[Math.max(0, idx - 1)] ?? remaining[0];
      setActiveTabId(fallback.id);
    }
  };

  const handleTryForceEmbed = () => {
    setIframeLoading(true);
    setTabs((prev) =>
      prev.map((tab) =>
        tab.id === currentTabId
          ? { ...tab, forceEmbed: true, reloadNonce: tab.reloadNonce + 1 }
          : tab
      )
    );
  };

  const handleSaveHomepage = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeHomepageUrl(homepageDraft);
    setPrefs((prev) => ({ ...prev, homepage: cleaned }));
    setHomepageDraft(cleaned);
  };

  const handleResetHomepageToGoogle = () => {
    setPrefs((prev) => ({ ...prev, homepage: DEFAULT_BROWSER_HOMEPAGE }));
    setHomepageDraft(DEFAULT_BROWSER_HOMEPAGE);
  };

  const isVfsPage = currentUrl.startsWith('vfs://');
  const vfsFile = isVfsPage
    ? htmlFiles.find((f) => f.name === currentUrl.replace('vfs://', ''))
    : null;
  const isGoogleHome = isGoogleHomepageUrl(currentUrl);
  const googleQuery = extractGoogleSearchQuery(currentUrl);
  const isGoogleSearch = googleQuery !== null;
  const isKnownBlocked = !isVfsPage && isKnownIframeBlockedUrl(currentUrl);
  const canGoBack = resolvedActiveTab.historyIndex > 0;
  const canGoForward = resolvedActiveTab.historyIndex < resolvedActiveTab.history.length - 1;
  const addressInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="flex flex-col h-full bg-[#FFF8F5] text-[#303B60] text-xs">
      {/* Multi-Tab Strip */}
      <div className="px-2 pt-1.5 bg-gradient-to-r from-[#FFEBF4] via-[#F7EFFF] to-[#D9EEFF] border-b border-[#FF9FCB]/35 flex items-center gap-1 overflow-x-auto">
        {tabs.map((tab) => {
          const tabUrl = tab.history[tab.historyIndex] ?? prefs.homepage;
          const active = tab.id === currentTabId;
          return (
            <div
              key={tab.id}
              onClick={() => setActiveTabId(tab.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setActiveTabId(tab.id);
              }}
              className={`group flex items-center gap-1.5 px-2.5 py-1 rounded-t-xl border border-b-0 max-w-[168px] shrink-0 cursor-pointer transition ${
                active
                  ? 'bg-[#FFF8F5] border-[#FF9FCB]/60 text-[#303B60] font-bold shadow-sm'
                  : 'bg-white/55 border-transparent text-[#54608C] hover:bg-white/80'
              }`}
            >
              <Globe className="w-3 h-3 text-[#75BDF5] shrink-0" />
              <span className="truncate text-[10px]">{getDisplayTitleForUrl(tabUrl)}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCloseTab(tab.id);
                }}
                className="p-0.5 rounded hover:bg-[#FF6FAD]/20 text-[#6A739C] hover:text-[#FF6FAD]"
                title="Close tab"
                aria-label="Close tab"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </div>
          );
        })}
        <button
          type="button"
          onClick={() => handleNewTab()}
          className="p-1.5 mb-0.5 rounded-lg bg-white/75 hover:bg-white border border-[#D9EEFF] text-[#303B60] shrink-0"
          title="New Tab (Google)"
          aria-label="New Tab"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Navigation Toolbar */}
      <div className="p-2 bg-gradient-to-r from-[#FFEBF4] to-[#E6F4FF] border-b border-[#FF9FCB]/40 flex flex-wrap sm:flex-nowrap items-center gap-1.5">
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={!canGoBack}
            onClick={handleBack}
            className="p-1.5 rounded-lg bg-white hover:bg-[#FFF0F7] border border-[#D9EEFF] disabled:opacity-40 transition"
            title="Back"
            aria-label="Back"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!canGoForward}
            onClick={handleForward}
            className="p-1.5 rounded-lg bg-white hover:bg-[#FFF0F7] border border-[#D9EEFF] disabled:opacity-40 transition"
            title="Forward"
            aria-label="Forward"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRefresh}
            className="p-1.5 rounded-lg bg-white hover:bg-[#FFF0F7] border border-[#D9EEFF] transition"
            title="Refresh"
            aria-label="Refresh"
          >
            <RotateCw className={`w-3.5 h-3.5 ${iframeLoading ? 'animate-spin text-[#FF6FAD]' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleGoHome}
            className="p-1.5 rounded-lg bg-white hover:bg-[#FFF0F7] border border-[#D9EEFF] text-[#FF6FAD] transition"
            title={`Home (${prefs.homepage})`}
            aria-label="Home"
          >
            <Home className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Address Bar & Search Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigateActiveTab(urlInput, { allowExternalPopup: true });
          }}
          className="flex-1 min-w-[180px] flex items-center gap-1.5"
        >
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#75BDF5]" />
            <input
              ref={addressInputRef}
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onFocus={(e) => e.currentTarget.select()}
              placeholder="Search Google or enter a website URL..."
              aria-label="Address bar and Google search"
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white border border-[#CDBBFF] font-mono text-[11px] focus:outline-none focus:border-[#FF6FAD]"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] hover:bg-[#ff569d] text-white font-pixel text-[10px] shrink-0 transition"
          >
            Go
          </button>
        </form>

        {/* External Tab + History + Settings */}
        <div className="flex items-center gap-1 shrink-0">
          {!isVfsPage && (
            <button
              type="button"
              onClick={() => openExternalUrl(currentUrl)}
              className="px-2.5 py-1.5 rounded-xl bg-[#303B60] hover:bg-[#414E7E] text-white flex items-center gap-1 font-semibold transition"
              title="Open current URL in an external browser tab"
            >
              <ExternalLink className="w-3 h-3" />
              <span className="hidden sm:inline">External</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpenDrawer((d) => (d === 'history' ? 'none' : 'history'))}
            className={`p-1.5 rounded-lg border transition ${
              openDrawer === 'history'
                ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]'
                : 'bg-white border-[#D9EEFF] hover:bg-[#FFF0F7]'
            }`}
            title="History & Recent Tabs"
            aria-label="Browser History"
          >
            <Clock className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setHomepageDraft(prefs.homepage);
              setOpenDrawer((d) => (d === 'settings' ? 'none' : 'settings'));
            }}
            className={`p-1.5 rounded-lg border transition ${
              openDrawer === 'settings'
                ? 'bg-[#75BDF5] text-white border-[#75BDF5]'
                : 'bg-white border-[#D9EEFF] hover:bg-[#E6F4FF]'
            }`}
            title="Browser Settings & Homepage"
            aria-label="Browser Settings"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bookmarks + Local VFS HTML Files */}
      <div className="px-2.5 py-1.5 bg-white border-b border-[#D9EEFF] flex items-center gap-1.5 overflow-x-auto">
        {BOOKMARK_SHORTCUTS.map((s) => (
          <button
            key={s.url}
            type="button"
            onClick={() => navigateActiveTab(s.url)}
            className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold shrink-0 transition ${
              currentUrl === s.url
                ? 'bg-[#FF9FCB]/45 text-[#303B60]'
                : 'bg-[#F7EFFF] hover:bg-[#FF9FCB]/30'
            }`}
          >
            {s.label}
          </button>
        ))}
        {htmlFiles.map((hf) => (
          <button
            key={hf.id}
            type="button"
            onClick={() => navigateActiveTab(`vfs://${hf.name}`)}
            className="px-2 py-0.5 rounded-lg bg-[#D9EEFF] hover:bg-[#A8D8FF] text-[10px] font-mono shrink-0"
          >
            vfs://{hf.name}
          </button>
        ))}
      </div>

      {/* Viewport + Optional History / Settings Drawer */}
      <div className="flex-1 bg-white relative overflow-hidden flex flex-col">
        {/* History Popover */}
        {openDrawer === 'history' && (
          <div className="absolute right-2 top-2 z-20 w-80 max-w-[92%] max-h-[82%] overflow-y-auto rounded-2xl bg-[#FFF8F5]/98 border-2 border-[#FF9FCB] shadow-xl p-3 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-[10px] text-[#FF6FAD]">HISTORY &amp; RECENT TABS</span>
              <div className="flex items-center gap-1">
                {prefs.history.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setPrefs((prev) => ({ ...prev, history: [], recentTabs: [] }))
                    }
                    className="px-2 py-0.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-bold flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" /> Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpenDrawer('none')}
                  className="p-1 rounded-lg bg-white border border-[#D9EEFF]"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>

            {prefs.recentTabs.length > 0 && (
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-[#54608C] uppercase">Recently Opened Tabs</p>
                {prefs.recentTabs.slice(0, 6).map((rt) => (
                  <button
                    key={rt.id}
                    type="button"
                    onClick={() => handleNewTab(rt.url)}
                    className="w-full text-left px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#E6F4FF] border border-[#D9EEFF] flex items-center justify-between gap-2"
                  >
                    <span className="truncate font-semibold">{rt.title}</span>
                    <span className="text-[9px] text-[#6A739C] shrink-0">{rt.recordedAt}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-1">
              <p className="text-[10px] font-bold text-[#54608C] uppercase">Recently Visited URLs</p>
              {prefs.history.length === 0 ? (
                <p className="text-[11px] text-[#6A739C] py-3 text-center">
                  No browsing history yet. Search Google or visit a URL!
                </p>
              ) : (
                prefs.history.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => navigateActiveTab(h.url)}
                    className="w-full text-left px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#FFF0F7] border border-[#FF9FCB]/35 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{h.title}</p>
                      <p className="truncate text-[9px] font-mono text-[#6A739C]">{h.url}</p>
                    </div>
                    <span className="text-[9px] text-[#6A739C] shrink-0">{h.visitedAt}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* Settings Popover */}
        {openDrawer === 'settings' && (
          <div className="absolute right-2 top-2 z-20 w-80 max-w-[92%] rounded-2xl bg-[#FFF8F5]/98 border-2 border-[#A8D8FF] shadow-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-[10px] text-[#303B60]">BROWSER SETTINGS</span>
              <button
                type="button"
                onClick={() => setOpenDrawer('none')}
                className="p-1 rounded-lg bg-white border border-[#D9EEFF]"
              >
                <X className="w-3 h-3" />
              </button>
            </div>

            <form onSubmit={handleSaveHomepage} className="space-y-1.5">
              <label className="text-[10px] font-bold text-[#54608C] block">
                Homepage URL (Default: Google)
              </label>
              <input
                type="text"
                value={homepageDraft}
                onChange={(e) => setHomepageDraft(e.target.value)}
                placeholder="https://www.google.com/"
                className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-[#CDBBFF] font-mono text-[11px] focus:outline-none focus:border-[#FF6FAD]"
              />
              <div className="flex gap-1.5">
                <button
                  type="submit"
                  className="flex-1 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-bold text-[10px]"
                >
                  Save Homepage
                </button>
                <button
                  type="button"
                  onClick={handleResetHomepageToGoogle}
                  className="px-2.5 py-1.5 rounded-xl bg-[#D9EEFF] text-[#303B60] font-bold text-[10px]"
                >
                  Reset to Google
                </button>
              </div>
            </form>

            <label className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white border border-[#D9EEFF] cursor-pointer">
              <span className="text-[11px] font-semibold">
                Auto-open Google searches in external tab
              </span>
              <input
                type="checkbox"
                checked={prefs.autoOpenBlockedSearch}
                onChange={(e) =>
                  setPrefs((prev) => ({ ...prev, autoOpenBlockedSearch: e.target.checked }))
                }
                className="accent-[#FF6FAD]"
              />
            </label>
          </div>
        )}

        {/* 1. LOCAL VFS HTML FILE */}
        {isVfsPage ? (
          vfsFile ? (
            <iframe
              key={`${vfsFile.id}-${resolvedActiveTab.reloadNonce}`}
              title={vfsFile.name}
              sandbox="allow-scripts"
              srcDoc={vfsFile.content ?? ''}
              className="w-full h-full border-0"
            />
          ) : (
            <div className="h-full flex items-center justify-center opacity-60">
              VFS file not found: {currentUrl}
            </div>
          )
        ) : isGoogleHome && !resolvedActiveTab.forceEmbed ? (
          /* 2. GOOGLE DEFAULT HOMEPAGE (https://www.google.com/) */
          <div className="flex-1 overflow-y-auto bg-gradient-to-b from-white via-[#FFF9FC] to-[#F4FAFF] flex flex-col items-center justify-center p-5 text-center">
            <div className="w-full max-w-lg space-y-5">
              {/* Classic Multicolored Google Wordmark */}
              <div
                className="text-4xl sm:text-5xl font-bold tracking-tight select-none"
                aria-label="Google"
              >
                <span className="text-[#4285F4]">G</span>
                <span className="text-[#EA4335]">o</span>
                <span className="text-[#FBBC05]">o</span>
                <span className="text-[#4285F4]">g</span>
                <span className="text-[#34A853]">l</span>
                <span className="text-[#EA4335]">e</span>
              </div>

              {/* Real Google Search Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!googleSearchDraft.trim()) {
                    openExternalUrl(DEFAULT_BROWSER_HOMEPAGE);
                    return;
                  }
                  navigateActiveTab(buildGoogleSearchUrl(googleSearchDraft), {
                    allowExternalPopup: true,
                  });
                }}
                className="space-y-3"
              >
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#75BDF5]" />
                  <input
                    type="text"
                    value={googleSearchDraft}
                    onChange={(e) => setGoogleSearchDraft(e.target.value)}
                    placeholder="Search Google or type a URL..."
                    aria-label="Google Search"
                    className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border-2 border-[#D9EEFF] focus:border-[#FF9FCB] shadow-sm text-xs sm:text-sm focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-bold text-xs shadow hover:brightness-105 transition"
                  >
                    Google Search
                  </button>
                  <button
                    type="button"
                    onClick={() => openExternalUrl(DEFAULT_BROWSER_HOMEPAGE)}
                    className="px-4 py-2 rounded-xl bg-white border border-[#D9EEFF] hover:bg-[#FFF0F7] text-[#303B60] font-bold text-xs flex items-center gap-1.5 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#FF6FAD]" />
                    Open Google.com Externally
                  </button>
                </div>
              </form>

              {/* Honest Iframe Policy Notice */}
              <p className="text-[10px] text-[#6A739C] bg-white/85 border border-[#FF9FCB]/35 rounded-2xl px-3.5 py-2 leading-relaxed">
                Google blocks embedded iframes (<code className="font-mono">X-Frame-Options: SAMEORIGIN</code>). Searching here launches your real Google Search results in an external browser tab while keeping your query and navigation history inside DreamOS Browser.
              </p>
            </div>
          </div>
        ) : isGoogleSearch && !resolvedActiveTab.forceEmbed ? (
          /* 3. REAL GOOGLE SEARCH FALLBACK CARD (Zero fake search results!) */
          <div className="flex-1 overflow-y-auto bg-gradient-to-b from-[#FFF9FC] to-[#F4FAFF] flex items-center justify-center p-5">
            <div className="w-full max-w-lg rounded-3xl bg-white border-2 border-[#A8D8FF] shadow-md p-5 space-y-4 text-center">
              <div className="text-2xl font-bold tracking-tight select-none">
                <span className="text-[#4285F4]">G</span>
                <span className="text-[#EA4335]">o</span>
                <span className="text-[#FBBC05]">o</span>
                <span className="text-[#4285F4]">g</span>
                <span className="text-[#34A853]">l</span>
                <span className="text-[#EA4335]">e</span>
                <span className="text-[#54608C] text-base ml-1.5">Search</span>
              </div>

              <div className="p-3 rounded-2xl bg-[#FFF8F5] border border-[#FF9FCB]/45 space-y-1">
                <p className="text-[10px] uppercase font-bold text-[#FF6FAD]">
                  {resolvedActiveTab.openedExternallyAt
                    ? `Opened in External Tab at ${resolvedActiveTab.openedExternallyAt}`
                    : 'External Google Search Ready'}
                </p>
                <p className="text-sm font-bold text-[#303B60]">
                  Query: &ldquo;{googleQuery || 'Google'}&rdquo;
                </p>
                <p className="text-[10px] font-mono text-[#6A739C] break-all">{currentUrl}</p>
              </div>

              <p className="text-[11px] text-[#54608C] leading-relaxed">
                Google prevents search pages from loading inside embedded iframes (<code className="font-mono">X-Frame-Options: SAMEORIGIN</code>). Click below to view your real Google search results in a new browser tab.
              </p>

              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => openExternalUrl(currentUrl)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-bold text-xs shadow flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open Google Search in External Tab
                </button>
                <button
                  type="button"
                  onClick={handleGoHome}
                  className="px-3.5 py-2 rounded-xl bg-[#F7EFFF] text-[#303B60] font-bold text-xs"
                >
                  Back to Google Home
                </button>
              </div>

              {/* Quick Search Again Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!googleSearchDraft.trim()) return;
                  navigateActiveTab(buildGoogleSearchUrl(googleSearchDraft), {
                    allowExternalPopup: true,
                  });
                }}
                className="flex gap-1.5 pt-2 border-t border-[#D9EEFF]"
              >
                <input
                  type="text"
                  value={googleSearchDraft}
                  onChange={(e) => setGoogleSearchDraft(e.target.value)}
                  placeholder="Search something else on Google..."
                  className="flex-1 px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF] text-xs focus:outline-none focus:border-[#FF6FAD]"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-[#303B60] text-white font-bold text-xs"
                >
                  Search
                </button>
              </form>
            </div>
          </div>
        ) : isKnownBlocked && !resolvedActiveTab.forceEmbed ? (
          /* 4. HONEST IFRAME-BLOCKED WEBSITE NOTICE (e.g. GitHub, MDN, YouTube) */
          <div className="flex-1 overflow-y-auto bg-gradient-to-b from-[#FFF8F5] to-[#EBF6FF] flex items-center justify-center p-5">
            <div className="w-full max-w-md rounded-3xl bg-white border-2 border-[#FF9FCB]/60 shadow-md p-5 space-y-3.5 text-center">
              <div className="w-11 h-11 rounded-2xl bg-[#FFF0F7] text-[#FF6FAD] flex items-center justify-center mx-auto">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-pixel text-xs text-[#303B60]">
                  EMBEDDED VIEW BLOCKED BY SITE SECURITY
                </h3>
                <p className="text-[11px] text-[#54608C] mt-1.5 leading-relaxed">
                  <strong>{getDisplayTitleForUrl(currentUrl)}</strong> blocks embedded browser frames via{' '}
                  <code className="font-mono">X-Frame-Options</code> /{' '}
                  <code className="font-mono">Content-Security-Policy</code>, so it cannot be displayed directly inside DreamOS Browser.
                </p>
              </div>
              <p className="text-[10px] font-mono text-[#6A739C] bg-[#F7EFFF] px-3 py-1.5 rounded-xl break-all">
                {currentUrl}
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => openExternalUrl(currentUrl)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-bold text-xs shadow flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open in External Tab
                </button>
                <button
                  type="button"
                  onClick={handleTryForceEmbed}
                  className="px-3.5 py-2 rounded-xl bg-white border border-[#D9EEFF] hover:bg-[#F7EFFF] text-[#54608C] font-bold text-[11px]"
                >
                  Try Frame Anyway
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* 5. LIVE EMBEDDED IFRAME FOR PERMITTED SITES (e.g. wikipedia.org, example.com) */
          <>
            <div className="px-3 py-1 bg-[#FFF0F7] border-b border-[#FF9FCB]/35 text-[10px] flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 opacity-85 truncate">
                <Globe className="w-3 h-3 text-[#75BDF5] shrink-0" />
                <span>
                  Embedded view · If this site appears blank, it may block iframes via X-Frame-Options/CSP.
                </span>
              </span>
              <button
                type="button"
                onClick={() => openExternalUrl(currentUrl)}
                className="text-[#FF6FAD] font-bold underline shrink-0"
              >
                Open in External Tab ↗
              </button>
            </div>
            <iframe
              key={`${currentTabId}-${currentUrl}-${resolvedActiveTab.reloadNonce}`}
              title="DreamOS Embedded Browser"
              src={currentUrl}
              onLoad={() => setIframeLoading(false)}
              onError={() => setIframeLoading(false)}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              referrerPolicy="no-referrer"
              className="w-full flex-1 border-0 bg-white"
            />
          </>
        )}
      </div>
    </div>
  );
};
