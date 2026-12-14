import React from 'react';
import { TooltipPayload } from '../types/apartment';

interface DiningChairProps {
  x: number;
  y: number;
  side: 'back' | 'left' | 'right' | 'front';
  fill: string;
  cushion: string;
  frame: string;
  pulledOut?: boolean;
  onSit: () => void;
  onHover: (tip: TooltipPayload | null) => void;
}

/**
 * Elegant Upholstered Pastel Dining Chair with gold/wood legs, tufted cushion,
 * and interactive pull-out state when Sriya sits at the table.
 */
export const DiningChair: React.FC<DiningChairProps> = ({
  x,
  y,
  side,
  fill,
  cushion,
  frame,
  pulledOut = false,
  onSit,
  onHover,
}) => {
  const dx = pulledOut ? (side === 'left' ? -14 : side === 'right' ? 14 : 0) : 0;
  const dy = pulledOut ? (side === 'back' ? -10 : side === 'front' ? 10 : 0) : 0;

  return (
    <g
      transform={`translate(${x + dx}, ${y + dy})`}
      className="interactive-hotspot pixel-crisp"
      role="button"
      tabIndex={0}
      onClick={onSit}
      onMouseEnter={() =>
        onHover({
          title: 'Upholstered Pastel Dining Chair',
          hint: pulledOut
            ? 'Pulled out — Click to sit & enjoy your meal 🪑'
            : 'Click to pull out chair & sit at the dining table 🪑',
          accent: 'pink',
        })
      }
      onMouseLeave={() => onHover(null)}
    >
      {side === 'back' && (
        <g>
          {/* Tapered legs */}
          <rect x="10" y="72" width="6" height="22" rx="2" fill={frame} stroke="#303B60" strokeWidth="1.2" />
          <rect x="52" y="72" width="6" height="22" rx="2" fill={frame} stroke="#303B60" strokeWidth="1.2" />
          {/* Rounded upholstered backrest */}
          <rect x="4" y="4" width="60" height="62" rx="20" fill={fill} stroke="#303B60" strokeWidth="1.8" />
          <rect x="12" y="14" width="44" height="42" rx="14" fill={cushion} />
          {/* Subtle tufted button detail */}
          <circle cx="34" cy="34" r="3" fill={fill} opacity="0.85" />
          {/* Soft seat edge */}
          <rect x="6" y="60" width="56" height="14" rx="5" fill={fill} stroke="#303B60" strokeWidth="1.5" />
        </g>
      )}

      {side === 'left' && (
        <g>
          <rect x="10" y="64" width="6" height="22" rx="2" fill={frame} stroke="#303B60" strokeWidth="1.2" />
          <rect x="38" y="64" width="6" height="22" rx="2" fill={frame} stroke="#303B60" strokeWidth="1.2" />
          <rect x="4" y="6" width="18" height="58" rx="9" fill={fill} stroke="#303B60" strokeWidth="1.7" />
          <rect x="16" y="44" width="36" height="20" rx="7" fill={cushion} stroke="#303B60" strokeWidth="1.6" />
        </g>
      )}

      {side === 'right' && (
        <g>
          <rect x="12" y="64" width="6" height="22" rx="2" fill={frame} stroke="#303B60" strokeWidth="1.2" />
          <rect x="40" y="64" width="6" height="22" rx="2" fill={frame} stroke="#303B60" strokeWidth="1.2" />
          <rect x="34" y="6" width="18" height="58" rx="9" fill={fill} stroke="#303B60" strokeWidth="1.7" />
          <rect x="4" y="44" width="36" height="20" rx="7" fill={cushion} stroke="#303B60" strokeWidth="1.6" />
        </g>
      )}

      {side === 'front' && (
        <g>
          <rect x="10" y="44" width="6" height="20" rx="2" fill={frame} stroke="#303B60" strokeWidth="1.2" />
          <rect x="50" y="44" width="6" height="20" rx="2" fill={frame} stroke="#303B60" strokeWidth="1.2" />
          <rect x="6" y="10" width="54" height="36" rx="14" fill={fill} stroke="#303B60" strokeWidth="1.7" />
          <rect x="14" y="18" width="38" height="20" rx="8" fill={cushion} />
        </g>
      )}
    </g>
  );
};
