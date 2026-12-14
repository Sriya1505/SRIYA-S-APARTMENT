import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Calculator,
  CalendarDays,
  CheckSquare,
  Code2,
  FileText,
  FolderOpen,
  Github,
  Globe,
  Image as ImageIcon,
  LogOut,
  Maximize2,
  Minimize2,
  Minus,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  StickyNote,
  Terminal,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useMobile } from '../mobile/MobileContext';
import { useOS } from './OSContext';
import { OSAppId, OSWallpaperId, OSWindowState } from './osTypes';
import { DESKTOP_ID } from './vfs';
import { BrowserApp } from './apps/BrowserApp';
import { CalculatorApp } from './apps/CalculatorApp';
import { CalendarApp } from './apps/CalendarApp';
import { CodeEditor } from './apps/CodeEditor';
import { FileExplorer } from './apps/FileExplorer';
import { GitHubIntegration } from './apps/GitHubIntegration';
import { ImageViewerApp } from './apps/ImageViewerApp';
import { NotesApp } from './apps/NotesApp';
import { OSSettingsApp } from './apps/OSSettingsApp';
import { TextEditorApp } from './apps/TextEditorApp';
import { TodoApp } from './apps/TodoApp';
import { VirtualTerminal } from './apps/VirtualTerminal';

const WALLPAPER_STYLES: Record<OSWallpaperId, string> = {
  'cotton-candy': 'linear-gradient(135deg, #FF9FCB 0%, #CDBBFF 50%, #A8D8FF 100%)',
  'sakura-sky': 'linear-gradient(180deg, #86CAFF 0%, #D9EEFF 55%, #FFD6EB 100%)',
  'lavender-mist': 'linear-gradient(135deg, #CDBBFF 0%, #FFF8F5 52%, #FF9FCB 100%)',
  'peach-clouds': 'linear-gradient(135deg, #FFD1A9 0%, #FFEBF4 50%, #CDBBFF 100%)',
  'midnight-rgb': 'linear-gradient(135deg, #161C38 0%, #303B60 55%, #6B4785 100%)',
  'pastel-grid':
    'radial-gradient(circle at 20% 20%, #FFEBF4, #D9EEFF 60%, #CDBBFF 100%)',
};

const DESKTOP_APPS: { id: OSAppId; label: string; icon: React.ReactNode; color: string }[] = [
  { id: 'code', label: 'Code Editor', icon: <Code2 className="w-5 h-5" />, color: '#FF6FAD' },
  { id: 'files', label: 'File Explorer', icon: <FolderOpen className="w-5 h-5" />, color: '#75BDF5' },
  { id: 'terminal', label: 'Terminal', icon: <Terminal className="w-5 h-5" />, color: '#303B60' },
  { id: 'notes', label: 'Notes', icon: <StickyNote className="w-5 h-5" />, color: '#FF9FCB' },
  { id: 'text', label: 'Text Editor', icon: <FileText className="w-5 h-5" />, color: '#5CC99F' },
  { id: 'todo', label: 'To-Do List', icon: <CheckSquare className="w-5 h-5" />, color: '#9C83F0' },
  { id: 'calendar', label: 'Calendar', icon: <CalendarDays className="w-5 h-5" />, color: '#FF8FB8' },
  { id: 'calculator', label: 'Calculator', icon: <Calculator className="w-5 h-5" />, color: '#64C7B0' },
  { id: 'images', label: 'Image Viewer', icon: <ImageIcon className="w-5 h-5" />, color: '#B388EB' },
  { id: 'browser', label: 'Browser', icon: <Globe className="w-5 h-5" />, color: '#75BDF5' },
  { id: 'github', label: 'GitHub', icon: <Github className="w-5 h-5" />, color: '#303B60' },
  { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" />, color: '#8CC9FA' },
];

interface VirtualComputerProps {
  initialApp?: OSAppId;
  onExitComputer: () => void;
}

const DraggableWindow: React.FC<{ win: OSWindowState }> = ({ win }) => {
  const {
    closeWindow,
    focusWindow,
    toggleMinimize,
    toggleMaximize,
    moveWindow,
    resizeWindow,
    settings,
  } = useOS();
  const { isMobileViewport } = useMobile();
  const effectiveMaximized = win.maximized || isMobileViewport;
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null
  );
  const resizeRef = useRef<{ startX: number; startY: number; origW: number; origH: number } | null>(
    null
  );

  const onHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (effectiveMaximized) return;
    focusWindow(win.id);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: win.x,
      origY: win.y,
    };
    const onMove = (ev: PointerEvent) => {
      if (!dragRef.current) return;
      const nx = Math.max(0, dragRef.current.origX + (ev.clientX - dragRef.current.startX));
      const ny = Math.max(0, dragRef.current.origY + (ev.clientY - dragRef.current.startY));
      moveWindow(win.id, nx, ny);
    };
    const onUp = () => {
      dragRef.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const onResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (effectiveMaximized) return;
    e.stopPropagation();
    focusWindow(win.id);
    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origW: win.w,
      origH: win.h,
    };
    const onMove = (ev: PointerEvent) => {
      if (!resizeRef.current) return;
      const nw = resizeRef.current.origW + (ev.clientX - resizeRef.current.startX);
      const nh = resizeRef.current.origH + (ev.clientY - resizeRef.current.startY);
      resizeWindow(win.id, nw, nh);
    };
    const onUp = () => {
      resizeRef.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  if (win.minimized) return null;

  const renderContent = () => {
    switch (win.appId) {
      case 'code':
        return <CodeEditor />;
      case 'files':
        return <FileExplorer />;
      case 'terminal':
        return <VirtualTerminal />;
      case 'browser':
        return <BrowserApp />;
      case 'notes':
        return <NotesApp />;
      case 'calculator':
        return <CalculatorApp />;
      case 'calendar':
        return <CalendarApp />;
      case 'todo':
        return <TodoApp />;
      case 'text':
        return <TextEditorApp />;
      case 'images':
        return <ImageViewerApp />;
      case 'github':
        return <GitHubIntegration />;
      case 'settings':
        return <OSSettingsApp />;
    }
  };

  const titleBarTheme =
    settings.theme === 'midnight-navy'
      ? 'bg-gradient-to-r from-[#232A4D] via-[#303B60] to-[#3A2B5E] text-[#FFF8F5] border-[#CDBBFF]/35'
      : settings.theme === 'lavender-dusk'
      ? 'bg-gradient-to-r from-[#EBDDFD] via-[#F7EFFF] to-[#FFE4F0] text-[#303B60] border-[#CDBBFF]/60'
      : 'bg-gradient-to-r from-[#FFEBF4] via-[#F7EFFF] to-[#D9EEFF] text-[#303B60] border-[#FF9FCB]/45';

  return (
    <div
      onMouseDown={() => focusWindow(win.id)}
      style={
        effectiveMaximized
          ? { left: 4, top: 4, right: 4, bottom: 56, zIndex: win.zIndex }
          : {
              left: win.x,
              top: win.y,
              width: `min(${win.w}px, calc(100vw - 24px))`,
              height: `min(${win.h}px, calc(100dvh - 86px))`,
              zIndex: win.zIndex,
            }
      }
      className="absolute flex flex-col rounded-2xl overflow-hidden border-2 border-[#FF9FCB]/80 shadow-[0_18px_50px_rgba(48,59,96,0.34)] bg-[#FFF8F5]"
    >
      <div
        onPointerDown={onHeaderPointerDown}
        onDoubleClick={() => toggleMaximize(win.id)}
        className={`px-3 py-2 border-b flex items-center justify-between select-none cursor-grab active:cursor-grabbing ${titleBarTheme}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: settings.accentColor || '#FF6FAD' }}
          />
          <span className="font-pixel text-[11px] truncate">{win.title}</span>
        </div>
        <div className="flex items-center gap-1" onPointerDown={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => toggleMinimize(win.id)}
            className="p-1 rounded-lg hover:bg-white/40"
            title="Minimize"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => toggleMaximize(win.id)}
            className="p-1 rounded-lg hover:bg-white/40"
            title="Maximize / Restore"
          >
            {win.maximized ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => closeWindow(win.id)}
            className="p-1 rounded-lg hover:bg-[#FF6FAD] hover:text-white"
            title="Close"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden">{renderContent()}</div>

      {/* Bottom-Right Resize Handle */}
      {!effectiveMaximized && (
        <div
          onPointerDown={onResizePointerDown}
          title="Drag to resize window"
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize flex items-end justify-end p-0.5 select-none"
        >
          <span className="w-2.5 h-2.5 border-r-2 border-b-2 border-[#303B60]/45 rounded-br-sm" />
        </div>
      )}
    </div>
  );
};

export const VirtualComputer: React.FC<VirtualComputerProps> = ({
  initialApp,
  onExitComputer,
}) => {
  const {
    windows,
    recentApps,
    openApp,
    focusWindow,
    toggleMinimize,
    createFolder,
    settings,
    updateSettings,
    notifications,
    clearNotifications,
  } = useOS();
  const { isMobileViewport } = useMobile();

  const [booting, setBooting] = useState(true);
  const [startOpen, setStartOpen] = useState(false);
  const [startSearch, setStartSearch] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [volumeOpen, setVolumeOpen] = useState(false);
  const [selectedIconId, setSelectedIconId] = useState<OSAppId | null>(null);
  const [draggedIconId, setDraggedIconId] = useState<OSAppId | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    appId?: OSAppId;
  } | null>(null);
  const [clock, setClock] = useState(() => new Date());

  // Smooth monitor turn-on boot animation
  useEffect(() => {
    if (!booting) return;
    const id = window.setTimeout(() => setBooting(false), 520);
    return () => window.clearTimeout(id);
  }, [booting]);

  useEffect(() => {
    if (initialApp) openApp(initialApp);
  }, [initialApp]);

  useEffect(() => {
    const id = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Keyboard shortcuts (Enter opens selected icon, Escape closes popovers)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'Enter' && selectedIconId) {
        openApp(selectedIconId);
      } else if (e.key === 'Escape') {
        setStartOpen(false);
        setNotifOpen(false);
        setVolumeOpen(false);
        setContextMenu(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIconId, openApp]);

  const orderedApps = useMemo(() => {
    if (!settings.iconOrder || settings.iconOrder.length === 0) return DESKTOP_APPS;
    const map = new Map(DESKTOP_APPS.map((a) => [a.id, a]));
    const ordered = settings.iconOrder
      .map((id) => map.get(id))
      .filter((a): a is (typeof DESKTOP_APPS)[number] => Boolean(a));
    for (const a of DESKTOP_APPS) {
      if (!ordered.some((o) => o.id === a.id)) ordered.push(a);
    }
    return ordered;
  }, [settings.iconOrder]);

  const reorderDesktopIcon = (sourceId: OSAppId, targetId: OSAppId) => {
    if (sourceId === targetId) return;
    const ids = orderedApps.map((a) => a.id);
    const sIdx = ids.indexOf(sourceId);
    const tIdx = ids.indexOf(targetId);
    if (sIdx === -1 || tIdx === -1) return;
    const next = [...ids];
    const [moved] = next.splice(sIdx, 1);
    next.splice(tIdx, 0, moved);
    updateSettings({ iconOrder: next });
  };

  const highestVisibleZ = useMemo(() => {
    return windows.reduce((max, w) => (!w.minimized && w.zIndex > max ? w.zIndex : max), -1);
  }, [windows]);

  const filteredStartApps = useMemo(() => {
    const q = startSearch.trim().toLowerCase();
    return orderedApps.filter((a) => !q || a.label.toLowerCase().includes(q));
  }, [orderedApps, startSearch]);

  const fontClass =
    settings.fontFamily === 'mono'
      ? 'font-mono'
      : settings.fontFamily === 'pixel'
      ? 'font-pixel'
      : 'font-sans';

  const sizeClass =
    settings.fontSize === 'sm' ? 'text-xs' : settings.fontSize === 'lg' ? 'text-base' : 'text-sm';

  const iconBoxSize =
    settings.iconSize === 'sm'
      ? 'w-9 h-9'
      : settings.iconSize === 'lg'
      ? 'w-12 h-12'
      : 'w-10 h-10';

  const taskbarClasses =
    settings.taskbarStyle === 'dark'
      ? 'bg-[#1C213D]/95 border-[#CDBBFF]/35 text-[#FFF8F5]'
      : settings.taskbarStyle === 'glass'
      ? 'bg-white/65 backdrop-blur-xl border-white/80 text-[#303B60]'
      : 'bg-[#FFF8F5]/92 backdrop-blur-md border-[#FF9FCB]/60 text-[#303B60]';

  const formattedTime = clock.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: settings.clockFormat !== '24h',
  });

  return (
    <motion.div
      initial={{ opacity: 0, scaleY: 0.08, scaleX: 0.92 }}
      animate={{ opacity: 1, scaleY: 1, scaleX: 1 }}
      exit={{ opacity: 0, scaleY: 0.08, scaleX: 0.92 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className={`fixed inset-0 z-50 flex flex-col overflow-hidden ${fontClass} ${sizeClass}`}
      style={{ background: WALLPAPER_STYLES[settings.wallpaper] }}
    >
      {/* Monitor Power-On Boot Overlay */}
      <AnimatePresence>
        {booting && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setBooting(false)}
            className="absolute inset-0 z-[2000] bg-gradient-to-br from-[#1C213D] via-[#303B60] to-[#4A3267] flex flex-col items-center justify-center text-[#FFF8F5] gap-3 cursor-pointer"
          >
            <Sparkles className="w-10 h-10 text-[#FF9FCB] animate-pulse" />
            <div className="font-pixel text-sm tracking-wider">SRIYA&apos;S DREAM OS</div>
            <div className="w-44 h-2 rounded-full bg-white/15 overflow-hidden">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 0.45 }}
                className="h-full bg-gradient-to-r from-[#FF6FAD] via-[#CDBBFF] to-[#A8D8FF]"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Workspace Area */}
      <div
        className="relative flex-1 overflow-hidden"
        onClick={() => {
          setStartOpen(false);
          setNotifOpen(false);
          setVolumeOpen(false);
          setContextMenu(null);
          setSelectedIconId(null);
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          setContextMenu({ x: e.clientX, y: e.clientY });
          setStartOpen(false);
        }}
      >
        {/* Desktop Icons Grid (Single-click select, Double-click open, Drag to rearrange!) */}
        {settings.showDesktopIcons && (
          <div className="p-4 grid grid-flow-col grid-rows-6 gap-2.5 w-fit">
            {orderedApps.map((app) => {
              const isSelected = selectedIconId === app.id;
              return (
                <button
                  key={app.id}
                  type="button"
                  draggable
                  onDragStart={() => setDraggedIconId(app.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (draggedIconId) reorderDesktopIcon(draggedIconId, app.id);
                    setDraggedIconId(null);
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setContextMenu(null);
                    if (isMobileViewport) {
                      openApp(app.id);
                    } else {
                      setSelectedIconId(app.id);
                    }
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    openApp(app.id);
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedIconId(app.id);
                    setContextMenu({ x: e.clientX, y: e.clientY, appId: app.id });
                  }}
                  title="Double-click (or press Enter) to open · Drag to rearrange"
                  className={`w-24 p-2 rounded-2xl transition flex flex-col items-center gap-1 text-center ${
                    isSelected
                      ? 'bg-white/45 ring-2 ring-[#FF6FAD] shadow-sm'
                      : 'hover:bg-white/30'
                  }`}
                >
                  <div
                    className={`${iconBoxSize} rounded-2xl text-white flex items-center justify-center shadow-md border-2 border-white/75`}
                    style={{ backgroundColor: app.color }}
                  >
                    {app.icon}
                  </div>
                  <span className="px-1.5 py-0.5 rounded-md bg-[#303B60]/85 text-[#FFF8F5] font-pixel text-[8px] leading-tight">
                    {app.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Right-Click Context Menu */}
        {contextMenu && (
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              left: Math.min(contextMenu.x, window.innerWidth - 210),
              top: Math.min(contextMenu.y, window.innerHeight - 220),
            }}
            className="fixed z-[1200] w-48 rounded-2xl bg-white/95 backdrop-blur-md border border-[#CDBBFF] shadow-xl p-1.5 text-xs text-[#303B60] space-y-0.5"
          >
            {contextMenu.appId ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    openApp(contextMenu.appId!);
                    setContextMenu(null);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl hover:bg-[#FFEBF4] text-left font-bold"
                >
                  Open App
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateSettings({ showDesktopIcons: false });
                    setContextMenu(null);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl hover:bg-[#F7EFFF] text-left"
                >
                  Hide Desktop Icons
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={async () => {
                    await createFolder(DESKTOP_ID, `Folder_${Date.now().toString().slice(-3)}`);
                    openApp('files');
                    setContextMenu(null);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl hover:bg-[#FFEBF4] text-left font-semibold"
                >
                  New Folder on Desktop
                </button>
                <button
                  type="button"
                  onClick={() => {
                    openApp('terminal');
                    setContextMenu(null);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl hover:bg-[#F7EFFF] text-left"
                >
                  Open Terminal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateSettings({ showDesktopIcons: !settings.showDesktopIcons });
                    setContextMenu(null);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl hover:bg-[#F7EFFF] text-left"
                >
                  {settings.showDesktopIcons ? 'Hide Desktop Icons' : 'Show Desktop Icons'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    openApp('settings');
                    setContextMenu(null);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl hover:bg-[#E6F4FF] text-left font-semibold"
                >
                  Change Wallpaper &amp; Settings
                </button>
              </>
            )}
          </div>
        )}

        {/* Draggable + Resizable Open Application Windows */}
        {windows.map((win) => (
          <DraggableWindow key={win.id} win={win} />
        ))}

        {/* Start Menu Popover */}
        {startOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-3 left-3 w-80 sm:w-96 rounded-3xl p-4 glass-pastel text-[#303B60] shadow-glass-soft z-[999] space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#FF6FAD]" />
                <span className="font-pixel text-xs">Sriya&apos;s DreamOS</span>
              </div>
              <span className="text-[10px] font-mono opacity-65">v2.0</span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6A739C]" />
              <input
                type="text"
                value={startSearch}
                onChange={(e) => setStartSearch(e.target.value)}
                placeholder="Search 12 apps..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white/90 border border-[#D9EEFF] text-xs focus:outline-none focus:border-[#FF6FAD]"
              />
            </div>

            {recentApps.length > 0 && !startSearch.trim() && (
              <div>
                <div className="text-[9px] font-pixel text-[#6A739C] mb-1">RECENTLY USED</div>
                <div className="flex flex-wrap gap-1">
                  {recentApps.slice(0, 4).map((aid) => {
                    const meta = DESKTOP_APPS.find((a) => a.id === aid);
                    if (!meta) return null;
                    return (
                      <button
                        key={aid}
                        type="button"
                        onClick={() => {
                          openApp(aid);
                          setStartOpen(false);
                        }}
                        className="px-2 py-1 rounded-lg bg-white/85 hover:bg-[#FFEBF4] border border-[#D9EEFF] text-[10px] font-bold flex items-center gap-1"
                      >
                        <span style={{ color: meta.color }} className="scale-75">
                          {meta.icon}
                        </span>
                        {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-1.5 max-h-60 overflow-y-auto pr-0.5">
              {filteredStartApps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    openApp(app.id);
                    setStartOpen(false);
                    setStartSearch('');
                  }}
                  className="p-2 rounded-xl bg-white/85 hover:bg-[#FFEBF4] border border-[#D9EEFF] flex items-center gap-2 text-left transition"
                >
                  <span style={{ color: app.color }}>{app.icon}</span>
                  <span className="font-bold text-[11px] truncate">{app.label}</span>
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setStartOpen(false);
                  setBooting(true);
                }}
                className="px-3 py-2 rounded-xl bg-white border border-[#D9EEFF] font-bold text-[10px] flex items-center justify-center gap-1 hover:bg-[#F7EFFF]"
                title="Restart DreamOS session"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#75BDF5]" /> Restart
              </button>
              <button
                type="button"
                onClick={onExitComputer}
                className="flex-1 py-2 rounded-xl bg-[#303B60] text-[#FFF8F5] font-pixel text-[10px] flex items-center justify-center gap-1.5 hover:brightness-110"
              >
                <LogOut className="w-3.5 h-3.5 text-[#FF9FCB]" />
                Stand Up &amp; Return
              </button>
            </div>
          </div>
        )}

        {/* Volume Popover */}
        {volumeOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-3 right-24 w-60 rounded-2xl p-3.5 glass-pastel text-[#303B60] shadow-glass-soft z-[999] space-y-2"
          >
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="font-pixel text-[10px]">VOLUME</span>
              <span>{settings.soundEnabled ? `${settings.volume}%` : 'Muted'}</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={settings.soundEnabled ? settings.volume : 0}
              onChange={(e) =>
                updateSettings({
                  volume: Number(e.target.value),
                  soundEnabled: Number(e.target.value) > 0,
                })
              }
              className="w-full accent-[#FF6FAD]"
            />
            <button
              type="button"
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              className="w-full py-1 rounded-lg bg-white border border-[#D9EEFF] text-[11px] font-bold"
            >
              {settings.soundEnabled ? 'Mute Audio' : 'Unmute Audio'}
            </button>
          </div>
        )}

        {/* Notifications Tray Popover (Actual In-Game Events Only) */}
        {notifOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-3 right-3 w-72 max-h-80 overflow-y-auto rounded-3xl p-4 glass-pastel text-[#303B60] shadow-glass-soft z-[999]"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-pixel text-[10px] text-[#FF6FAD]">NOTIFICATIONS</span>
              {notifications.length > 0 && (
                <button
                  type="button"
                  onClick={clearNotifications}
                  className="text-[10px] underline opacity-70"
                >
                  Clear
                </button>
              )}
            </div>
            {notifications.length === 0 ? (
              <div className="text-xs opacity-60 py-4 text-center">
                No notifications yet. Actual actions like saving files, creating folders, or running projects appear here.
              </div>
            ) : (
              <div className="space-y-1.5">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="p-2 rounded-xl bg-white/85 border border-[#D9EEFF] text-xs"
                  >
                    <div className="flex justify-between font-bold">
                      <span>{n.title}</span>
                      <span className="text-[10px] opacity-55">{n.time}</span>
                    </div>
                    {n.detail && <div className="text-[11px] opacity-75">{n.detail}</div>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Pastel OS Taskbar */}
      <footer
        className={`h-12 px-3 border-t-2 flex items-center justify-between gap-2 z-[1000] ${taskbarClasses}`}
      >
        <div className="flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setStartOpen((v) => !v);
              setNotifOpen(false);
              setVolumeOpen(false);
              setContextMenu(null);
            }}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[10px] flex items-center gap-1.5 shrink-0 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Start
          </button>

          {windows.map((w) => {
            const isActiveTop = !w.minimized && w.zIndex === highestVisibleZ;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => {
                  if (isActiveTop) {
                    toggleMinimize(w.id);
                  } else {
                    focusWindow(w.id);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition shrink-0 ${
                  w.minimized
                    ? 'bg-white/60 border-[#D9EEFF] text-[#303B60] opacity-70'
                    : isActiveTop
                    ? 'bg-[#FFEBF4] border-[#FF6FAD] text-[#303B60] shadow-sm'
                    : 'bg-white/90 border-[#CDBBFF] text-[#303B60]'
                }`}
              >
                {w.title}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setVolumeOpen((v) => !v);
              setNotifOpen(false);
              setStartOpen(false);
            }}
            className="p-1.5 rounded-xl bg-white text-[#303B60] border border-[#D9EEFF] hover:bg-[#FFEBF4]"
            title="Volume Controls"
          >
            {settings.soundEnabled && settings.volume > 0 ? (
              <Volume2 className="w-4 h-4 text-[#75BDF5]" />
            ) : (
              <VolumeX className="w-4 h-4 text-[#FF6FAD]" />
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openApp('settings');
            }}
            className="p-1.5 rounded-xl bg-white text-[#303B60] border border-[#D9EEFF] hover:bg-[#FFEBF4]"
            title="System Settings"
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setNotifOpen((v) => !v);
              setStartOpen(false);
              setVolumeOpen(false);
            }}
            className="relative p-1.5 rounded-xl bg-white text-[#303B60] border border-[#D9EEFF] hover:bg-[#FFEBF4]"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FF6FAD] text-white text-[9px] flex items-center justify-center font-bold">
                {notifications.length}
              </span>
            )}
          </button>

          <div className="px-2.5 py-1 rounded-xl bg-white text-[#303B60] border border-[#D9EEFF] text-right leading-tight">
            <div className="font-pixel text-[10px]">{formattedTime}</div>
            <div className="text-[9px] opacity-65">
              {clock.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
            </div>
          </div>

          <button
            type="button"
            onClick={onExitComputer}
            className="px-3 py-1.5 rounded-xl bg-[#303B60] text-[#FFF8F5] font-pixel text-[10px] flex items-center gap-1.5 hover:brightness-110"
            title="Exit Computer & Return to Room"
          >
            <LogOut className="w-3.5 h-3.5 text-[#FF9FCB]" />
            <span className="hidden sm:inline">Exit PC</span>
          </button>
        </div>
      </footer>
    </motion.div>
  );
};
