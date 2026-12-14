import React from 'react';
import { TimeOfDay, TooltipPayload } from '../types/apartment';

interface DiningLightingProps {
  timeOfDay: TimeOfDay;
  chandelierOn: boolean;
  sconcesOn: boolean;
  candlesLit: boolean;
  onToggleChandelier: () => void;
  onToggleSconces: () => void;
  onHover: (tip: TooltipPayload | null) => void;
}

/**
 * Luxury Pastel Crystal Chandelier, Warm Wall Sconces & Day/Evening/Night Lighting Glow.
 */
export const DiningLighting: React.FC<DiningLightingProps> = ({
  timeOfDay,
  chandelierOn,
  sconcesOn,
  candlesLit,
  onToggleChandelier,
  onToggleSconces,
  onHover,
}) => {
  const isNight = timeOfDay === 'night';
  const isEvening = timeOfDay === 'evening';

  return (
    <g className="pixel-crisp">
      {/* Warm Ambient Chandelier Glow Halo */}
      {chandelierOn && (
        <circle
          cx="720"
          cy="146"
          r={isNight ? 215 : isEvening ? 175 : 130}
          fill="url(#lampGlowGrad)"
          opacity={isNight ? 0.9 : 0.65}
          style={{ pointerEvents: 'none' }}
        />
      )}

      {/* Subtle Warm Candlelight Ambient Glow Over Dining Table */}
      {candlesLit && (
        <ellipse
          cx="720"
          cy="686"
          rx="168"
          ry="74"
          fill="#FFE082"
          opacity={isNight ? 0.22 : isEvening ? 0.14 : 0.08}
          className="animate-twinkle"
          style={{ pointerEvents: 'none' }}
        />
      )}

      {/* GRAND CRYSTAL PASTEL CHANDELIER + DUAL PENDANTS */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onToggleChandelier}
        onMouseEnter={() =>
          onHover({
            title: 'Luxury Crystal Pastel Chandelier',
            hint: chandelierOn ? 'Warm chandelier ON — Click to dim 💡' : 'Click to illuminate dining room ✨',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Main Ceiling Rod & Gold Medallion */}
        <ellipse cx="720" cy="14" rx="34" ry="8" fill="#E8C58E" stroke="#303B60" strokeWidth="1.4" />
        <line x1="720" y1="18" x2="720" y2="86" stroke="#E8C58E" strokeWidth="4" />

        {/* Graceful Gold Arms */}
        <path d="M 632 104 Q 676 132 720 88 Q 764 132 808 104" fill="none" stroke="#E8C58E" strokeWidth="3.5" />
        <path d="M 664 114 Q 692 134 720 96 Q 748 134 776 114" fill="none" stroke="#D4A85E" strokeWidth="2.8" />

        {/* 5 Glowing Crystal Bulbs & Draped Crystal Drops */}
        {[632, 668, 720, 772, 808].map((bx, i) => {
          const by = i === 2 ? 104 : i === 1 || i === 3 ? 110 : 102;
          return (
            <g key={bx}>
              <rect x={bx - 8} y={by - 16} width="16" height="14" rx="4" fill={chandelierOn ? '#FFF8F5' : '#6A739C'} stroke="#E8C58E" strokeWidth="1.3" />
              <circle
                cx={bx}
                cy={by - 20}
                r="5.5"
                fill={chandelierOn ? '#FFF3B0' : '#4A5587'}
                className={chandelierOn ? 'animate-twinkle' : undefined}
              />
              {/* Hanging crystal drop */}
              <line x1={bx} y1={by} x2={bx} y2={by + 16} stroke="#D9EEFF" strokeWidth="1.6" />
              <polygon
                points={`${bx},${by + 14} ${bx + 4},${by + 20} ${bx},${by + 26} ${bx - 4},${by + 20}`}
                fill={chandelierOn ? '#EBF6FF' : '#94A3B8'}
                stroke="#A8D8FF"
                strokeWidth="1"
              />
            </g>
          );
        })}

        {/* Side Delicate Rose-Glass Pendant Accents */}
        {[546, 894].map((px) => (
          <g key={px}>
            <line x1={px} y1="0" x2={px} y2="112" stroke="#E8C58E" strokeWidth="2" />
            <circle cx={px} cy="122" r="14" fill={chandelierOn ? '#FFE6F2' : '#4A5587'} stroke="#E8C58E" strokeWidth="2" />
            {chandelierOn && <circle cx={px} cy="122" r="6" fill="#FFF3B0" className="animate-twinkle" />}
          </g>
        ))}
      </g>

      {/* WARM GOLDEN WALL SCONCES (LEFT & RIGHT FEATURE WALL) */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onToggleSconces}
        onMouseEnter={() =>
          onHover({
            title: 'Warm Gold Wall Sconces',
            hint: sconcesOn ? 'Click to dim wall sconces 🕯️' : 'Click to turn on ambient wall sconces ✨',
            accent: 'lavender',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {[428, 984].map((sx) => (
          <g key={sx}>
            {sconcesOn && (
              <circle cx={sx} cy="242" r="44" fill="#FFE082" opacity={isNight ? 0.32 : 0.16} style={{ pointerEvents: 'none' }} />
            )}
            <rect x={sx - 5} y="252" width="10" height="24" rx="4" fill="#E8C58E" stroke="#303B60" strokeWidth="1.2" />
            <polygon
              points={`${sx - 12},250 ${sx + 12},250 ${sx + 8},228 ${sx - 8},228`}
              fill={sconcesOn ? '#FFF8E7' : '#6A739C'}
              stroke="#D4A85E"
              strokeWidth="1.4"
            />
          </g>
        ))}
      </g>
    </g>
  );
};
