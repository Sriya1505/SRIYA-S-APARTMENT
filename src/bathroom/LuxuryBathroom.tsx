import React from 'react';
import { useCharacterState } from '../character/CharacterStateManager';
import { useApartment } from '../context/ApartmentContext';
import { RoomShell } from '../components/engine/RoomShell';
import { BathroomModalTab, useBathroom } from './BathroomInteractionSystem';
import { BATH_EXPERIENCES, SPA_LIGHTING_PRESETS } from './BubbleBathSystem';

/**
 * Sriya's Five-Star Luxury Hotel Spa Bathroom.
 * Features: Cream/Blush Marble Feature Wall, Glass Rainfall Shower, Double Marble Vanity
 * with LED Hollywood Mirror, Freestanding Oval Marble Soaking Tub with live water/bubbles/petals/steam,
 * Heated Pastel Towel Ladder, Recognizable Skincare & Bodycare Shelves, and Frosted-Glass Toilet Niche.
 */
export const LuxuryBathroom: React.FC = () => {
  const { state, moveCharacterTo, walkToAndInteract, setActivePanel, setTooltip } = useApartment();
  const { playTransientAnim } = useCharacterState();
  const { bath, setActiveTab } = useBathroom();

  const lightMeta =
    SPA_LIGHTING_PRESETS.find((l) => l.id === bath.lightingPreset) ?? SPA_LIGHTING_PRESETS[2];
  const expMeta =
    BATH_EXPERIENCES.find((e) => e.id === bath.tubExperience) ?? BATH_EXPERIENCES[0];

  const tubExterior =
    bath.tubStyle === 'blush-marble'
      ? '#FFE6F2'
      : bath.tubStyle === 'champagne-gold'
      ? '#FFF4DE'
      : '#FFFDF9';

  const openSpaHub = (
    tab: BathroomModalTab,
    x?: number,
    y?: number,
    status?: string,
    anim?: 'WASHING' | 'APPLYING_SKINCARE' | 'RESTING' | 'INTERACTING'
  ) => {
    const trigger = () => {
      if (x !== undefined && y !== undefined) {
        moveCharacterTo(x, y, 'idle', status ?? 'Enjoying Sriya’s Five-Star Luxury Spa 🛁');
      }
      if (anim) playTransientAnim(anim, 1100);
      setActiveTab(tab);
      setActivePanel('bathroom-spa');
    };
    if (x !== undefined && y !== undefined) {
      walkToAndInteract(x, y, trigger, tab);
    } else {
      trigger();
    }
  };

  return (
    <RoomShell
      floorPattern="tile"
      ambientDim={lightMeta.dim}
      behindCharacter={
        <g className="pixel-crisp">
          {/* ================= 1. FIVE-STAR MARBLE WALL TILES & GOLD FEATURE PANEL ================= */}
          <rect x="96" y="72" width="1248" height="548" fill={state.timeOfDay === 'night' ? '#242A4C' : '#FFF9F6'} opacity="0.88" />
          {/* Delicate Gold Marble Tile Grid Lines */}
          {[220, 420, 620, 820, 1020, 1220].map((gx) => (
            <line key={gx} x1={gx} y1="74" x2={gx} y2="620" stroke="#E8C58E" strokeWidth="1.2" opacity="0.32" />
          ))}
          {/* Pink Marble Feature Accent Wall Behind Freestanding Bathtub */}
          <rect x="876" y="92" width="326" height="520" rx="16" fill="#FFEBF4" stroke="#E8C58E" strokeWidth="2.5" opacity="0.85" />
          <path d="M 902 140 Q 990 198 1068 156 M 924 270 Q 1030 220 1164 282" fill="none" stroke="#F5C6DD" strokeWidth="2" opacity="0.7" />
          {/* Warm Recessed Ceiling Downlights */}
          {[290, 660, 1038].map((lx) => (
            <g key={lx}>
              <ellipse cx={lx} cy="78" rx="22" ry="6" fill="#E8C58E" />
              <ellipse cx={lx} cy="80" rx="14" ry="4" fill="#FFF7CC" />
              <polygon points={`${lx - 14},82 ${lx + 14},82 ${lx + 64},230 ${lx - 64},230`} fill="#FFF6CC" opacity="0.12" />
            </g>
          ))}

          {/* ================= 2. LUXURY GLASS RAINFALL SHOWER ENCLOSURE (x: 176..404) ================= */}
          <g
            transform="translate(176, 178)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openSpaHub('shower', 290, 654, 'Using the luxury rainfall shower 🚿', 'WASHING')}
            onMouseEnter={() =>
              setTooltip({
                title: `Luxury Glass Rainfall Shower (${bath.showerOn ? `${bath.showerTempC}°C ON` : 'Ready'})`,
                hint: 'Click to adjust temp, wash hair (syncs with Dyson!) & rinse 🚿',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Tiled Shower Interior */}
            <rect x="0" y="0" width="224" height="436" rx="10" fill="#EBF6FF" opacity="0.86" stroke="#E8C58E" strokeWidth="3.5" />
            {/* Gold Overhead Rainfall Showerhead */}
            <rect x="108" y="0" width="8" height="32" fill="#E8C58E" />
            <rect x="74" y="28" width="76" height="12" rx="6" fill="#E8C58E" stroke="#303B60" strokeWidth="1.5" />
            {/* Built-in Shower Niche with Shampoo, Conditioner, Dove Body Wash & Loofah */}
            <rect x="148" y="182" width="60" height="72" rx="6" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="2" />
            <rect x="156" y="218" width="12" height="30" rx="3" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.2" />
            <rect x="172" y="218" width="12" height="30" rx="3" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
            <rect x="188" y="222" width="12" height="26" rx="3" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />
            {/* Animated Rainfall Water Streams & Steam */}
            {bath.showerOn && (
              <g className="animate-pulse">
                {[84, 100, 116, 132, 144].map((rx) => (
                  <line key={rx} x1={rx} y1="44" x2={rx - 4} y2="410" stroke="#75BDF5" strokeWidth="2.5" strokeDasharray="8 6" />
                ))}
                <ellipse cx="112" cy="416" rx="76" ry="12" fill="#BAE6FD" opacity="0.65" />
              </g>
            )}
            {/* Gold Glass Door Handle */}
            <rect x="14" y="214" width="6" height="46" rx="3" fill="#E8C58E" />
          </g>

          {/* ================= 3. DOUBLE MARBLE VANITY & LED HOLLYWOOD MIRROR (x: 438..846) ================= */}
          <g
            transform="translate(438, 128)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openSpaHub('vanity', 642, 654, 'At the Double Marble Vanity & LED Mirror 🪞', 'APPLYING_SKINCARE')}
            onMouseEnter={() =>
              setTooltip({
                title: 'Double Marble Vanity & LED Hollywood Mirror',
                hint: 'Click to wash face, brush teeth, brush hair & check mirror 🪞',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Wide LED-Lit Hollywood Mirror */}
            <rect x="24" y="0" width="356" height="196" rx="14" fill="#EBF6FF" stroke="#E8C58E" strokeWidth="4.5" />
            <rect x="34" y="10" width="336" height="176" rx="8" fill="#F4FAFF" />
            <polygon points="56,178 134,18 168,18 90,178" fill="#FFFFFF" opacity="0.55" />
            {/* Glowing LED Vanity Bulbs Around Mirror */}
            {[44, 102, 160, 218, 276, 334].map((bx) => (
              <circle key={bx} cx={bx} cy="8" r="5" fill="#FFF7CC" stroke="#E8C58E" strokeWidth="1" />
            ))}
            {/* Double Marble Countertop & Under-Sink Pastel Cabinetry */}
            <rect x="0" y="276" width="404" height="22" rx="6" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="2.5" />
            <rect x="8" y="298" width="388" height="188" rx="10" fill="#FFE6F2" stroke="#303B60" strokeWidth="2.6" />
            {[24, 146, 268].map((dx) => (
              <g key={dx}>
                <rect x={dx} y="314" width="108" height="72" rx="6" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="1.6" />
                <rect x={dx + 38} y="346" width="32" height="5" rx="2.5" fill="#E8C58E" />
                <rect x={dx} y="396" width="108" height="72" rx="6" fill="#FFF0F7" stroke="#FF9FCB" strokeWidth="1.6" />
                <rect x={dx + 38} y="428" width="32" height="5" rx="2.5" fill="#E8C58E" />
              </g>
            ))}
            {/* Dual Ceramic Vessel Basins & Gold Faucets */}
            {[96, 304].map((sx) => (
              <g key={sx}>
                <ellipse cx={sx} cy="276" rx="44" ry="12" fill="#FFFFFF" stroke="#E8C58E" strokeWidth="2" />
                <path d={`M ${sx} 270 L ${sx} 246 Q ${sx} 236 ${sx - 10} 236`} fill="none" stroke="#E8C58E" strokeWidth="4" />
              </g>
            ))}
            {/* Soap Dispensers, Toothbrush Cups & White Orchid Vase in Center */}
            <rect x="184" y="246" width="16" height="30" rx="5" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />
            <rect x="208" y="250" width="14" height="26" rx="4" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
            <circle cx="202" cy="230" r="8" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="1.4" />
          </g>

          {/* ================= 4. RECOGNIZABLE SKINCARE & BODYCARE SHELF (x: 428..564, Floating Above Left) ================= */}
          <g
            transform="translate(444, 344)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openSpaHub('skincare', 560, 654, 'Using Cetaphil, CeraVe & Plum skincare 🧴', 'APPLYING_SKINCARE')}
            onMouseEnter={() =>
              setTooltip({
                title: 'Real Skincare & Bodycare Shelf (Cetaphil · CeraVe · Neutrogena · Minimalist · Plum · Dove)',
                hint: 'Click to apply skincare, serums & bodycare 🧴',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="0" y="42" width="168" height="10" rx="4" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1.8" />
            {[
              { x: 10, c: '#3B82F6', h: 30 },
              { x: 34, c: '#0EA5E9', h: 32 },
              { x: 58, c: '#38BDF8', h: 24 },
              { x: 82, c: '#CBD5E1', h: 28 },
              { x: 106, c: '#FDBA74', h: 28 },
              { x: 130, c: '#FF6FAD', h: 34 },
            ].map((b, i) => (
              <rect key={i} x={b.x} y={42 - b.h} width="18" height={b.h} rx="4" fill={b.c} stroke="#303B60" strokeWidth="1.3" />
            ))}
          </g>

          {/* ================= 5. FREESTANDING MARBLE SOAKING BATHTUB (MAIN FOCAL POINT, x: 882..1186) ================= */}
          <g
            transform="translate(886, 434)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openSpaHub('bathtub', 1038, 660, 'Relaxing in Sriya’s Marble Soaking Tub 🛁', 'RESTING')}
            onMouseEnter={() =>
              setTooltip({
                title: `Freestanding Marble Soaking Tub (${bath.tubFillLevel}% · ${expMeta.label})`,
                hint: 'Click to fill tub, add bath salts/bombs & soak 🛁',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Gold Floor-Mounted Bathtub Faucet */}
            <rect x="282" y="16" width="10" height="148" rx="4" fill="#E8C58E" stroke="#303B60" strokeWidth="1.5" />
            <path d="M 286 24 Q 266 12 252 34" fill="none" stroke="#E8C58E" strokeWidth="6" />
            {/* Animated Flowing Water When Tap Is Running */}
            {bath.tubTapOn && (
              <line x1="252" y1="36" x2="252" y2="96" stroke="#75BDF5" strokeWidth="6" className="animate-pulse" />
            )}

            {/* Elegant Curved Oval Marble Tub Exterior */}
            <path
              d="M 14 78 Q 14 176 76 176 L 222 176 Q 284 176 284 78 Z"
              fill={tubExterior}
              stroke="#E8C58E"
              strokeWidth="4"
            />
            <ellipse cx="149" cy="78" rx="136" ry="26" fill="#FFFFFF" stroke="#E8C58E" strokeWidth="3.5" />

            {/* Live Bath Water, Bubbles, Rose Petals & Steam */}
            {bath.tubFillLevel > 0 && (
              <g>
                <ellipse
                  cx="149"
                  cy={86 - bath.tubFillLevel * 0.08}
                  rx="120"
                  ry="18"
                  fill={expMeta.waterColor}
                />
                {(bath.tubBombAdded || bath.tubSaltsAdded || bath.tubExperience === 'bubble-bath') && (
                  <g className="animate-pulse">
                    {[62, 92, 128, 168, 206, 234].map((bx, i) => (
                      <circle key={bx} cx={bx} cy={74 + (i % 2) * 8} r={i % 2 === 0 ? 11 : 8} fill={expMeta.foamColor} opacity="0.92" />
                    ))}
                  </g>
                )}
                {bath.tubExperience === 'rose-petal' && (
                  <>
                    <circle cx="84" cy="80" r="4" fill="#FF6FAD" />
                    <circle cx="152" cy="76" r="4" fill="#FF9FCB" />
                    <circle cx="212" cy="82" r="4" fill="#F43F5E" />
                  </>
                )}
              </g>
            )}

            {/* Luxury Wooden Bath Caddy Tray Across Tub (Candles + Book + Tea Cup) */}
            <rect x="108" y="64" width="84" height="18" rx="5" fill="#E8C39E" stroke="#8C6245" strokeWidth="1.8" />
            <rect x="120" y="50" width="12" height="14" rx="3" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1.2" />
            {lightMeta.candlesLit && <circle cx="126" cy="46" r="4" fill="#FDE047" className="animate-twinkle" />}
            <rect x="148" y="54" width="28" height="10" rx="2" fill="#FF9FCB" />

            {/* Fluffy Pastel Bath Mat in Front of Tub */}
            <rect x="44" y="182" width="210" height="32" rx="12" fill="#FFE6F2" stroke="#FF9FCB" strokeWidth="2" />
          </g>

          {/* ================= 6. HEATED TOWEL WARMER & LINEN STORAGE (x: 786..864) ================= */}
          <g
            transform="translate(792, 344)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openSpaHub('linens', 828, 654, 'Grabbing a heated pastel spa towel 🧖‍♀️', 'INTERACTING')}
            onMouseEnter={() =>
              setTooltip({
                title: `Heated Towel Warmer & Linens (${bath.cleanTowelsCount} fresh · ${bath.usedTowelsCount} used)`,
                hint: 'Click to grab a warm towel, wear bathrobe or send used towels to Laundry 🧖‍♀️',
                accent: 'lavender',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="0" y="0" width="66" height="186" rx="8" fill="none" stroke="#E8C58E" strokeWidth="4" />
            {[36, 82, 128].map((ry, i) => (
              <g key={ry}>
                <line x1="2" y1={ry} x2="64" y2={ry} stroke="#E8C58E" strokeWidth="3.5" />
                <rect
                  x="10"
                  y={ry + 2}
                  width="46"
                  height="26"
                  rx="5"
                  fill={i === 0 ? '#FFFDF9' : i === 1 ? '#FF9FCB' : '#A8D8FF'}
                  stroke="#303B60"
                  strokeWidth="1.3"
                />
              </g>
            ))}
          </g>

          {/* ================= 7. TASTEFUL ENCLOSED FROSTED-GLASS TOILET NICHE (FAR RIGHT, x: 1206..1294) ================= */}
          <g transform="translate(1206, 424)">
            <rect x="0" y="-44" width="84" height="232" rx="8" fill="#EBF6FF" opacity="0.52" stroke="#E8C58E" strokeWidth="2.5" />
            {/* Modern Ceramic Toilet & Roll */}
            <rect x="22" y="88" width="40" height="44" rx="6" fill="#FFFDF9" stroke="#303B60" strokeWidth="1.8" />
            <ellipse cx="42" cy="144" rx="22" ry="18" fill="#FFFFFF" stroke="#303B60" strokeWidth="1.8" />
            <rect x="8" y="106" width="10" height="12" rx="3" fill="#FFFFFF" stroke="#303B60" strokeWidth="1.2" />
            {/* Small Spa Orchid Plant on Top Shelf */}
            <rect x="20" y="12" width="44" height="8" rx="3" fill="#E8C58E" />
            <rect x="34" y="-6" width="16" height="18" rx="4" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
            <circle cx="42" cy="-12" r="7" fill="#7CE0B8" />
          </g>

          {/* Spa Lighting Atmosphere Overlay */}
          {lightMeta.tint !== 'transparent' && (
            <rect x="0" y="0" width="1440" height="900" fill={lightMeta.tint} style={{ pointerEvents: 'none' }} />
          )}
        </g>
      }
    />
  );
};
