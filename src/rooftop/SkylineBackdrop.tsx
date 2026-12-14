import React from 'react';
import { TimeOfDay, WeatherMode } from '../types/apartment';

interface SkylineBackdropProps {
  timeOfDay: TimeOfDay;
  weather: WeatherMode;
  fairyLightsOn: boolean;
}

const TOWERS = [
  { x: 118, w: 68, h: 196 },
  { x: 198, w: 56, h: 150 },
  { x: 266, w: 84, h: 242 },
  { x: 364, w: 62, h: 174 },
  { x: 440, w: 94, h: 268 },
  { x: 548, w: 64, h: 186 },
  { x: 626, w: 88, h: 248 },
  { x: 728, w: 72, h: 214 },
  { x: 814, w: 96, h: 278 },
  { x: 924, w: 66, h: 184 },
  { x: 1004, w: 84, h: 236 },
  { x: 1102, w: 70, h: 198 },
  { x: 1184, w: 82, h: 254 },
  { x: 1278, w: 64, h: 172 },
];

/**
 * Panoramic 5-Star Pastel City Skyline Backdrop for Sriya's Luxury Rooftop Resort & Infinity Pool.
 * Adapts dynamically to Morning, Sunset/Evening, Starry Night & Pastel Rain!
 */
export const SkylineBackdrop: React.FC<SkylineBackdropProps> = ({
  timeOfDay,
  weather,
  fairyLightsOn,
}) => {
  const isNight = timeOfDay === 'night';
  const isEvening = timeOfDay === 'evening';

  const skyTop = isNight ? '#131838' : isEvening ? '#7E65A8' : '#85C8FF';
  const skyMid = isNight ? '#242B5E' : isEvening ? '#FF9CC2' : '#C8E9FF';
  const skyBot = isNight ? '#393372' : isEvening ? '#FFD1A9' : '#FFF4F8';
  const towerFill = isNight ? '#1D2247' : isEvening ? '#68568C' : '#B9D6F2';
  const towerAccent = isNight ? '#2A3264' : isEvening ? '#8669A8' : '#D2E6FA';

  return (
    <g className="pixel-crisp">
      <defs>
        <linearGradient id="skyResortGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="56%" stopColor={skyMid} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
      </defs>

      {/* Panoramic Open Sky */}
      <rect x="96" y="42" width="1248" height="444" rx="14" fill="url(#skyResortGrad)" />

      {/* Sun / Crescent Moon & Fluffy Clouds or Twinkling Stars */}
      {isNight ? (
        <g>
          <circle cx="1160" cy="116" r="32" fill="#FFF8DC" />
          <circle cx="1174" cy="108" r="28" fill={skyTop} />
          {[168, 286, 412, 540, 684, 804, 948, 1068, 1266].map((sx, i) => (
            <circle
              key={sx}
              cx={sx}
              cy={76 + (i % 3) * 32}
              r={i % 2 === 0 ? 2.5 : 1.8}
              fill="#FFF8DC"
              className="animate-twinkle"
            />
          ))}
        </g>
      ) : (
        <g>
          <circle
            cx={isEvening ? 720 : 1120}
            cy={isEvening ? 242 : 122}
            r={isEvening ? 58 : 38}
            fill={isEvening ? '#FFE0A3' : '#FFF7CC'}
            opacity="0.9"
          />
          {[220, 540, 910, 1210].map((cx, i) => (
            <g key={cx} opacity={isEvening ? 0.65 : 0.85}>
              <ellipse cx={cx} cy={126 + (i % 2) * 30} rx="52" ry="18" fill="#FFFFFF" />
              <ellipse cx={cx + 26} cy={118 + (i % 2) * 30} rx="34" ry="14" fill="#FFF8F5" />
            </g>
          ))}
        </g>
      )}

      {/* Multi-Layer Panoramic City Skyline Towers */}
      {TOWERS.map((t, idx) => {
        const ty = 466 - t.h;
        return (
          <g key={t.x}>
            <rect
              x={t.x}
              y={ty}
              width={t.w}
              height={t.h}
              rx="4"
              fill={idx % 2 === 0 ? towerFill : towerAccent}
            />
            {/* Glowing Spire Lights */}
            {idx % 3 === 0 && (
              <>
                <line x1={t.x + t.w / 2} y1={ty - 24} x2={t.x + t.w / 2} y2={ty} stroke="#E8C58E" strokeWidth="2.5" />
                <circle cx={t.x + t.w / 2} cy={ty - 24} r="3.5" fill="#FF6FAD" className="animate-twinkle" />
              </>
            )}
            {/* Illuminated Skyline Windows */}
            {Array.from({ length: Math.min(6, Math.floor(t.h / 32)) }).map((_, row) =>
              Array.from({ length: Math.floor((t.w - 14) / 16) }).map((__, col) => (
                <rect
                  key={`${row}-${col}`}
                  x={t.x + 10 + col * 16}
                  y={ty + 18 + row * 28}
                  width="8"
                  height="12"
                  rx="1.5"
                  fill={
                    isNight
                      ? (row + col + idx) % 3 === 0
                        ? '#FFE699'
                        : (row + col) % 2 === 0
                        ? '#FF9FCB'
                        : '#A8D8FF'
                      : isEvening
                      ? '#FFE6B8'
                      : '#FFFFFF'
                  }
                  opacity={isNight ? 0.85 : isEvening ? 0.55 : 0.35}
                />
              ))
            )}
          </g>
        );
      })}

      {/* Glass Rooftop Safety Balustrade with Champagne-Gold Rail */}
      <rect x="96" y="446" width="1248" height="44" fill="#D9EEFF" opacity="0.28" />
      <rect x="96" y="444" width="1248" height="6" rx="3" fill="#E8C58E" />
      {[180, 360, 540, 720, 900, 1080, 1260].map((px) => (
        <rect key={px} x={px} y="446" width="6" height="44" fill="#E8C58E" opacity="0.85" />
      ))}

      {/* Draped Overhead Resort Fairy Lights */}
      {fairyLightsOn && (
        <g>
          <path
            d="M 110 66 Q 410 116 720 70 Q 1030 116 1330 66"
            fill="none"
            stroke="#E8C58E"
            strokeWidth="2"
          />
          {[190, 290, 390, 490, 590, 690, 790, 890, 990, 1090, 1190, 1270].map((fx, i) => (
            <g key={fx} className="animate-twinkle">
              <circle cx={fx} cy={i % 2 === 0 ? 84 : 92} r="7" fill="#FFE699" opacity="0.3" />
              <circle cx={fx} cy={i % 2 === 0 ? 84 : 92} r="3" fill={i % 2 === 0 ? '#FFF7CC' : '#FFD1E6'} />
            </g>
          ))}
        </g>
      )}

      {/* Gentle Rain Streaks Over Skyline When Weather is Rain */}
      {weather === 'rain' && (
        <g opacity="0.45">
          {[180, 310, 460, 610, 760, 920, 1080, 1220].map((rx, i) => (
            <line
              key={rx}
              x1={rx}
              y1={64 + (i % 3) * 28}
              x2={rx - 18}
              y2={240 + (i % 2) * 80}
              stroke="#BAE6FD"
              strokeWidth="2"
              strokeDasharray="10 12"
            />
          ))}
        </g>
      )}
    </g>
  );
};
