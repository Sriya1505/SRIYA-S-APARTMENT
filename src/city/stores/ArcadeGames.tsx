import React from 'react';
import { Gamepad2, X } from 'lucide-react';
import { ArcadeHub } from '../../arcade/ArcadeHub';

export type ArcadeGameId = 'arcade';

interface ArcadeGamesProps {
  initialGame?: ArcadeGameId;
  onWinPrize?: (prizeName: string) => void;
  onClose: () => void;
}

/**
 * Clean City Arcade Modal wrapping the unified empty-start ArcadeHub.
 * Zero preloaded games, zero fake leaderboards, zero fake scores.
 */
export const ArcadeGamesModal: React.FC<ArcadeGamesProps> = ({ onClose }) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#1B1F3B]/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[92vh] rounded-3xl bg-gradient-to-br from-[#FFF8FC] via-[#F7EFFF] to-[#E6F4FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col text-[#303B60]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/75 via-[#CDBBFF]/65 to-[#A8D8FF]/75 border-b border-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-[#303B60]" />
            <h2 className="font-pixel text-xs sm:text-sm text-[#303B60]">
              PASTEL ARCADE ZONE ♡
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/85 hover:bg-white text-[#303B60]"
            aria-label="Close Arcade"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex-1">
          <ArcadeHub />
        </div>
      </div>
    </div>
  );
};
