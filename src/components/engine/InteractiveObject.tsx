import React from 'react';
import { RoomInteractiveAnchor } from '../../engine/collisionSystem';
import { stripKeyboardPromptText } from '../../engine/ClickInteractionManager';

interface ProximityPromptProps {
  anchor: RoomInteractiveAnchor;
  onActivate: (actionId: string) => void;
}

/**
 * Clean, minimal pastel click/tap prompt shown ONLY when Sriya is close to an
 * interactive object — 100% point-and-click, zero keyboard badges or shortcuts.
 */
export const InteractiveObjectPrompt: React.FC<ProximityPromptProps> = ({
  anchor,
  onActivate,
}) => {
  const cleanLabel = stripKeyboardPromptText(anchor.prompt).replace(/^Click\s+to\s+/i, '').trim();
  const displayLabel = cleanLabel.charAt(0).toUpperCase() + cleanLabel.slice(1);
  const pillW = Math.max(126, Math.min(230, displayLabel.length * 7.2 + 44));
  const px = Math.max(16, Math.min(1424 - pillW, anchor.x - pillW / 2));
  const py = Math.max(72, anchor.y - 114);

  return (
    <g
      className="interactive-hotspot pixel-crisp"
      role="button"
      tabIndex={0}
      onClick={(e) => {
        e.stopPropagation();
        onActivate(anchor.actionId);
      }}
    >
      <rect
        x={px}
        y={py}
        width={pillW}
        height="28"
        rx="14"
        fill="#FFF8F5"
        fillOpacity="0.96"
        stroke="#FF9FCB"
        strokeWidth="1.8"
      />
      <circle cx={px + 15} cy={py + 14} r="4.5" fill="#FF6FAD" />
      <text
        x={px + 26 + (pillW - 34) / 2}
        y={py + 17.5}
        textAnchor="middle"
        fill="#303B60"
        fontFamily="'Silkscreen', monospace"
        fontSize="8.5"
      >
        {displayLabel}
      </text>
    </g>
  );
};
