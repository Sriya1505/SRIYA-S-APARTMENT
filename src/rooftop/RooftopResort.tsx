import React from 'react';
import { useApartment } from '../context/ApartmentContext';
import { ROOM_SEAT_ANCHORS } from '../engine/seatingSystem';
import { RoomShell } from '../components/engine/RoomShell';
import { RooftopModalTab, useRooftop } from './RooftopInteractionSystem';
import { SkylineBackdrop } from './SkylineBackdrop';

/**
 * Sriya's Five-Star Rooftop Infinity Pool, Outdoor Jacuzzi, Sunbeds & Private Beach Club Terrace.
 */
export const RooftopResort: React.FC = () => {
  const { state, sitOnSeat, moveCharacterTo, setActivePanel, setTooltip } = useApartment();
  const { rooftop, setActiveTab } = useRooftop();

  const openResortHub = (tab: RooftopModalTab, x?: number, y?: number, status?: string) => {
    if (x !== undefined && y !== undefined) {
      moveCharacterTo(x, y, 'relaxing', status ?? 'Relaxing at Sriya’s Sky Resort Pool Club 🌴');
    }
    setActiveTab(tab);
    setActivePanel('rooftop-resort');
  };

  return (
    <RoomShell
      floorPattern="deck"
      behindCharacter={
        <g className="pixel-crisp">
          {/* ================= 1. PANORAMIC CITY SKYLINE & FAIRY LIGHTS ================= */}
          <SkylineBackdrop
            timeOfDay={state.timeOfDay}
            weather={state.weather}
            fairyLightsOn={rooftop.fairyLightsOn}
          />

          {/* Tropical Palm Trees & Bougainvillea Planters Framing the Sky Club */}
          {[122, 1252].map((px, i) => (
            <g key={px} transform={`translate(${px}, 318)`} className="animate-leaf-sway">
              <rect x="26" y="218" width="44" height="58" rx="8" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="2" />
              <path d="M 48 218 Q 42 136 52 56" fill="none" stroke="#9E765A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 52 58 Q 2 30 -16 74" fill="none" stroke="#34D399" strokeWidth="12" strokeLinecap="round" />
              <path d="M 52 58 Q 98 22 118 68" fill="none" stroke="#22C55E" strokeWidth="12" strokeLinecap="round" />
              <path d="M 52 58 Q 16 14 4 38" fill="none" stroke="#5CC99F" strokeWidth="10" strokeLinecap="round" />
              <path d="M 52 58 Q 86 8 104 34" fill="none" stroke="#6BD490" strokeWidth="10" strokeLinecap="round" />
              {i === 1 && <circle cx="48" cy="212" r="10" fill="#FF6FAD" />}
            </g>
          ))}

          {/* ================= 2. PRIVATE DRAPED BEACH CLUB CABANA (LEFT, x: 184..404) ================= */}
          <g
            transform="translate(184, 384)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              const sunbed = ROOM_SEAT_ANCHORS.pool?.[0];
              if (sunbed) sitOnSeat(sunbed);
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Private Poolside Cabana & Sunbeds',
                hint: 'Click to lie back & sunbathe under pastel curtains ☀️',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Cabana White Timber Frame & Flowing Silk Drapes */}
            <rect x="0" y="0" width="218" height="12" rx="4" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="2" />
            <rect x="6" y="12" width="10" height="214" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1.5" />
            <rect x="202" y="12" width="10" height="214" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1.5" />
            <path d="M 16 12 Q 48 92 26 210 L 14 210 Z" fill={rooftop.cabanaTint} stroke="#FF9FCB" strokeWidth="1.4" opacity="0.92" />
            <path d="M 202 12 Q 170 92 192 210 L 204 210 Z" fill={rooftop.cabanaTint} stroke="#FF9FCB" strokeWidth="1.4" opacity="0.92" />
            {/* Plush Double Sunbed with Striped Towel & Sunglasses */}
            <rect x="30" y="168" width="158" height="46" rx="10" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="2" />
            <rect x="42" y="176" width="60" height="28" rx="6" fill="#FF9FCB" />
            <rect x="114" y="176" width="60" height="28" rx="6" fill="#A8D8FF" />
            {/* Glowing Hanging Lantern Inside Cabana */}
            <line x1="109" y1="12" x2="109" y2="54" stroke="#E8C58E" strokeWidth="2" />
            <rect x="99" y="54" width="20" height="24" rx="8" fill="#FFF4B8" stroke="#E8C58E" strokeWidth="1.8" />
          </g>

          {/* ================= 3. SPECTACULAR INFINITY SWIMMING POOL (MAIN FOCAL POINT, x: 432..992) ================= */}
          <g
            transform="translate(432, 474)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openResortHub('pool', 712, 694, 'At the marble steps of Sriya’s Infinity Pool 🏊‍♀️')}
            onMouseEnter={() =>
              setTooltip({
                title: `Five-Star Infinity Swimming Pool (${rooftop.poolActivity.toUpperCase()})`,
                hint: 'Click to walk down steps, swim, float on flamingo & adjust underwater LEDs 🏊‍♀️',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Pink & White Marble Pool Coping Deck */}
            <rect x="0" y="0" width="560" height="220" rx="22" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="4" />
            <rect x="14" y="14" width="532" height="192" rx="16" fill={rooftop.poolLedColor} opacity="0.95" />
            <rect x="24" y="24" width="512" height="172" rx="12" fill="#7DD3FC" opacity="0.72" />
            {/* Animated Shimmering Water Ripples & Underwater LED Halo */}
            <g className="animate-pulse">
              <ellipse cx="180" cy="84" rx="82" ry="12" fill="#FFFFFF" opacity="0.34" />
              <ellipse cx="386" cy="142" rx="94" ry="14" fill="#FFFFFF" opacity="0.3" />
            </g>
            {/* Marble Entry Steps & Gold Handrail (Bottom-Left Pool Entry) */}
            <rect x="22" y="138" width="76" height="58" rx="8" fill="#E0F2FE" stroke="#FFFFFF" strokeWidth="2" />
            <line x1="22" y1="158" x2="98" y2="158" stroke="#FFFFFF" strokeWidth="2" />
            <line x1="22" y1="176" x2="98" y2="176" stroke="#FFFFFF" strokeWidth="2" />
            <path d="M 38 196 L 38 148 Q 38 136 56 136 L 72 136" fill="none" stroke="#E8C58E" strokeWidth="4.5" />
            {/* Floating Pink Flamingo Floatie & Rose Petals */}
            <g transform="translate(362, 68)" className="animate-bounce">
              <ellipse cx="34" cy="30" rx="34" ry="20" fill="#FF6FAD" stroke="#FFFDF9" strokeWidth="2" />
              <ellipse cx="34" cy="28" rx="16" ry="9" fill="#7DD3FC" />
              <path d="M 52 22 Q 62 -4 48 -6" fill="none" stroke="#FF6FAD" strokeWidth="9" strokeLinecap="round" />
              <circle cx="48" cy="-8" r="6" fill="#FF6FAD" />
              <polygon points="42,-8 36,-5 42,-3" fill="#303B60" />
            </g>
            {/* Submerged Shallow Lounging Shelf */}
            <rect x="444" y="26" width="84" height="72" rx="10" fill="#BAE6FD" opacity="0.78" stroke="#FFFFFF" strokeWidth="1.5" />
            <rect x="458" y="38" width="24" height="48" rx="6" fill="#FFE6F2" />
            <rect x="492" y="38" width="24" height="48" rx="6" fill="#FFFDF9" />
          </g>

          {/* ================= 4. LUXURY ROUND MARBLE OUTDOOR JACUZZI (RIGHT, x: 1020..1228) ================= */}
          <g
            transform="translate(1024, 502)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openResortHub('jacuzzi', 1124, 684, 'Soaking in the warm outdoor marble jacuzzi 🫧')}
            onMouseEnter={() =>
              setTooltip({
                title: `Luxury Outdoor Jacuzzi (${rooftop.jacuzziOn ? `${rooftop.jacuzziTempC}°C Bubbling` : 'OFF'})`,
                hint: 'Click to enter jacuzzi, toggle jets & adjust water temp 🫧',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <ellipse cx="102" cy="86" rx="102" ry="62" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="4" />
            <ellipse cx="102" cy="84" rx="84" ry="48" fill={rooftop.jacuzziOn ? '#A8E2FF' : '#94A3B8'} />
            {rooftop.jacuzziOn && rooftop.jacuzziJetsOn && (
              <g className="animate-pulse">
                {[58, 86, 114, 142, 74, 128].map((bx, i) => (
                  <circle key={bx} cx={bx} cy={66 + (i % 3) * 16} r={i % 2 === 0 ? 10 : 7} fill="#FFFFFF" opacity="0.88" />
                ))}
              </g>
            )}
            {/* Warm Marble Steps & Glowing Spa Candles Around Jacuzzi */}
            <rect x="64" y="138" width="76" height="20" rx="6" fill="#FFE6F2" stroke="#E8C58E" strokeWidth="2" />
            <rect x="18" y="132" width="12" height="16" rx="3" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1.2" />
            <circle cx="24" cy="128" r="4" fill="#FDE047" className="animate-twinkle" />
          </g>

          {/* ================= 5. POOLSIDE SMOOTHIE BAR & OUTDOOR SHOWER (FOREGROUND RIGHT & LEFT) ================= */}
          <g
            transform="translate(1042, 730)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openResortHub('bar', 1002, 756, 'Sipping a chilled smoothie at the Poolside Bar 🍹')}
            onMouseEnter={() =>
              setTooltip({
                title: 'Poolside Smoothie, Matcha & Gelato Bar (FREE)',
                hint: 'Click to enjoy iced coffee, smoothies, mocktails & gelato 🍹',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="0" y="24" width="186" height="58" rx="10" fill="#FFE6F2" stroke="#303B60" strokeWidth="2.2" />
            <rect x="-4" y="14" width="194" height="14" rx="5" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="2" />
            {/* Blender, Fruit Bowl & Colorful Smoothies */}
            <rect x="20" y="-12" width="22" height="26" rx="5" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.4" />
            <circle cx="72" cy="8" r="10" fill="#FF9FCB" />
            <rect x="114" y="-6" width="14" height="20" rx="4" fill="#7CE0B8" stroke="#303B60" strokeWidth="1.2" />
            <rect x="138" y="-6" width="14" height="20" rx="4" fill="#FDBA74" stroke="#303B60" strokeWidth="1.2" />
          </g>
        </g>
      }
    />
  );
};
