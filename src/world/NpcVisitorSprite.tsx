import React from 'react';
import { NpcVisitorDef } from './worldData';

interface NpcVisitorSpriteProps {
  npc: NpcVisitorDef;
  x: number;
  y: number;
  onClick?: () => void;
}

/**
 * Cute pastel chibi pixel-art NPC Friend sprite rendered during apartment visits,
 * Movie Nights, and Birthday Parties!
 */
export const NpcVisitorSprite: React.FC<NpcVisitorSpriteProps> = ({ npc, x, y, onClick }) => {
  return (
    <g
      transform={`translate(${x}, ${y})`}
      className="interactive-hotspot pixel-crisp"
      role="button"
      tabIndex={0}
      onClick={onClick}
    >
      <ellipse cx="0" cy="0" rx="22" ry="7" fill="#30202A" opacity="0.2" />
      <g transform="translate(-26, -104)">
        {/* Hair Back */}
        <rect x="10" y="14" width="32" height="38" rx="6" fill={npc.hairColor} />
        {/* Legs & Shoes */}
        <rect x="17" y="80" width="7" height="18" fill="#FFD6C5" />
        <rect x="28" y="80" width="7" height="18" fill="#FFD6C5" />
        <rect x="15" y="94" width="10" height="8" rx="2" fill="#FFF8F5" stroke="#30202A" strokeWidth="2" />
        <rect x="27" y="94" width="10" height="8" rx="2" fill="#FFF8F5" stroke="#30202A" strokeWidth="2" />
        {/* Skirt / Pants */}
        <rect x="14" y="66" width="24" height="16" rx="3" fill={npc.bottomColor} stroke="#30202A" strokeWidth="2" />
        {/* Cozy Sweater Top */}
        <rect x="12" y="44" width="28" height="24" rx="4" fill={npc.topColor} stroke="#30202A" strokeWidth="2" />
        {/* Face */}
        <rect x="12" y="12" width="28" height="30" rx="8" fill="#FFD6C5" stroke="#30202A" strokeWidth="2" />
        {/* Bangs */}
        <rect x="11" y="8" width="30" height="12" rx="5" fill={npc.hairColor} />
        {/* Eyes & Happy Smile */}
        <rect x="17" y="24" width="5" height="6" fill="#30202A" />
        <rect x="18" y="25" width="2" height="2" fill="#FFFFFF" />
        <rect x="30" y="24" width="5" height="6" fill="#30202A" />
        <rect x="31" y="25" width="2" height="2" fill="#FFFFFF" />
        <rect x="15" y="31" width="4" height="2" fill="#FF9FCB" />
        <rect x="33" y="31" width="4" height="2" fill="#FF9FCB" />
        <rect x="23" y="33" width="6" height="2" fill="#D96399" />
      </g>
      {/* Floating Name Badge */}
      <rect x="-32" y="-122" width="64" height="18" rx="9" fill="#FFF8F5" stroke="#A8D8FF" strokeWidth="2" />
      <text
        x="0"
        y="-110"
        textAnchor="middle"
        fill="#303B60"
        fontFamily="'Silkscreen', monospace"
        fontSize="8.5"
      >
        {npc.name}
      </text>
    </g>
  );
};
