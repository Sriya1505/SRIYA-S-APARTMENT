import React from 'react';
import { CinemaLightingModeId, LIGHTING_MODES } from './MovieNightSystem';

interface CinemaLightingProps {
  lightingMode: CinemaLightingModeId;
  starCeilingOn: boolean;
  screenPowerOn: boolean;
  isPlaying: boolean;
  onCycleLighting: () => void;
  onHover: (info: { title: string; hint: string; accent?: 'pink' | 'blue' | 'lavender' } | null) => void;
}

const STAR_POSITIONS = [
  { x: 184, y: 66, r: 2.2 },
  { x: 256, y: 82, r: 1.8 },
  { x: 332, y: 62, r: 2.4 },
  { x: 428, y: 76, r: 1.9 },
  { x: 520, y: 58, r: 2.5 },
  { x: 616, y: 74, r: 1.7 },
  { x: 720, y: 60, r: 2.6 },
  { x: 824, y: 76, r: 1.8 },
  { x: 916, y: 58, r: 2.4 },
  { x: 1018, y: 78, r: 2.0 },
  { x: 1112, y: 64, r: 2.3 },
  { x: 1208, y: 80, r: 1.9 },
  { x: 1284, y: 66, r: 2.2 },
];

/**
 * 2D SVG Luxury Cinema Lighting & Neon Wall Signage Layer:
 * Ceiling star lights, acoustic wall LED bars, screen ambient halo, floor pathway guides,
 * and original glowing "NOW SHOWING ♡" & "JUST ONE MORE MOVIE!" neon signs.
 */
export const CinemaLighting: React.FC<CinemaLightingProps> = ({
  lightingMode,
  starCeilingOn,
  screenPowerOn,
  isPlaying,
  onCycleLighting,
  onHover,
}) => {
  const meta = LIGHTING_MODES.find((l) => l.id === lightingMode) ?? LIGHTING_MODES[0];
  const isBright = lightingMode === 'cleaning';
  const isCozy = lightingMode === 'cozy';

  return (
    <g className="pixel-crisp">
      {/* Deep Navy / Midnight Purple Luxury Acoustic Cinema Wall Backdrop */}
      <rect
        x="108"
        y="44"
        width="1224"
        height="576"
        rx="12"
        fill={isBright ? '#3A4372' : isCozy ? '#2A2852' : '#181C38'}
        opacity={isBright ? 0.82 : 0.96}
      />

      {/* Recessed Padded Acoustic Wall Panels (Left & Right Cinema Walls) */}
      {[134, 214, 1146, 1226].map((px, i) => (
        <g key={px}>
          <rect
            x={px}
            y="108"
            width="64"
            height="340"
            rx="10"
            fill={isBright ? '#495388' : '#22284B'}
            stroke={i % 2 === 0 ? meta.ledPrimary : meta.ledSecondary}
            strokeWidth="2"
            opacity="0.72"
          />
          {/* Subtle vertical acoustic ribbing */}
          <line x1={px + 20} y1="120" x2={px + 20} y2="436" stroke="#FFFFFF" strokeWidth="1" opacity="0.1" />
          <line x1={px + 44} y1="120" x2={px + 44} y2="436" stroke="#FFFFFF" strokeWidth="1" opacity="0.1" />
        </g>
      ))}

      {/* Wall-Mounted Vertical RGB LED Light Strips */}
      {[316, 1120].map((lx, idx) => (
        <g key={lx}>
          <rect
            x={lx - 4}
            y="104"
            width="14"
            height="376"
            rx="7"
            fill={idx === 0 ? meta.ledPrimary : meta.ledSecondary}
            opacity="0.22"
          />
          <rect
            x={lx}
            y="108"
            width="6"
            height="368"
            rx="3"
            fill={idx === 0 ? meta.ledPrimary : meta.ledSecondary}
            opacity="0.95"
          />
        </g>
      ))}

      {/* Twinkling Starry Cinema Ceiling */}
      {starCeilingOn && (
        <g>
          {STAR_POSITIONS.map((s, i) => (
            <g key={i} className={i % 2 === 0 ? 'animate-twinkle' : ''}>
              <circle cx={s.x} cy={s.y} r={s.r * 2.4} fill={i % 2 === 0 ? meta.ledSecondary : meta.ledPrimary} opacity="0.22" />
              <circle cx={s.x} cy={s.y} r={s.r} fill={i % 3 === 0 ? '#FFF8DC' : i % 3 === 1 ? '#FFE6F2' : '#D9EEFF'} />
            </g>
          ))}
        </g>
      )}

      {/* Overhead Dimmable Ceiling Cove Strip (Click to Cycle 5 Lighting Modes!) */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onCycleLighting}
        onMouseEnter={() =>
          onHover({
            title: `Cinema Lighting: ${meta.emoji} ${meta.label}`,
            hint: 'Click to cycle Movie, Romantic, Gaming RGB, Cozy & Cleaning lights 💡',
            accent: 'lavender',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        <rect x="160" y="50" width="1120" height="8" rx="4" fill={meta.ledPrimary} opacity="0.92" />
        <rect x="200" y="62" width="1040" height="5" rx="2.5" fill={meta.ledSecondary} opacity="0.82" />
        {isBright && (
          <polygon points="160,58 1280,58 1340,620 100,620" fill="#FFFFFF" opacity="0.16" />
        )}
      </g>

      {/* Dynamic Screen Ambient Wall Halo */}
      {screenPowerOn && (
        <rect
          x="336"
          y="96"
          width="768"
          height="386"
          rx="24"
          fill={isPlaying ? meta.ledSecondary : meta.ledPrimary}
          opacity={isPlaying ? 0.2 : 0.12}
        />
      )}

      {/* ==================== NEON SIGN 1: "NOW SHOWING ♡" (Top Center Above Screen) ==================== */}
      <g transform="translate(590, 68)">
        <rect
          x="0"
          y="0"
          width="260"
          height="34"
          rx="12"
          fill="#12162E"
          stroke={meta.ledPrimary}
          strokeWidth="2.5"
        />
        <text
          x="130"
          y="21"
          textAnchor="middle"
          fill="#FFE6F2"
          fontFamily="'Silkscreen', monospace"
          fontSize="11"
          fontWeight="bold"
          letterSpacing="1.2"
        >
          NOW SHOWING ♡
        </text>
      </g>

      {/* ==================== NEON SIGN 2: "JUST ONE MORE MOVIE!" (Right Wall Above Gaming) ==================== */}
      <g transform="translate(1134, 114)">
        <rect
          x="0"
          y="0"
          width="174"
          height="44"
          rx="10"
          fill="#141834"
          stroke={meta.ledSecondary}
          strokeWidth="2.2"
        />
        <text
          x="87"
          y="19"
          textAnchor="middle"
          fill="#A8D8FF"
          fontFamily="'Silkscreen', monospace"
          fontSize="8.5"
          fontWeight="bold"
        >
          JUST ONE MORE
        </text>
        <text
          x="87"
          y="34"
          textAnchor="middle"
          fill="#FF9FCB"
          fontFamily="'Silkscreen', monospace"
          fontSize="9"
          fontWeight="bold"
        >
          MOVIE! ✨
        </text>
      </g>

      {/* Original Pastel Pixel Cinema Art Poster + Collectible Display Shelf (Left Wall) */}
      <g transform="translate(138, 120)">
        <rect x="0" y="0" width="136" height="162" rx="10" fill="#FFF8F5" stroke="#E8C58E" strokeWidth="2.5" />
        <rect x="8" y="8" width="120" height="146" rx="6" fill="#232B56" />
        {/* Original Pastel Moon & Sakura Cinema Illustration */}
        <circle cx="68" cy="60" r="28" fill="#FF9FCB" opacity="0.9" />
        <circle cx="80" cy="52" r="22" fill="#232B56" />
        <circle cx="44" cy="40" r="3" fill="#FFF3B0" />
        <circle cx="96" cy="36" r="2.5" fill="#A8D8FF" />
        <rect x="20" y="106" width="96" height="36" rx="6" fill="#141830" opacity="0.8" />
        <text x="68" y="122" textAnchor="middle" fill="#FFE6F2" fontFamily="'Silkscreen', monospace" fontSize="8">
          STARLIGHT
        </text>
        <text x="68" y="135" textAnchor="middle" fill="#A8D8FF" fontFamily="'Silkscreen', monospace" fontSize="7">
          CINEMA CLUB
        </text>
      </g>

      {/* Movie Collectible Mini Display Shelf Below Poster */}
      <g transform="translate(138, 298)">
        <rect x="0" y="28" width="136" height="10" rx="4" fill="#303B60" stroke={meta.ledPrimary} strokeWidth="1.5" />
        {/* Golden Award Trophy, Clapperboard & Mini Plushie */}
        <rect x="16" y="4" width="22" height="24" rx="4" fill="#1E2448" stroke="#FFF8F5" strokeWidth="1.4" />
        <line x1="16" y1="10" x2="38" y2="10" stroke="#FF9FCB" strokeWidth="3" />
        <circle cx="68" cy="14" r="9" fill="#FDE047" stroke="#303B60" strokeWidth="1.2" />
        <rect x="64" y="22" width="8" height="6" fill="#E8C58E" />
        <circle cx="106" cy="18" r="10" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
        <circle cx="102" cy="16" r="1.5" fill="#303B60" />
        <circle cx="110" cy="16" r="1.5" fill="#303B60" />
      </g>

      {/* Floor-Level Glowing Cinema Pathway LED Guides */}
      <g>
        {[290, 350, 410, 1026, 1086, 1146].map((fx, idx) => (
          <g key={fx}>
            <ellipse cx={fx} cy="648" rx="14" ry="4" fill={idx % 2 === 0 ? meta.ledPrimary : meta.ledSecondary} opacity="0.28" />
            <rect x={fx - 8} y="646" width="16" height="4" rx="2" fill={idx % 2 === 0 ? meta.ledPrimary : meta.ledSecondary} />
          </g>
        ))}
        {[440, 560, 680, 800, 920].map((fx, idx) => (
          <circle
            key={fx}
            cx={fx}
            cy="832"
            r="3.5"
            fill={idx % 2 === 0 ? meta.ledSecondary : meta.ledPrimary}
            opacity="0.85"
          />
        ))}
      </g>
    </g>
  );
};
