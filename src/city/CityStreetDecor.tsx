import React from 'react';
import { CITY_WORLD_W } from './cityData';

interface CityStreetDecorProps {
  isNight: boolean;
  isEvening: boolean;
  isRain: boolean;
}

const SAKURA_TREES_NORTH = [342, 780, 1338, 1752, 2192, 2650];
const SAKURA_TREES_SOUTH = [840, 1340, 1840, 2320, 2720];
const CROSSWALKS = [400, 1065, 1765, 2410];

/**
 * Pastel Japanese-Inspired Open City Scenery Layer:
 * Distant skyline & sakura tower, hanging Japanese lanterns, traffic signals at zebra crossings,
 * cherry blossom street trees, falling sakura petals, planter beds & glossy rain reflections.
 */
export const CityStreetDecor: React.FC<CityStreetDecorProps> = ({
  isNight,
  isEvening,
  isRain,
}) => {
  const silhouette = isNight ? '#1D2448' : isEvening ? '#A988BD' : '#C9E2FA';

  return (
    <g className="pixel-crisp" style={{ pointerEvents: 'none' }}>
      {/* Distant Pastel Japanese City Skyline & Ferris Wheel Horizon */}
      <g opacity={isNight ? 0.85 : 0.72}>
        {[120, 320, 560, 880, 1180, 1520, 1840, 2140, 2480, 2720].map((bx, i) => (
          <rect
            key={bx}
            x={bx}
            y={140 + (i % 3) * 32}
            width={88 + (i % 2) * 36}
            height={200}
            rx="6"
            fill={silhouette}
          />
        ))}
        {/* Iconic Pastel Sakura Tower (Center-Left Horizon) */}
        <polygon points="736,340 756,96 776,340" fill={isNight ? '#FF6FAD' : '#FF9FCB'} opacity="0.85" />
        <rect x="742" y="182" width="28" height="10" rx="3" fill="#FFFDF9" />
        {/* Pastel Waterfront Ferris Wheel (Far-East Horizon) */}
        <circle cx="2680" cy="196" r="78" fill="none" stroke="#FF9FCB" strokeWidth="4" />
        <circle cx="2680" cy="196" r="14" fill="#A8D8FF" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const gx = 2680 + Math.cos(rad) * 78;
          const gy = 196 + Math.sin(rad) * 78;
          return <circle key={deg} cx={gx} cy={gy} r="8" fill={deg % 90 === 0 ? '#FFE6F2' : '#D9EEFF'} />;
        })}
      </g>

      {/* Live Pastel Traffic Signals at All 4 Pedestrian Zebra Crossings */}
      {CROSSWALKS.map((cwX, idx) => (
        <g key={`sig-${cwX}`} transform={`translate(${cwX + 42}, 516)`}>
          <rect x="0" y="14" width="6" height="48" fill="#303B60" />
          <rect x="-8" y="-12" width="22" height="34" rx="5" fill="#1E2448" stroke="#FFFDF9" strokeWidth="1.5" />
          <circle cx="3" cy="-4" r="3.5" fill={idx % 2 === 0 ? '#F43F5E' : '#475569'} />
          <circle cx="3" cy="5" r="3.5" fill="#FDE047" opacity="0.35" />
          <circle cx="3" cy="14" r="3.5" fill={idx % 2 === 1 ? '#34D399' : '#475569'} />
        </g>
      ))}

      {/* Japanese Glowing Pastel Paper Lantern Garlands Along Sidewalks */}
      <g>
        {Array.from({ length: 16 }).map((_, i) => {
          const lx = 160 + i * 172;
          return (
            <g key={`lan-${lx}`} transform={`translate(${lx}, 456)`}>
              {(isNight || isEvening) && (
                <circle cx="0" cy="8" r="22" fill={i % 2 === 0 ? '#FF9FCB' : '#FFE699'} opacity="0.22" />
              )}
              <ellipse
                cx="0"
                cy="8"
                rx="8"
                ry="11"
                fill={i % 2 === 0 ? '#FFE6F2' : '#FFF4CC'}
                stroke="#FF6FAD"
                strokeWidth="1.5"
              />
            </g>
          );
        })}
      </g>

      {/* Cherry Blossom Trees & Sidewalk Flower Planters */}
      {SAKURA_TREES_NORTH.map((tx) => (
        <g key={`tn-${tx}`} transform={`translate(${tx}, 418)`} className="animate-leaf-sway">
          <rect x="-6" y="34" width="12" height="46" rx="4" fill="#8C6245" />
          <circle cx="0" cy="16" r="28" fill="#FFB8DC" />
          <circle cx="-18" cy="24" r="18" fill="#FF9FCB" />
          <circle cx="18" cy="24" r="18" fill="#FFE6F2" />
        </g>
      ))}

      {SAKURA_TREES_SOUTH.map((tx) => (
        <g key={`ts-${tx}`} transform={`translate(${tx}, 730)`} className="animate-leaf-sway">
          <rect x="-5" y="26" width="10" height="36" rx="3" fill="#8C6245" />
          <circle cx="0" cy="12" r="24" fill="#FFB8DC" />
          <circle cx="-14" cy="18" r="15" fill="#FF9FCB" />
          <circle cx="14" cy="18" r="15" fill="#FFE6F2" />
        </g>
      ))}

      {/* Gently Drifting Sakura Cherry Blossom Petals Across the Boulevard */}
      {[280, 560, 890, 1210, 1580, 1920, 2240, 2560].map((px, i) => (
        <ellipse
          key={`pet-${px}`}
          cx={px}
          cy={380 + (i % 4) * 95}
          rx="5"
          ry="3"
          fill={i % 2 === 0 ? '#FF9FCB' : '#FFE6F2'}
          opacity="0.85"
          className="animate-bounce"
        />
      ))}

      {/* Extra Glossy Rain Reflections on Boulevard When Raining */}
      {isRain && (
        <g opacity="0.4">
          {Array.from({ length: 12 }).map((_, i) => (
            <ellipse
              key={`pud-${i}`}
              cx={180 + i * 230}
              cy={620 + (i % 3) * 42}
              rx="42"
              ry="9"
              fill="#75BDF5"
            />
          ))}
          <rect x="0" y="0" width={CITY_WORLD_W} height="1260" fill="#60A5FA" opacity="0.06" />
        </g>
      )}
    </g>
  );
};
