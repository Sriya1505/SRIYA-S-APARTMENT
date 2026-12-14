import React from 'react';
import { ThemeMode, TooltipInfo } from '../../types/workspace';

interface CeilingLightProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onHover: (info: TooltipInfo | null) => void;
  showHotspots: boolean;
}

export const CeilingLight: React.FC<CeilingLightProps> = ({
  theme,
  onToggleTheme,
  onHover,
  showHotspots,
}) => {
  const isNight = theme === 'night';

  return (
    <g
      className="interactive-hotspot pixel-crisp"
      role="button"
      tabIndex={0}
      aria-label="Toggle studio ceiling light and day/night theme"
      onClick={onToggleTheme}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggleTheme();
        }
      }}
      onMouseEnter={() =>
        onHover({
          title: 'Pastel Pendant Lamp',
          hint: isNight ? 'Click to switch to Day Theme' : 'Click to switch to Night Theme',
          accent: 'pink',
        })
      }
      onMouseLeave={() => onHover(null)}
    >
      {/* Volumetric light cone */}
      <g className="animate-ceiling-glow" style={{ pointerEvents: 'none' }}>
        <polygon
          points="664,84 776,84 950,360 490,360"
          fill={isNight ? 'url(#ceilingConeNight)' : 'url(#ceilingConeDay)'}
          opacity={isNight ? 0.52 : 0.36}
        />
        <ellipse
          cx="720"
          cy="94"
          rx={isNight ? 130 : 95}
          ry={isNight ? 46 : 34}
          fill={isNight ? '#FF8FB8' : '#FFD1E3'}
          opacity={isNight ? 0.34 : 0.42}
        />
      </g>

      {/* Ceiling mount */}
      <rect x="700" y="0" width="40" height="10" fill={isNight ? '#4C4378' : '#C8B6FF'} />
      <rect x="708" y="10" width="24" height="6" fill={isNight ? '#695C9E' : '#FF8FB8'} />
      {/* Cord */}
      <rect x="717" y="16" width="6" height="30" fill={isNight ? '#7A6CB5' : '#8A84B8'} />

      {/* Pixel dome lamp shade */}
      <rect x="696" y="44" width="48" height="8" fill={isNight ? '#5C4D91' : '#FF8FB8'} />
      <rect x="676" y="52" width="88" height="10" fill={isNight ? '#6E5DAB' : '#FFA6C7'} />
      <rect x="662" y="62" width="116" height="12" fill={isNight ? '#7E6DC0' : '#FF8FB8'} />
      <rect x="654" y="74" width="132" height="10" fill={isNight ? '#4A3E78' : '#E874A1'} />

      {/* Pixel specular highlights on dome */}
      <rect x="684" y="54" width="16" height="6" fill="#FFFFFF" opacity="0.6" />
      <rect x="672" y="64" width="12" height="6" fill="#FFFFFF" opacity="0.45" />
      <rect x="654" y="72" width="132" height="3" fill="#A8D8FF" opacity={isNight ? 0.85 : 0.7} />

      {/* Glowing pixel bulb */}
      <rect x="698" y="84" width="44" height="8" fill={isNight ? '#FFE5F1' : '#FFFFFF'} />
      <rect x="706" y="92" width="28" height="6" fill={isNight ? '#FFD1E3' : '#FFF7FA'} />
      <rect x="712" y="98" width="16" height="4" fill={isNight ? '#A8D8FF' : '#FFD1E3'} />

      {/* Little decorative hanging star charm */}
      <rect x="772" y="84" width="2" height="14" fill="#C8B6FF" />
      <rect x="769" y="98" width="8" height="8" fill="#FFD1E3" />
      <rect x="771" y="100" width="4" height="4" fill="#FFFFFF" />

      {showHotspots && (
        <circle
          cx="720"
          cy="72"
          r="20"
          fill="none"
          stroke="#FF6FAE"
          strokeWidth="3"
          strokeDasharray="6 4"
          className="animate-hotspot-ring"
        />
      )}
    </g>
  );
};
