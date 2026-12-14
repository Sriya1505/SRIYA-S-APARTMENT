import React from 'react';
import { useApartment } from '../../context/ApartmentContext';
import { RoomShell } from '../engine/RoomShell';

const SKYLINE_TOWERS = [
  { x: 60, y: 260, w: 96, h: 310 },
  { x: 168, y: 210, w: 112, h: 360 },
  { x: 292, y: 280, w: 88, h: 290 },
  { x: 392, y: 186, w: 124, h: 384 },
  { x: 528, y: 238, w: 102, h: 332 },
  { x: 644, y: 168, w: 132, h: 402 },
  { x: 788, y: 224, w: 108, h: 346 },
  { x: 910, y: 192, w: 120, h: 378 },
  { x: 1044, y: 256, w: 96, h: 314 },
  { x: 1152, y: 204, w: 118, h: 366 },
  { x: 1284, y: 264, w: 112, h: 306 },
];

export const Balcony: React.FC = () => {
  const {
    state,
    toggleFurnitureFlag,
    cycleTimeOfDay,
    toggleWeather,
    moveCharacterTo,
    setTooltip,
    pushToast,
    recordActivity,
    showHotspots,
  } = useApartment();

  const isNight = state.timeOfDay === 'night';
  const isEvening = state.timeOfDay === 'evening';
  const { fairyLightsOn } = state.furniture;

  const skyFill = isNight
    ? 'url(#skyNightGrad)'
    : isEvening
    ? 'url(#skyEveningGrad)'
    : 'url(#skyMorningGrad)';

  return (
    <RoomShell
      floorPattern="deck"
      customWalls={
        <g className="pixel-crisp">
          {/* Expansive Open-Air Sky Backdrop */}
          <rect x="0" y="0" width="1440" height="632" fill={skyFill} />

          {/* Twinkling Stars at Night / Evening */}
          {(isNight || isEvening) &&
            [
              [140, 82],
              [280, 120],
              [420, 68],
              [580, 112],
              [760, 74],
              [930, 96],
              [1120, 72],
              [1270, 118],
            ].map(([sx, sy], i) => (
              <rect
                key={i}
                x={sx}
                y={sy}
                width="6"
                height="6"
                fill={i % 2 === 0 ? '#FFF8F5' : '#FF9FCB'}
                opacity={isNight ? 0.95 : 0.45}
                className="animate-twinkle"
              />
            ))}

          {/* Clickable Sun / Sunset / Moon to Cycle Morning -> Evening -> Night */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={cycleTimeOfDay}
            onMouseEnter={() =>
              setTooltip({
                title: `Sky · ${state.timeOfDay.toUpperCase()}`,
                hint: 'Click sky orb to cycle Morning → Pink Sunset → Night ✨',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {isNight ? (
              <g>
                <rect x="1146" y="76" width="64" height="64" fill="#FFF4CC" />
                <rect x="1166" y="68" width="48" height="48" fill="#1E2546" />
              </g>
            ) : (
              <g>
                <circle
                  cx="1180"
                  cy={isEvening ? 248 : 118}
                  r="64"
                  fill={isEvening ? '#FF9FCB' : '#FFF4C8'}
                  opacity="0.38"
                />
                <rect
                  x="1146"
                  y={isEvening ? 214 : 84}
                  width="68"
                  height="68"
                  fill={isEvening ? '#FFD6EB' : '#FFF8F5'}
                />
              </g>
            )}
          </g>

          {/* Moving Pixel Clouds */}
          <g className="animate-cloud-slow" opacity={isNight ? 0.28 : 0.9}>
            <rect x="120" y="132" width="136" height="24" fill="#FFF8F5" />
            <rect x="148" y="114" width="76" height="22" fill="#FFF8F5" />
            <rect x="130" y="152" width="116" height="8" fill="#FF9FCB" />
          </g>
          <g
            className="animate-cloud-mid"
            style={{ animationDelay: '-12s' }}
            opacity={isNight ? 0.25 : 0.85}
          >
            <rect x="420" y="182" width="164" height="24" fill="#FFF8F5" />
            <rect x="456" y="162" width="88" height="22" fill="#D9EEFF" />
          </g>

          {/* Animated Flying Pixel Birds (Day & Evening) */}
          {!isNight && (
            <g className="animate-cloud-fast" style={{ animationDelay: '-4s' }}>
              <rect x="260" y="164" width="10" height="4" fill="#303B60" />
              <rect x="270" y="168" width="6" height="4" fill="#303B60" />
              <rect x="276" y="164" width="10" height="4" fill="#303B60" />

              <rect x="312" y="148" width="8" height="4" fill="#303B60" />
              <rect x="320" y="152" width="6" height="4" fill="#303B60" />
              <rect x="326" y="148" width="8" height="4" fill="#303B60" />
            </g>
          )}

          {/* Panoramic Pastel City Skyline */}
          {SKYLINE_TOWERS.map((b, i) => (
            <g key={i}>
              <rect
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                fill={
                  isNight
                    ? '#1C2240'
                    : isEvening
                    ? i % 2 === 0
                      ? '#6E5CA8'
                      : '#9E6BA8'
                    : i % 2 === 0
                    ? '#A8D8FF'
                    : '#F2B1D2'
                }
              />
              {Array.from({ length: 4 }).map((_, row) =>
                Array.from({ length: 3 }).map((__, col) => (
                  <rect
                    key={`${row}-${col}`}
                    x={b.x + 14 + col * 24}
                    y={b.y + 18 + row * 28}
                    width="12"
                    height="14"
                    fill={
                      isNight
                        ? (i + row + col) % 2 === 0
                          ? '#FF9FCB'
                          : '#A8D8FF'
                        : '#FFF8F5'
                    }
                    opacity={isNight ? 0.85 : 0.45}
                  />
                ))
              )}
            </g>
          ))}

          {/* Overhead Pergola Beam & Clickable Twinkling Fairy Lights */}
          <rect x="0" y="0" width="1440" height="36" fill={isNight ? '#303B60' : '#FFF8F5'} />
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() =>
              toggleFurnitureFlag(
                'fairyLightsOn',
                ['✨', 'Balcony fairy lights sparkling!'],
                ['🌙', 'Balcony fairy lights turned OFF']
              )
            }
            onMouseEnter={() =>
              setTooltip({
                title: 'Pastel Fairy Lights',
                hint: 'Click to toggle balcony string lights ✨',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <path
              d="M 40 36 Q 360 110 720 44 Q 1080 110 1400 36"
              fill="none"
              stroke="#CDBBFF"
              strokeWidth="4"
            />
            {[120, 220, 340, 460, 580, 720, 860, 980, 1100, 1220, 1320].map((fx, i) => {
              const fy = 44 + Math.round(Math.sin((i / 5) * Math.PI) * 34);
              return (
                <g key={fx}>
                  {fairyLightsOn && (
                    <circle cx={fx} cy={fy + 10} r="22" fill={i % 2 === 0 ? '#FF9FCB' : '#A8D8FF'} opacity="0.38" />
                  )}
                  <rect
                    x={fx - 6}
                    y={fy}
                    width="12"
                    height="14"
                    fill={fairyLightsOn ? (i % 2 === 0 ? '#FFF4CC' : '#FFD6EB') : '#6A739C'}
                    className={fairyLightsOn ? 'animate-twinkle' : undefined}
                  />
                </g>
              );
            })}
          </g>

          {/* Balcony Glass & Pastel Railing */}
          <rect x="0" y="476" width="1440" height="16" fill="#FFF8F5" />
          <rect x="0" y="492" width="1440" height="136" fill="#D9EEFF" opacity="0.28" />
          {Array.from({ length: 16 }).map((_, idx) => (
            <rect key={idx} x={idx * 96} y="492" width="10" height="136" fill="#FFF8F5" />
          ))}
        </g>
      }
      behindCharacter={
        <g className="pixel-crisp">
          {/* Hanging Swaying Balcony Plants */}
          {[220, 1200].map((px) => (
            <g key={px} className="animate-leaf-sway">
              <rect x={px + 20} y="36" width="4" height="72" fill="#CDBBFF" />
              <rect x={px} y="108" width="44" height="32" fill="#FF9FCB" />
              <rect x={px - 12} y="128" width="18" height="44" fill="#7CE0B8" />
              <rect x={px + 12} y="136" width="22" height="54" fill="#5CC99F" />
              <rect x={px + 36} y="126" width="18" height="40" fill="#8EEBC6" />
            </g>
          ))}

          {/* Flower Pots along Balcony Railing */}
          {[290, 440, 960, 1110].map((fx, i) => (
            <g key={fx} className="animate-leaf-sway-alt">
              <rect x={fx} y="446" width="58" height="32" fill={i % 2 === 0 ? '#FF9FCB' : '#A8D8FF'} />
              <rect x={fx + 8} y="422" width="14" height="24" fill="#7CE0B8" />
              <rect x={fx + 26} y="416" width="16" height="30" fill="#5CC99F" />
              <rect x={fx + 6} y="414" width="14" height="12" fill="#FF6FAD" />
              <rect x={fx + 30} y="408" width="14" height="12" fill="#FFF8F5" />
            </g>
          ))}

          {/* Outdoor Lounge Seating (Click to relax & watch sunset!) */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              moveCharacterTo(490, 680, 'relaxing', 'Watching the pastel skyline from the balcony 🌅');
              pushToast('🌅', 'Enjoying the dreamy city breeze!');
              recordActivity('Watched the skyline from the Balcony');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Balcony Lounge Chair',
                hint: 'Click to sit & watch clouds, birds & sunset 🌅',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="424" y="572" width="152" height="96" fill="#FF9FCB" />
            <rect x="438" y="586" width="124" height="72" fill="#FFF8F5" />
            <rect x="412" y="616" width="176" height="58" fill="#A8D8FF" />
            {showHotspots && (
              <circle cx="500" cy="624" r="24" fill="none" stroke="#FF6FAD" strokeWidth="3" strokeDasharray="6 4" className="animate-hotspot-ring" />
            )}
          </g>

          {/* Small Balcony Coffee Table & Rain Toggle Umbrella */}
          <g>
            <rect x="646" y="622" width="136" height="24" fill="#FFF8F5" />
            <rect x="646" y="622" width="136" height="8" fill="#CDBBFF" />
            <rect x="706" y="646" width="16" height="42" fill="#CDBBFF" />
            <rect x="674" y="684" width="80" height="10" fill="#FF9FCB" />
            {/* Teapot & Cups */}
            <rect x="688" y="596" width="32" height="26" fill="#FF9FCB" />
            <rect x="734" y="606" width="18" height="16" fill="#A8D8FF" />
          </g>

          {/* Weather Control Wind Chime (Click to toggle Rain!) */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={toggleWeather}
            onMouseEnter={() =>
              setTooltip({
                title: 'Cloud Weather Wind Chime',
                hint: state.weather === 'rain' ? 'Raining 🌧️ — Click for Clear Sky' : 'Clear Sky 🌤️ — Click to summon Cozy Rain',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="942" y="554" width="112" height="114" fill="#A8D8FF" />
            <rect x="954" y="566" width="88" height="90" fill="#FFF8F5" />
            <text
              x="998"
              y="606"
              textAnchor="middle"
              fill="#303B60"
              fontFamily="'Silkscreen', monospace"
              fontSize="11"
            >
              {state.weather === 'rain' ? 'RAIN' : 'CLEAR'}
            </text>
            <text
              x="998"
              y="632"
              textAnchor="middle"
              fill="#FF6FAD"
              fontFamily="'Silkscreen', monospace"
              fontSize="10"
            >
              TOGGLE
            </text>
          </g>
        </g>
      }
    />
  );
};
