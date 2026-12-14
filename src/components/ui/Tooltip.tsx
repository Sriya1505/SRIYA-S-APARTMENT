import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { stripKeyboardPromptText } from '../../engine/ClickInteractionManager';
import { ThemeMode, TooltipInfo } from '../../types/workspace';

interface TooltipProps {
  info: TooltipInfo | null;
  pos: { x: number; y: number };
  theme: ThemeMode;
}

export const Tooltip: React.FC<TooltipProps> = ({ info, pos, theme }) => {
  const isNight = theme === 'night';

  // Clamp tooltip position inside viewport cleanly
  const safeX =
    typeof window !== 'undefined'
      ? Math.min(Math.max(pos.x + 16, 16), window.innerWidth - 270)
      : pos.x;
  const safeY =
    typeof window !== 'undefined'
      ? Math.max(pos.y - 64, 16)
      : pos.y;

  return (
    <AnimatePresence>
      {info && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 4 }}
          transition={{ duration: 0.14 }}
          style={{ left: safeX, top: safeY }}
          className={`pointer-events-none fixed z-40 max-w-[255px] px-3.5 py-2 rounded-2xl shadow-glass-soft ${
            isNight
              ? 'glass-pastel-night text-[#F7EFFF]'
              : 'glass-pastel text-[#394568]'
          }`}
        >
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{
                backgroundColor:
                  info.accent === 'blue'
                    ? '#75BDF5'
                    : info.accent === 'lavender'
                    ? '#C8B6FF'
                    : '#FF6FAE',
              }}
            />
            <span className="font-pixel text-[11px] leading-tight">
              {stripKeyboardPromptText(info.title)}
            </span>
          </div>
          <p className="text-[11px] opacity-80 mt-0.5 leading-snug">
            {stripKeyboardPromptText(info.hint)}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
