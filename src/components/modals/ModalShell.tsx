import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { ThemeMode } from '../../types/workspace';

interface ModalShellProps {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  theme: ThemeMode;
  onClose: () => void;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export const ModalShell: React.FC<ModalShellProps> = ({
  title,
  subtitle,
  icon,
  theme,
  onClose,
  maxWidthClass = 'max-w-3xl',
  children,
}) => {
  const isNight = theme === 'night';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5 bg-[#241B42]/45 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidthClass} max-h-[92dvh] sm:max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-glass-soft pb-[env(safe-area-inset-bottom,0px)] ${
          isNight
            ? 'glass-pastel-night text-[#F7EFFF]'
            : 'glass-pastel text-[#394568]'
        }`}
      >
        {/* Pixel-accent window title bar */}
        <div
          className={`flex items-center justify-between px-5 py-3.5 border-b ${
            isNight
              ? 'border-[#C8B6FF]/20 bg-[#2A2352]/80'
              : 'border-[#FFD1E3]/80 bg-gradient-to-r from-[#FFF0F7]/90 via-[#F7EFFF]/90 to-[#E8F4FF]/90'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="hidden sm:flex items-center gap-1.5 mr-1">
              <span className="w-3 h-3 rounded-full bg-[#FF6FAE]" />
              <span className="w-3 h-3 rounded-full bg-[#FFD1E3]" />
              <span className="w-3 h-3 rounded-full bg-[#75BDF5]" />
            </div>
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                isNight
                  ? 'bg-[#FF8FB8]/20 text-[#FFD1E3]'
                  : 'bg-gradient-to-br from-[#FF8FB8] to-[#75BDF5] text-white shadow-sm'
              }`}
            >
              {icon}
            </div>
            <div className="min-w-0">
              <h2 className="font-pixel text-sm sm:text-base tracking-wide truncate">
                {title}
              </h2>
              {subtitle && (
                <p
                  className={`text-xs truncate ${
                    isNight ? 'text-[#C8B6FF]' : 'text-[#394568]/70'
                  }`}
                >
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className={`p-2 rounded-xl transition-all hover:scale-105 ${
              isNight
                ? 'hover:bg-white/10 text-[#FFD1E3]'
                : 'hover:bg-[#FFD1E3]/60 text-[#394568]'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="p-4 sm:p-6 overflow-y-auto">{children}</div>
      </motion.div>
    </motion.div>
  );
};
