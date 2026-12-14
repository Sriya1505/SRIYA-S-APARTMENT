import React from 'react';
import { CityNpcDef } from './cityTypes';
import { LiveNpcState } from './NPCBehaviorSystem';

interface CityNPCProps {
  def: CityNpcDef;
  live: LiveNpcState;
  isNear: boolean;
  onClick: () => void;
}

export const CityNPC: React.FC<CityNPCProps> = ({ def, live, isNear, onClick }) => {
  const bob = live.step === 0 ? 0 : -2;
  return (
    <g
      transform={`translate(${live.x}, ${live.y})`}
      className="interactive-hotspot pixel-crisp"
      role="button"
      tabIndex={0}
      onClick={onClick}
    >
      <ellipse cx="0" cy="0" rx="18" ry="6" fill="#30202A" opacity="0.22" />
      <g transform={`translate(-22, ${-84 + bob}) ${live.facingLeft ? 'translate(44,0) scale(-1,1)' : ''}`}>
        <rect x="8" y="10" width="28" height="32" rx="6" fill={def.hairColor} />
        <rect x="14" y="64" width="6" height="16" fill="#FFD6C5" />
        <rect x="24" y="64" width="6" height="16" fill="#FFD6C5" />
        <rect x="12" y="76" width="9" height="6" rx="2" fill="#FFF8F5" stroke="#30202A" strokeWidth="1.5" />
        <rect x="23" y="76" width="9" height="6" rx="2" fill="#FFF8F5" stroke="#30202A" strokeWidth="1.5" />
        <rect x="11" y="52" width="22" height="14" rx="3" fill={def.bottomColor} stroke="#30202A" strokeWidth="1.6" />
        <rect x="10" y="34" width="24" height="20" rx="4" fill={def.topColor} stroke="#30202A" strokeWidth="1.6" />
        <rect x="10" y="8" width="24" height="26" rx="7" fill="#FFD6C5" stroke="#30202A" strokeWidth="1.6" />
        <rect x="9" y="5" width="26" height="10" rx="4" fill={def.hairColor} />
        <rect x="15" y="18" width="4" height="5" fill="#30202A" />
        <rect x="25" y="18" width="4" height="5" fill="#30202A" />
        <rect x="13" y="24" width="3" height="2" fill="#FF9FCB" />
        <rect x="28" y="24" width="3" height="2" fill="#FF9FCB" />
      </g>

      {/* Name / Talk Prompt */}
      <g transform="translate(0, -96)">
        <rect
          x="-36"
          y="-12"
          width="72"
          height="18"
          rx="9"
          fill={isNear ? '#FF6FAD' : '#FFF8F5'}
          stroke={isNear ? '#FFFFFF' : '#A8D8FF'}
          strokeWidth="1.6"
        />
        <text
          x="0"
          y="0"
          textAnchor="middle"
          fill={isNear ? '#FFFFFF' : '#303B60'}
          fontFamily="'Silkscreen', monospace"
          fontSize="8"
        >
          {isNear ? `💬 ${def.name}` : def.name}
        </text>
      </g>
    </g>
  );
};
