import React from 'react';
import { ArcadeHub } from '../arcade/ArcadeHub';

interface GamingCornerProps {
  onOpenComputer: () => void;
  onOpenMusic: () => void;
  onFeedback?: (msg: string) => void;
}

/**
 * Clean, 100% Empty-Start Arcade & Gaming Corner inside Sriya's Luxury Private Cinema.
 * Zero preloaded games, zero fake high scores, zero fake achievements or leaderboards.
 */
export const GamingCorner: React.FC<GamingCornerProps> = ({
  onOpenComputer,
  onOpenMusic,
  onFeedback,
}) => {
  return (
    <ArcadeHub
      onOpenComputer={onOpenComputer}
      onOpenMusic={onOpenMusic}
      onFeedback={onFeedback}
    />
  );
};
