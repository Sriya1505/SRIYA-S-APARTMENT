import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  BookOpen,
  Calendar,
  Code2,
  Compass,
  Github,
  Globe,
  Headphones,
  Moon,
  Sparkles,
  StickyNote,
  Sun,
} from 'lucide-react';
import { ModalType, ThemeMode, ToastMessage } from '../../types/workspace';

interface RoomHUDProps {
  theme: ThemeMode;
  isMusicPlaying: boolean;
  showHotspots: boolean;
  toasts: ToastMessage[];
  onToggleTheme: () => void;
  onToggleHotspots: () => void;
  onOpenModal: (modal: ModalType) => void;
}

export const RoomHUD: React.FC<RoomHUDProps> = ({
  theme,
  isMusicPlaying,
  showHotspots,
  toasts,
  onToggleTheme,
  onToggleHotspots,
  onOpenModal,
}) => {
  const isNight = theme === 'night';

  const quickActions: {
    id: Exclude<ModalType, null>;
    label: string;
    icon: React.ReactNode;
  }[] = [
    { id: 'code', label: 'IDE', icon: <Code2 className="w-4 h-4" /> },
    { id: 'dashboard', label: 'Stats', icon: <Activity className="w-4 h-4" /> },
    { id: 'projects', label: 'Preview', icon: <Globe className="w-4 h-4" /> },
    { id: 'books', label: 'Books', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'notes', label: 'Notes', icon: <StickyNote className="w-4 h-4" /> },
    { id: 'calendar', label: 'Events', icon: <Calendar className="w-4 h-4" /> },
    { id: 'music', label: 'Lo-Fi', icon: <Headphones className="w-4 h-4" /> },
    { id: 'github', label: 'GitHub', icon: <Github className="w-4 h-4" /> },
  ];

  return (
    <>
      {/* Minimal Floating Top Pill Controls */}
      <header className="fixed top-3 left-3 right-3 z-30 flex items-center justify-between pointer-events-none">
        <div
          className={`pointer-events-auto px-3.5 py-2 rounded-2xl flex items-center gap-2.5 shadow-sm ${
            isNight
              ? 'glass-pastel-night text-[#F7EFFF]'
              : 'glass-pastel text-[#394568]'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-[#FF6FAE] to-[#75BDF5] animate-pulse" />
          <span className="font-pixel text-[11px] sm:text-xs tracking-wide">
            PIXEL.STUDIO
          </span>
          <span className="hidden md:inline text-[11px] opacity-65 font-semibold">
            · Click objects in the room or type on your keyboard
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleHotspots}
            className={`px-3 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition hover:scale-105 ${
              showHotspots
                ? 'bg-gradient-to-r from-[#FF6FAE] to-[#75BDF5] text-white shadow-pixel-pink'
                : isNight
                ? 'glass-pastel-night text-[#FFD1E3]'
                : 'glass-pastel text-[#394568]'
            }`}
            title="Highlight all interactive objects in the room"
          >
            <Compass className="w-4 h-4" />
            <span className="hidden sm:inline">
              {showHotspots ? 'Hide Guide' : 'Explore'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('music')}
            className={`px-3 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition hover:scale-105 ${
              isMusicPlaying
                ? 'bg-gradient-to-r from-[#75BDF5] to-[#C8B6FF] text-white shadow-pixel-blue'
                : isNight
                ? 'glass-pastel-night text-[#A8D8FF]'
                : 'glass-pastel text-[#394568]'
            }`}
            title="Ambient Lo-Fi Music Controls"
          >
            <Headphones className={`w-4 h-4 ${isMusicPlaying ? 'animate-bounce' : ''}`} />
            <span className="hidden sm:inline">{isMusicPlaying ? 'Playing ♪' : 'Lo-Fi'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className={`p-2 sm:px-3 sm:py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition hover:scale-105 ${
              isNight
                ? 'glass-pastel-night text-[#FFD1E3]'
                : 'glass-pastel text-[#394568]'
            }`}
            aria-label="Toggle Day and Night Theme"
          >
            {isNight ? (
              <Sun className="w-4 h-4 text-[#FFD1E3]" />
            ) : (
              <Moon className="w-4 h-4 text-[#FF6FAE]" />
            )}
            <span className="hidden sm:inline">{isNight ? 'Day' : 'Night'}</span>
          </button>
        </div>
      </header>

      {/* Subtle Floating Toasts for Room Micro-Interactions */}
      <div className="fixed top-16 right-4 z-30 flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 24, scale: 0.92 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 18, scale: 0.92 }}
              className={`px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-glass-soft ${
                isNight
                  ? 'glass-pastel-night text-[#F7EFFF]'
                  : 'glass-pastel text-[#394568]'
              }`}
            >
              <span>{t.emoji}</span>
              <span>{t.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Responsive Interactive Quick-Access Dock (great on mobile/tablet & quick jump on desktop) */}
      <nav
        aria-label="Workspace quick interactions"
        className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 max-w-[96vw]"
      >
        <div
          className={`px-2.5 py-1.5 rounded-2xl flex items-center gap-1 sm:gap-1.5 overflow-x-auto shadow-glass-soft ${
            isNight
              ? 'glass-pastel-night text-[#F7EFFF]'
              : 'glass-pastel text-[#394568]'
          }`}
        >
          <span className="hidden lg:flex items-center gap-1 px-2 text-[10px] font-pixel opacity-60 shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-[#FF6FAE]" />
            ROOM
          </span>
          {quickActions.map((act) => (
            <button
              key={act.id}
              type="button"
              onClick={() => onOpenModal(act.id)}
              className={`px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-bold shrink-0 transition hover:-translate-y-0.5 ${
                isNight
                  ? 'hover:bg-[#FF8FB8]/25 text-[#E9DFFF]'
                  : 'hover:bg-gradient-to-r hover:from-[#FFD1E3]/70 hover:to-[#A8D8FF]/60 text-[#394568]'
              }`}
            >
              <span className="text-[#FF6FAE]">{act.icon}</span>
              <span className="hidden xs:inline sm:inline">{act.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </>
  );
};
