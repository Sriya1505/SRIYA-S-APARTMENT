import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  CodeFileLang,
  OSAppId,
  OSNote,
  OSNotification,
  OSSettings,
  OSTodoCategory,
  OSTodoItem,
  OSWindowState,
  RealGitHubEvent,
  RealGitHubRepo,
  RealGitHubUser,
  VfsNode,
} from './osTypes';
import {
  PROJECTS_ID,
  initVfs,
  vfsCopyNodeRecursive,
  vfsCreateFile,
  vfsCreateFolder,
  vfsDeleteNodeRecursive,
  vfsMoveNode,
  vfsRenameNode,
  vfsUpdateFile,
} from './vfs';

const OS_SETTINGS_KEY = 'dream-os-settings-v1';
const OS_NOTES_KEY = 'dream-os-notes-v1';
const OS_TODOS_KEY = 'dream-os-todos-v1';
const OS_STATS_KEY = 'dream-os-stats-v1';
const OS_RECENT_KEY = 'dream-os-recent-apps-v1';
const OS_GH_USER_KEY = 'dream-os-github-public-user'; // Only public username, NEVER any access token!

export const DEFAULT_OS_SETTINGS: OSSettings = {
  wallpaper: 'cotton-candy',
  theme: 'pastel-day',
  accentColor: '#FF6FAD',
  showDesktopIcons: true,
  iconSize: 'md',
  taskbarStyle: 'pastel',
  clockFormat: '12h',
  fontFamily: 'sans',
  fontSize: 'md',
  soundEnabled: true,
  volume: 65,
};

const APP_TITLES: Record<OSAppId, string> = {
  code: 'DreamCode Studio',
  files: 'File Explorer',
  terminal: 'Virtual Terminal',
  browser: 'DreamOS Browser',
  notes: 'Notes',
  calculator: 'Calculator',
  calendar: 'Calendar',
  todo: 'To-Do List',
  text: 'Text Editor',
  images: 'Image Viewer',
  github: 'GitHub',
  settings: 'OS Settings',
};

const APP_DEFAULT_SIZE: Record<OSAppId, { w: number; h: number }> = {
  code: { w: 940, h: 590 },
  files: { w: 780, h: 500 },
  terminal: { w: 680, h: 440 },
  browser: { w: 820, h: 540 },
  notes: { w: 700, h: 480 },
  calculator: { w: 360, h: 510 },
  calendar: { w: 780, h: 530 },
  todo: { w: 660, h: 500 },
  text: { w: 740, h: 500 },
  images: { w: 780, h: 520 },
  github: { w: 820, h: 540 },
  settings: { w: 690, h: 510 },
};

interface OSRealStats {
  filesSaved: number;
  projectsRun: number;
}

interface OSContextValue {
  // Virtual Filesystem (IndexedDB)
  vfsNodes: VfsNode[];
  vfsReady: boolean;
  activeCodeFileId: string | null;
  openCodeTabIds: string[];
  setActiveCodeFileId: (id: string | null) => void;
  closeCodeTab: (id: string) => void;
  activeTextFileId: string | null;
  setActiveTextFileId: (id: string | null) => void;
  activeImageId: string | null;
  setActiveImageId: (id: string | null) => void;
  createFolder: (parentId: string, name: string) => Promise<VfsNode | null>;
  createFile: (
    parentId: string,
    name: string,
    content?: string,
    lang?: CodeFileLang,
    mimeType?: string
  ) => Promise<VfsNode | null>;
  saveFile: (id: string, content: string, silent?: boolean) => Promise<void>;
  renameNode: (id: string, newName: string) => Promise<void>;
  moveNode: (id: string, newParentId: string) => Promise<boolean>;
  copyNode: (id: string, destParentId: string, newName?: string) => Promise<boolean>;
  deleteNode: (id: string) => Promise<void>;
  openFileInEditor: (fileId: string) => void;
  openFileInTextEditor: (fileId: string) => void;
  openImageInViewer: (fileId: string) => void;
  // Window Manager
  windows: OSWindowState[];
  recentApps: OSAppId[];
  openApp: (appId: OSAppId) => void;
  closeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  toggleMinimize: (id: string) => void;
  toggleMaximize: (id: string) => void;
  moveWindow: (id: string, x: number, y: number) => void;
  resizeWindow: (id: string, w: number, h: number) => void;
  // Notes (persisted, starts empty)
  notes: OSNote[];
  createNote: (category?: string) => OSNote;
  updateNote: (
    id: string,
    patch: { title?: string; body?: string; category?: string; pinned?: boolean }
  ) => void;
  deleteNote: (id: string) => void;
  // To-Do List (persisted, starts empty)
  todos: OSTodoItem[];
  addTodo: (
    text: string,
    category: OSTodoCategory,
    priority: OSTodoItem['priority'],
    extra?: { description?: string; dueDate?: string }
  ) => void;
  updateTodo: (id: string, patch: Partial<Omit<OSTodoItem, 'id' | 'createdAt'>>) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  // Settings & Notifications
  settings: OSSettings;
  updateSettings: (patch: Partial<OSSettings>) => void;
  resetDesktopPreferences: () => void;
  notifications: OSNotification[];
  pushOSNotification: (title: string, detail?: string) => void;
  clearNotifications: () => void;
  // Real work stats for Achievements
  osStats: OSRealStats;
  recordProjectRun: (fileName: string) => void;
  // Real GitHub Integration (no hardcoded stats, no tokens in localStorage!)
  githubUser: RealGitHubUser | null;
  githubRepos: RealGitHubRepo[];
  githubEvents: RealGitHubEvent[];
  githubLoading: boolean;
  githubError: string | null;
  connectGitHubPublic: (username: string) => Promise<void>;
  disconnectGitHub: () => void;
  // Live HTML preview sync for Developer Room Monitor 3
  lastPreviewFileName: string | null;
  setLastPreviewFileName: (name: string | null) => void;
}

const OSContext = createContext<OSContextValue | null>(null);

export const OSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [vfsNodes, setVfsNodes] = useState<VfsNode[]>([]);
  const [vfsReady, setVfsReady] = useState(false);
  const [activeCodeFileId, setActiveCodeFileIdRaw] = useState<string | null>(null);
  const [openCodeTabIds, setOpenCodeTabIds] = useState<string[]>([]);
  const [activeTextFileId, setActiveTextFileId] = useState<string | null>(null);
  const [activeImageId, setActiveImageId] = useState<string | null>(null);
  const [lastPreviewFileName, setLastPreviewFileName] = useState<string | null>(null);

  const [windows, setWindows] = useState<OSWindowState[]>([]);
  const [topZ, setTopZ] = useState(10);
  const [recentApps, setRecentApps] = useState<OSAppId[]>(() => {
    try {
      const raw = window.localStorage.getItem(OS_RECENT_KEY);
      return raw ? (JSON.parse(raw) as OSAppId[]) : [];
    } catch {
      return [];
    }
  });

  const [notes, setNotes] = useState<OSNote[]>(() => {
    try {
      const raw = window.localStorage.getItem(OS_NOTES_KEY);
      return raw ? (JSON.parse(raw) as OSNote[]) : [];
    } catch {
      return [];
    }
  });

  const [todos, setTodos] = useState<OSTodoItem[]>(() => {
    try {
      const raw = window.localStorage.getItem(OS_TODOS_KEY);
      return raw ? (JSON.parse(raw) as OSTodoItem[]) : [];
    } catch {
      return [];
    }
  });

  const [osStats, setOsStats] = useState<OSRealStats>(() => {
    try {
      const raw = window.localStorage.getItem(OS_STATS_KEY);
      return raw
        ? { filesSaved: 0, projectsRun: 0, ...(JSON.parse(raw) as Partial<OSRealStats>) }
        : { filesSaved: 0, projectsRun: 0 };
    } catch {
      return { filesSaved: 0, projectsRun: 0 };
    }
  });

  const [settings, setSettings] = useState<OSSettings>(() => {
    try {
      const raw = window.localStorage.getItem(OS_SETTINGS_KEY);
      return raw
        ? { ...DEFAULT_OS_SETTINGS, ...(JSON.parse(raw) as Partial<OSSettings>) }
        : DEFAULT_OS_SETTINGS;
    } catch {
      return DEFAULT_OS_SETTINGS;
    }
  });

  const [notifications, setNotifications] = useState<OSNotification[]>([]);

  // Real GitHub live data (empty until user explicitly connects!)
  const [githubUser, setGithubUser] = useState<RealGitHubUser | null>(null);
  const [githubRepos, setGithubRepos] = useState<RealGitHubRepo[]>([]);
  const [githubEvents, setGithubEvents] = useState<RealGitHubEvent[]>([]);
  const [githubLoading, setGithubLoading] = useState(false);
  const [githubError, setGithubError] = useState<string | null>(null);

  const pushOSNotification = useCallback((title: string, detail?: string) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setNotifications((prev) => [
      { id: `osn-${Date.now()}-${Math.random()}`, title, detail, time },
      ...prev.slice(0, 14),
    ]);
  }, []);

  const setActiveCodeFileId = useCallback((id: string | null) => {
    setActiveCodeFileIdRaw(id);
    if (id) {
      setOpenCodeTabIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
  }, []);

  const closeCodeTab = useCallback((id: string) => {
    setOpenCodeTabIds((prev) => {
      const next = prev.filter((tid) => tid !== id);
      setActiveCodeFileIdRaw((cur) => (cur === id ? next[next.length - 1] ?? null : cur));
      return next;
    });
  }, []);

  // Load IndexedDB Virtual Filesystem on boot
  useEffect(() => {
    initVfs()
      .then((nodes) => {
        setVfsNodes(nodes);
        setVfsReady(true);
        const firstFile = nodes.find((n) => n.type === 'file' && !n.mimeType?.startsWith('image/'));
        if (firstFile) {
          setActiveCodeFileIdRaw(firstFile.id);
          setOpenCodeTabIds([firstFile.id]);
        }
      })
      .catch(() => setVfsReady(true));
  }, []);

  // Persist notes, todos, stats, recent apps & OS settings
  useEffect(() => {
    try {
      window.localStorage.setItem(OS_NOTES_KEY, JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes]);

  useEffect(() => {
    try {
      window.localStorage.setItem(OS_TODOS_KEY, JSON.stringify(todos));
    } catch {
      // ignore
    }
  }, [todos]);

  useEffect(() => {
    try {
      window.localStorage.setItem(OS_STATS_KEY, JSON.stringify(osStats));
    } catch {
      // ignore
    }
  }, [osStats]);

  useEffect(() => {
    try {
      window.localStorage.setItem(OS_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(OS_RECENT_KEY, JSON.stringify(recentApps));
    } catch {
      // ignore
    }
  }, [recentApps]);

  // Real GitHub REST API fetch (strictly public unauthenticated endpoint — never stores secrets!)
  const connectGitHubPublic = useCallback(
    async (username: string) => {
      const clean = username.trim().replace(/^@/, '');
      if (!clean) return;
      setGithubLoading(true);
      setGithubError(null);
      try {
        const [uRes, rRes, eRes] = await Promise.all([
          fetch(`https://api.github.com/users/${encodeURIComponent(clean)}`),
          fetch(
            `https://api.github.com/users/${encodeURIComponent(clean)}/repos?sort=updated&per_page=20`
          ),
          fetch(
            `https://api.github.com/users/${encodeURIComponent(clean)}/events/public?per_page=10`
          ),
        ]);

        if (!uRes.ok) {
          throw new Error(
            uRes.status === 404
              ? `GitHub user "${clean}" was not found.`
              : `GitHub API returned status ${uRes.status}.`
          );
        }

        const userData = (await uRes.json()) as RealGitHubUser;
        const reposData = rRes.ok ? ((await rRes.json()) as RealGitHubRepo[]) : [];
        const eventsData = eRes.ok ? ((await eRes.json()) as RealGitHubEvent[]) : [];

        setGithubUser(userData);
        setGithubRepos(Array.isArray(reposData) ? reposData : []);
        setGithubEvents(Array.isArray(eventsData) ? eventsData : []);
        window.localStorage.setItem(OS_GH_USER_KEY, userData.login);
        pushOSNotification(
          'GitHub Connected',
          `Loaded @${userData.login} (${reposData.length} repos)`
        );
      } catch (err) {
        setGithubError(err instanceof Error ? err.message : 'Unable to reach GitHub API.');
      } finally {
        setGithubLoading(false);
      }
    },
    [pushOSNotification]
  );

  useEffect(() => {
    const savedUser = window.localStorage.getItem(OS_GH_USER_KEY);
    if (savedUser) {
      connectGitHubPublic(savedUser);
    }
  }, [connectGitHubPublic]);

  const disconnectGitHub = useCallback(() => {
    window.localStorage.removeItem(OS_GH_USER_KEY);
    setGithubUser(null);
    setGithubRepos([]);
    setGithubEvents([]);
    setGithubError(null);
    pushOSNotification('GitHub Disconnected');
  }, [pushOSNotification]);

  // VFS Operations
  const createFolder = useCallback(
    async (parentId: string, name: string) => {
      if (!name.trim()) return null;
      const node = await vfsCreateFolder(parentId, name);
      setVfsNodes((prev) => [...prev, node]);
      pushOSNotification('Folder Created', node.name);
      return node;
    },
    [pushOSNotification]
  );

  const createFile = useCallback(
    async (
      parentId: string,
      name: string,
      content = '',
      lang?: CodeFileLang,
      mimeType?: string
    ) => {
      if (!name.trim()) return null;
      const node = await vfsCreateFile(parentId || PROJECTS_ID, name, content, lang, mimeType);
      setVfsNodes((prev) => [...prev, node]);
      pushOSNotification('File Created', node.name);
      return node;
    },
    [pushOSNotification]
  );

  const saveFile = useCallback(
    async (id: string, content: string, silent = false) => {
      const target = vfsNodes.find((n) => n.id === id);
      if (!target) return;
      const updated = await vfsUpdateFile(target, content);
      setVfsNodes((prev) => prev.map((n) => (n.id === id ? updated : n)));
      setOsStats((prev) => ({ ...prev, filesSaved: prev.filesSaved + 1 }));
      if (!silent) {
        pushOSNotification('File Saved', updated.name);
      }
    },
    [vfsNodes, pushOSNotification]
  );

  const renameNode = useCallback(
    async (id: string, newName: string) => {
      const target = vfsNodes.find((n) => n.id === id);
      if (!target || !newName.trim()) return;
      const updated = await vfsRenameNode(target, newName);
      setVfsNodes((prev) => prev.map((n) => (n.id === id ? updated : n)));
      pushOSNotification('Renamed', updated.name);
    },
    [vfsNodes, pushOSNotification]
  );

  const moveNode = useCallback(
    async (id: string, newParentId: string): Promise<boolean> => {
      const target = vfsNodes.find((n) => n.id === id);
      if (!target) return false;
      const updated = await vfsMoveNode(vfsNodes, target, newParentId);
      if (!updated) return false;
      setVfsNodes((prev) => prev.map((n) => (n.id === id ? updated : n)));
      const dest = vfsNodes.find((n) => n.id === newParentId);
      pushOSNotification('Moved Item', `${updated.name} → ${dest?.name ?? 'folder'}`);
      return true;
    },
    [vfsNodes, pushOSNotification]
  );

  const copyNode = useCallback(
    async (id: string, destParentId: string, newName?: string): Promise<boolean> => {
      const source = vfsNodes.find((n) => n.id === id);
      if (!source) return false;
      const copies = await vfsCopyNodeRecursive(vfsNodes, source, destParentId, newName);
      if (copies.length === 0) return false;
      setVfsNodes((prev) => [...prev, ...copies]);
      pushOSNotification('Copied Item', `${copies[0].name}`);
      return true;
    },
    [vfsNodes, pushOSNotification]
  );

  const deleteNode = useCallback(
    async (id: string) => {
      const removed = await vfsDeleteNodeRecursive(vfsNodes, id);
      if (removed.length === 0) return;
      const removedSet = new Set(removed);
      setVfsNodes((prev) => prev.filter((n) => !removedSet.has(n.id)));
      setOpenCodeTabIds((prev) => prev.filter((tid) => !removedSet.has(tid)));
      if (activeCodeFileId && removedSet.has(activeCodeFileId)) {
        setActiveCodeFileIdRaw(null);
      }
      if (activeTextFileId && removedSet.has(activeTextFileId)) {
        setActiveTextFileId(null);
      }
      pushOSNotification('Deleted Item', `${removed.length} item(s) removed`);
    },
    [vfsNodes, activeCodeFileId, activeTextFileId, pushOSNotification]
  );

  // Window Manager
  const openApp = useCallback(
    (appId: OSAppId) => {
      setRecentApps((prev) => [appId, ...prev.filter((a) => a !== appId)].slice(0, 6));
      setTopZ((z) => z + 1);
      const nextZ = topZ + 1;
      setWindows((prev) => {
        const existing = prev.find((w) => w.appId === appId);
        if (existing) {
          return prev.map((w) =>
            w.id === existing.id ? { ...w, minimized: false, zIndex: nextZ } : w
          );
        }
        const size = APP_DEFAULT_SIZE[appId];
        const offset = (prev.length % 5) * 24;
        return [
          ...prev,
          {
            id: `win-${appId}`,
            appId,
            title: APP_TITLES[appId],
            x: 56 + offset,
            y: 26 + offset,
            w: size.w,
            h: size.h,
            minimized: false,
            maximized: false,
            zIndex: nextZ,
          },
        ];
      });
    },
    [topZ]
  );

  const openFileInEditor = useCallback(
    (fileId: string) => {
      setActiveCodeFileId(fileId);
      openApp('code');
    },
    [openApp, setActiveCodeFileId]
  );

  const openFileInTextEditor = useCallback(
    (fileId: string) => {
      setActiveTextFileId(fileId);
      openApp('text');
    },
    [openApp]
  );

  const openImageInViewer = useCallback(
    (fileId: string) => {
      setActiveImageId(fileId);
      openApp('images');
    },
    [openApp]
  );

  const closeWindow = useCallback((id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const focusWindow = useCallback(
    (id: string) => {
      setTopZ((z) => z + 1);
      const nextZ = topZ + 1;
      setWindows((prev) =>
        prev.map((w) => (w.id === id ? { ...w, minimized: false, zIndex: nextZ } : w))
      );
    },
    [topZ]
  );

  const toggleMinimize = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, minimized: !w.minimized } : w))
    );
  }, []);

  const toggleMaximize = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, maximized: !w.maximized } : w))
    );
  }, []);

  const moveWindow = useCallback((id: string, x: number, y: number) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, x, y } : w)));
  }, []);

  const resizeWindow = useCallback((id: string, w: number, h: number) => {
    setWindows((prev) =>
      prev.map((win) =>
        win.id === id ? { ...win, w: Math.max(320, w), h: Math.max(260, h) } : win
      )
    );
  }, []);

  // Notes
  const createNote = useCallback((category = 'Study') => {
    const now = Date.now();
    const note: OSNote = {
      id: `note-${now}-${Math.random().toString(36).slice(2, 4)}`,
      title: 'Untitled Note',
      body: '',
      category,
      pinned: false,
      createdAt: now,
      updatedAt: now,
    };
    setNotes((prev) => [note, ...prev]);
    return note;
  }, []);

  const updateNote = useCallback(
    (id: string, patch: { title?: string; body?: string; category?: string; pinned?: boolean }) => {
      setNotes((prev) =>
        prev.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n))
      );
    },
    []
  );

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // Todos
  const addTodo = useCallback(
    (
      text: string,
      category: OSTodoCategory,
      priority: OSTodoItem['priority'],
      extra?: { description?: string; dueDate?: string }
    ) => {
      const clean = text.trim();
      if (!clean) return;
      setTodos((prev) => [
        {
          id: `todo-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          text: clean,
          description: extra?.description?.trim() || '',
          dueDate: extra?.dueDate || '',
          category,
          priority,
          done: false,
          createdAt: Date.now(),
        },
        ...prev,
      ]);
      pushOSNotification('Task Added', clean);
    },
    [pushOSNotification]
  );

  const updateTodo = useCallback(
    (id: string, patch: Partial<Omit<OSTodoItem, 'id' | 'createdAt'>>) => {
      setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    },
    []
  );

  const toggleTodo = useCallback((id: string) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }, []);

  const deleteTodo = useCallback((id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const recordProjectRun = useCallback(
    (fileName: string) => {
      setLastPreviewFileName(fileName);
      setOsStats((prev) => ({ ...prev, projectsRun: prev.projectsRun + 1 }));
      pushOSNotification('Live Preview Running', fileName);
    },
    [pushOSNotification]
  );

  const updateSettings = useCallback((patch: Partial<OSSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetDesktopPreferences = useCallback(() => {
    setSettings(DEFAULT_OS_SETTINGS);
    setWindows([]);
    setNotifications([]);
    setRecentApps([]);
    pushOSNotification('Desktop Reset', 'Restored default appearance & closed open windows.');
  }, [pushOSNotification]);

  const clearNotifications = useCallback(() => setNotifications([]), []);

  return (
    <OSContext.Provider
      value={{
        vfsNodes,
        vfsReady,
        activeCodeFileId,
        openCodeTabIds,
        setActiveCodeFileId,
        closeCodeTab,
        activeTextFileId,
        setActiveTextFileId,
        activeImageId,
        setActiveImageId,
        createFolder,
        createFile,
        saveFile,
        renameNode,
        moveNode,
        copyNode,
        deleteNode,
        openFileInEditor,
        openFileInTextEditor,
        openImageInViewer,
        windows,
        recentApps,
        openApp,
        closeWindow,
        focusWindow,
        toggleMinimize,
        toggleMaximize,
        moveWindow,
        resizeWindow,
        notes,
        createNote,
        updateNote,
        deleteNote,
        todos,
        addTodo,
        updateTodo,
        toggleTodo,
        deleteTodo,
        settings,
        updateSettings,
        resetDesktopPreferences,
        notifications,
        pushOSNotification,
        clearNotifications,
        osStats,
        recordProjectRun,
        githubUser,
        githubRepos,
        githubEvents,
        githubLoading,
        githubError,
        connectGitHubPublic,
        disconnectGitHub,
        lastPreviewFileName,
        setLastPreviewFileName,
      }}
    >
      {children}
    </OSContext.Provider>
  );
};

export function useOS() {
  const ctx = useContext(OSContext);
  if (!ctx) throw new Error('useOS must be used within OSProvider');
  return ctx;
}
