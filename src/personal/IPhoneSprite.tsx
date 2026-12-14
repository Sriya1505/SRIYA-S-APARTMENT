import React from 'react';

interface IPhoneSpriteProps {
  x: number;
  y: number;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  scale?: number;
}

/**
 * Pixel-art Blue iPhone 15 placed on Sriya's bedside table, desks, or counters.
 * Features accurate pastel blue aluminium frame, rounded corners, and diagonal dual rear cameras.
 */
export const IPhoneSprite: React.FC<IPhoneSpriteProps> = ({
  x,
  y,
  onClick,
  onMouseEnter,
  onMouseLeave,
  scale = 1,
}) => {
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      className="interactive-hotspot pixel-crisp"
      role="button"
      tabIndex={0}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* Subtle pastel glow halo so Sriya's phone is easy to spot */}
      <ellipse cx="11" cy="24" rx="14" ry="5" fill="#93C5FD" opacity="0.35" />
      {/* Blue Aluminium Outer Frame */}
      <rect x="2" y="0" width="18" height="28" rx="4" fill="#3B82F6" />
      <rect x="3" y="1" width="16" height="26" rx="3.2" fill="#BFDBFE" />
      {/* Glossy pastel blue back glass highlight */}
      <rect x="4" y="2" width="14" height="24" rx="2.5" fill="#DBEAFE" />
      <polygon points="4,10 18,4 18,12 4,18" fill="#FFFFFF" opacity="0.45" />
      {/* Accurate iPhone 15 Diagonal Dual-Camera Module */}
      <rect x="5" y="3" width="9" height="9" rx="2.2" fill="#93C5FD" stroke="#60A5FA" strokeWidth="0.7" />
      {/* Upper-left lens */}
      <circle cx="7.4" cy="5.5" r="2" fill="#1E293B" />
      <circle cx="7.0" cy="5.0" r="0.7" fill="#93C5FD" />
      {/* Lower-right lens (diagonal iPhone 15 layout!) */}
      <circle cx="11.6" cy="9.5" r="2" fill="#1E293B" />
      <circle cx="11.2" cy="9.0" r="0.7" fill="#93C5FD" />
      {/* True Tone Flash & Mic */}
      <circle cx="11.6" cy="5.4" r="1" fill="#FEF3C7" />
      <circle cx="7.4" cy="9.6" r="0.6" fill="#334155" />
      {/* Cute subtle heart reflection in center */}
      <rect x="9.5" y="15" width="3" height="3" rx="1" fill="#60A5FA" opacity="0.7" />
      {/* Notification sparkle pulse */}
      <circle cx="19" cy="1" r="2.5" fill="#FF6FAD" className="animate-twinkle" />
    </g>
  );
};
