import React from 'react';
import { TooltipPayload } from '../types/apartment';

interface StepStoolProps {
  x: number;
  y: number;
  isPlacedAtCupboard: boolean;
  isHighlighted?: boolean;
  onClick: () => void;
  onHover?: (tip: TooltipPayload | null) => void;
}

/**
 * Cute compact pastel pink-and-white wooden two-step kitchen stool
 * with non-slip steps and a pixel heart cutout.
 * Rendered in KitchenRoom either at its storage spot or placed in front of an upper cupboard.
 */
export const StepStool: React.FC<StepStoolProps> = ({
  x,
  y,
  isPlacedAtCupboard,
  isHighlighted = false,
  onClick,
  onHover,
}) => {
  return (
    <g
      transform={`translate(${Math.round(x - 32)}, ${Math.round(y - 42)})`}
      className="interactive-hotspot pixel-crisp"
      role="button"
      tabIndex={0}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onMouseEnter={() =>
        onHover?.({
          title: 'Pastel Kitchen Step Stool',
          hint: isPlacedAtCupboard
            ? 'Click to climb onto stool or return it to storage 🪜'
            : 'Click upper cupboards to move & climb stool 🪜',
          accent: 'pink',
        })
      }
      onMouseLeave={() => onHover?.(null)}
    >
      {/* Ground grounding shadow */}
      <ellipse cx="32" cy="44" rx="30" ry="6" fill="#303B60" opacity="0.16" />

      {/* Highlight ring when ready for interaction */}
      {isHighlighted && (
        <rect
          x="-4"
          y="-4"
          width="72"
          height="50"
          rx="10"
          fill="none"
          stroke="#FF6FAD"
          strokeWidth="2.5"
          strokeDasharray="5 4"
        />
      )}

      {/* Side Wooden Legs (Pastel Pink) */}
      <rect x="4" y="8" width="9" height="35" rx="2" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.5" />
      <rect x="51" y="8" width="9" height="35" rx="2" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.5" />
      {/* Back Support Panel with Cute White Heart Decoration */}
      <rect x="12" y="14" width="40" height="22" fill="#FFB8D9" stroke="#303B60" strokeWidth="1.5" />
      {/* Tiny Pixel Heart Cutout */}
      <rect x="27" y="18" width="4" height="3" fill="#FFF8F5" />
      <rect x="33" y="18" width="4" height="3" fill="#FFF8F5" />
      <rect x="27" y="21" width="10" height="3" fill="#FFF8F5" />
      <rect x="29" y="24" width="6" height="2" fill="#FFF8F5" />
      <rect x="31" y="26" width="2" height="2" fill="#FFF8F5" />

      {/* Upper Step (Step 2 - Cream White + Non-Slip Blue Grip) */}
      <rect x="2" y="4" width="60" height="10" rx="3" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.5" />
      <rect x="8" y="6" width="48" height="3" rx="1" fill="#A8D8FF" />
      <rect x="12" y="10" width="40" height="2" fill="#FF9FCB" opacity="0.6" />

      {/* Lower Step (Step 1 - Slightly Forward + Non-Slip Grip) */}
      <rect x="0" y="24" width="64" height="10" rx="3" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.5" />
      <rect x="6" y="26" width="52" height="3" rx="1" fill="#A8D8FF" />
      {/* Front Short Step Legs */}
      <rect x="3" y="34" width="8" height="9" rx="1.5" fill="#FF8FBA" stroke="#303B60" strokeWidth="1.5" />
      <rect x="53" y="34" width="8" height="9" rx="1.5" fill="#FF8FBA" stroke="#303B60" strokeWidth="1.5" />
    </g>
  );
};
