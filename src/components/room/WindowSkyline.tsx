import React from 'react';
import { ThemeMode } from '../../types/workspace';

interface WindowSkylineProps {
  theme: ThemeMode;
}

const STARS = [
  { x: 486, y: 146, s: 4, d: '2.4s', dl: '0s' },
  { x: 534, y: 128, s: 3, d: '3.1s', dl: '0.5s' },
  { x: 590, y: 158, s: 4, d: '2.7s', dl: '1.1s' },
  { x: 652, y: 132, s: 3, d: '3.4s', dl: '0.3s' },
  { x: 716, y: 148, s: 4, d: '2.2s', dl: '0.9s' },
  { x: 786, y: 126, s: 3, d: '2.9s', dl: '1.4s' },
  { x: 834, y: 164, s: 4, d: '3.3s', dl: '0.2s' },
  { x: 926, y: 142, s: 3, d: '2.5s', dl: '0.8s' },
  { x: 626, y: 184, s: 3, d: '3.0s', dl: '1.6s' },
  { x: 758, y: 186, s: 3, d: '2.6s', dl: '0.4s' },
];

const BACK_BUILDINGS = [
  { x: 468, y: 236, w: 48, h: 112 },
  { x: 520, y: 214, w: 56, h: 134 },
  { x: 582, y: 242, w: 44, h: 106 },
  { x: 632, y: 204, w: 62, h: 144 },
  { x: 700, y: 226, w: 54, h: 122 },
  { x: 760, y: 196, w: 66, h: 152 },
  { x: 832, y: 222, w: 52, h: 126 },
  { x: 890, y: 208, w: 60, h: 140 },
  { x: 954, y: 240, w: 30, h: 108 },
];

const FRONT_BUILDINGS = [
  { x: 466, y: 266, w: 58, h: 82, windows: 3 },
  { x: 530, y: 248, w: 64, h: 100, windows: 4 },
  { x: 604, y: 274, w: 52, h: 74, windows: 3 },
  { x: 664, y: 244, w: 72, h: 104, windows: 4 },
  { x: 744, y: 262, w: 58, h: 86, windows: 3 },
  { x: 810, y: 238, w: 68, h: 110, windows: 4 },
  { x: 886, y: 260, w: 64, h: 88, windows: 3 },
  { x: 956, y: 278, w: 28, h: 70, windows: 1 },
];

export const WindowSkyline: React.FC<WindowSkylineProps> = ({ theme }) => {
  const isNight = theme === 'night';

  return (
    <g className="pixel-crisp">
      {/* Outer window shadow */}
      <rect
        x="456"
        y="102"
        width="540"
        height="262"
        fill={isNight ? '#15122B' : '#D9C8F5'}
        opacity="0.5"
      />

      {/* Outer pastel window frame */}
      <rect
        x="452"
        y="96"
        width="536"
        height="256"
        fill={isNight ? '#4E437A' : '#FFFFFF'}
      />
      <rect
        x="458"
        y="102"
        width="524"
        height="244"
        fill={isNight ? '#352D59' : '#FFD1E3'}
      />

      {/* Clipped sky & skyline viewport */}
      <g clipPath="url(#windowViewportClip)">
        {/* Sky gradient */}
        <rect
          x="466"
          y="110"
          width="508"
          height="228"
          fill={isNight ? 'url(#nightSkyGrad)' : 'url(#daySkyGrad)'}
        />

        {/* Subtle pixel horizon glow bands */}
        <rect
          x="466"
          y="250"
          width="508"
          height="32"
          fill={isNight ? '#5C3B7E' : '#FFD1E3'}
          opacity={isNight ? 0.45 : 0.65}
        />
        <rect
          x="466"
          y="282"
          width="508"
          height="56"
          fill={isNight ? '#7E4B8E' : '#FFB8D4'}
          opacity={isNight ? 0.35 : 0.4}
        />

        {/* Twinkling stars in night mode */}
        {isNight &&
          STARS.map((st, idx) => (
            <rect
              key={idx}
              x={st.x}
              y={st.y}
              width={st.s}
              height={st.s}
              fill={idx % 2 === 0 ? '#FFFFFF' : '#FFD1E3'}
              className="animate-twinkle"
              style={
                {
                  '--twinkle-dur': st.d,
                  '--twinkle-delay': st.dl,
                } as React.CSSProperties
              }
            />
          ))}

        {/* Sun (Day) or Crescent Moon (Night) */}
        {isNight ? (
          <g>
            <rect x="876" y="138" width="28" height="28" fill="#FFF2B8" opacity="0.22" />
            <rect x="880" y="142" width="20" height="20" fill="#FFF4CC" />
            <rect x="888" y="140" width="16" height="16" fill="#231D47" />
          </g>
        ) : (
          <g>
            <rect x="868" y="130" width="44" height="44" fill="#FFD1E3" opacity="0.45" />
            <rect x="876" y="138" width="28" height="28" fill="#FFF7FB" />
            <rect x="880" y="142" width="20" height="20" fill="#FFFFFF" />
          </g>
        )}

        {/* Animated Pixel Cloud 1 */}
        <g className="animate-cloud-slow" opacity={isNight ? 0.35 : 0.92}>
          <rect x="466" y="154" width="68" height="14" fill={isNight ? '#7B68A8' : '#FFFFFF'} />
          <rect x="478" y="144" width="40" height="12" fill={isNight ? '#9682C4' : '#FFFFFF'} />
          <rect x="488" y="138" width="20" height="8" fill={isNight ? '#A894D6' : '#FFF4F9'} />
          <rect x="470" y="164" width="60" height="6" fill={isNight ? '#5C4B8A' : '#FFD1E3'} />
        </g>

        {/* Animated Pixel Cloud 2 */}
        <g
          className="animate-cloud-mid"
          style={{ animationDelay: '-11s' }}
          opacity={isNight ? 0.3 : 0.88}
        >
          <rect x="466" y="186" width="84" height="14" fill={isNight ? '#6E5C9C' : '#FFFFFF'} />
          <rect x="480" y="176" width="52" height="12" fill={isNight ? '#8775B5' : '#FFFFFF'} />
          <rect x="498" y="170" width="22" height="8" fill={isNight ? '#A08DD0' : '#EBF6FF'} />
          <rect x="472" y="196" width="72" height="5" fill={isNight ? '#4F3F7A' : '#A8D8FF'} />
        </g>

        {/* Animated Pixel Cloud 3 */}
        <g
          className="animate-cloud-fast"
          style={{ animationDelay: '-6s' }}
          opacity={isNight ? 0.25 : 0.82}
        >
          <rect x="466" y="134" width="50" height="10" fill={isNight ? '#7F6CB0' : '#FFFFFF'} />
          <rect x="476" y="126" width="28" height="10" fill={isNight ? '#9986C9' : '#FFF7FB'} />
          <rect x="470" y="142" width="42" height="4" fill={isNight ? '#584785' : '#FFD1E3'} />
        </g>

        {/* Distant Pastel City Skyline Layer */}
        {BACK_BUILDINGS.map((b, i) => (
          <g key={`back-${i}`}>
            <rect
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              fill={isNight ? '#33285C' : '#C8B6FF'}
              opacity={isNight ? 0.92 : 0.72}
            />
            {/* Roof antenna / pastel spire */}
            {i % 2 === 1 && (
              <rect
                x={b.x + Math.floor(b.w / 2) - 2}
                y={b.y - 14}
                width="4"
                height="14"
                fill={isNight ? '#FF8FB8' : '#A8D8FF'}
              />
            )}
          </g>
        ))}

        {/* Foreground Pastel City Skyline Layer */}
        {FRONT_BUILDINGS.map((b, i) => (
          <g key={`front-${i}`}>
            <rect
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              fill={isNight ? '#211942' : i % 2 === 0 ? '#9DCBFF' : '#F3A6C8'}
            />
            {/* Top rim highlight */}
            <rect
              x={b.x}
              y={b.y}
              width={b.w}
              height="4"
              fill={isNight ? '#6E5AA3' : '#FFFFFF'}
              opacity={isNight ? 0.5 : 0.45}
            />
            {/* Pixel building windows */}
            {Array.from({ length: b.windows }).map((_, col) =>
              Array.from({ length: 4 }).map((__, row) => {
                const wx = b.x + 8 + col * 14;
                const wy = b.y + 10 + row * 14;
                const lit = (i + col + row) % 3 !== 0;
                if (wx + 8 > b.x + b.w - 4) return null;
                return (
                  <rect
                    key={`${col}-${row}`}
                    x={wx}
                    y={wy}
                    width="7"
                    height="8"
                    fill={
                      isNight
                        ? lit
                          ? (col + row) % 2 === 0
                            ? '#FFD1E3'
                            : '#A8D8FF'
                          : '#31265E'
                        : lit
                        ? '#FFFFFF'
                        : '#E6F2FF'
                    }
                    opacity={isNight ? (lit ? 0.92 : 0.6) : 0.75}
                  />
                );
              })
            )}
          </g>
        ))}

        {/* Window Glass Diagonal Reflection Sheen */}
        <polygon
          points="490,110 536,110 476,220 466,220"
          fill="#FFFFFF"
          opacity={isNight ? 0.06 : 0.22}
        />
        <polygon
          points="550,110 570,110 490,260 470,260"
          fill="#FFFFFF"
          opacity={isNight ? 0.04 : 0.14}
        />
      </g>

      {/* Window Muntins / Crossbars */}
      <rect x="716" y="106" width="8" height="236" fill={isNight ? '#4E437A' : '#FFFFFF'} />
      <rect x="462" y="220" width="516" height="8" fill={isNight ? '#4E437A' : '#FFFFFF'} />

      {/* Cute Pastel Top Blinds Valance */}
      <rect x="448" y="92" width="544" height="16" fill={isNight ? '#6957A3' : '#FF8FB8'} />
      <rect x="454" y="108" width="532" height="10" fill={isNight ? '#56468C' : '#FFD1E3'} />
      <rect x="454" y="118" width="532" height="8" fill={isNight ? '#483978' : '#FFA6C7'} />
      <rect x="454" y="126" width="532" height="6" fill={isNight ? '#3C2F66' : '#FFD1E3'} />
      {/* Blinds pull string */}
      <rect x="966" y="126" width="3" height="58" fill={isNight ? '#C8B6FF' : '#FFFFFF'} />
      <rect x="963" y="184" width="9" height="9" fill="#FF8FB8" />

      {/* Windowsill ledge */}
      <rect x="438" y="344" width="564" height="12" fill={isNight ? '#5C4E91' : '#FFFFFF'} />
      <rect x="442" y="356" width="556" height="8" fill={isNight ? '#3C3266' : '#E2D4F8'} />

      {/* Mini Pixel Cactus on Left Windowsill */}
      <g className="animate-leaf-sway">
        <rect x="478" y="328" width="22" height="16" fill="#FF8FB8" />
        <rect x="475" y="324" width="28" height="5" fill="#FF6FAE" />
        <rect x="484" y="302" width="10" height="22" fill="#7CE0B8" />
        <rect x="478" y="310" width="6" height="8" fill="#63CCA2" />
        <rect x="494" y="308" width="6" height="8" fill="#63CCA2" />
        {/* Tiny pink cactus flower */}
        <rect x="486" y="298" width="6" height="5" fill="#FF6FAE" />
      </g>

      {/* Mini Star Jar on Right Windowsill */}
      <g>
        <rect x="936" y="322" width="18" height="22" fill="#A8D8FF" opacity="0.72" />
        <rect x="939" y="318" width="12" height="5" fill="#FF8FB8" />
        <rect x="942" y="328" width="6" height="6" fill="#FFF7CC" className="animate-twinkle" />
        <rect x="939" y="335" width="4" height="4" fill="#FFD1E3" />
      </g>
    </g>
  );
};
