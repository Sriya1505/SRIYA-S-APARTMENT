import React from 'react';
import { PlayerCharacter } from '../character/PlayerCharacter';
import { useCharacterState } from '../character/CharacterStateManager';
import { getRoomPalette } from '../components/engine/EnvironmentDefs';
import { RoomShell } from '../components/engine/RoomShell';
import { useApartment } from '../context/ApartmentContext';
import { BeautyStationTab, useBeautyStudio } from './BeautyStudioContext';
import { countActiveMakeupSteps } from './MakeupApplicationSystem';
import { getBeautyProduct } from './MakeupInventory';

/**
 * Sriya's 5-Zone Luxury Interactive Beauty Studio Room:
 * 1. Left Wall: Skincare & Haircare Glass Display Shelves (Cetaphil, CeraVe, Neutrogena, Minimalist, Plum, The Ordinary)
 * 2. Center Focal Point: Luxury Hollywood LED Vanity, Live Mirror Reflection, Openable Drawers, Branded Makeup Organizers & Chair
 * 3. Right-Center: Dyson Hair Styling Station (Airwrap + Attachments, Supersonic, Airstrait, Storage Case)
 * 4. Far Right: Luxury Perfume Display (Miss Dior, Chanel Chance, YSL Libre, Good Girl) + Jewelry & Full-Length Mirror
 * 5. Foreground Left (Walkable 360°): Nail & Self-Care Spa Corner (Gel Polishes, UV Manicure Lamp, Foot Spa)
 */
export const BeautyStudio: React.FC = () => {
  const {
    state,
    moveCharacterTo,
    setActivePanel,
    setTooltip,
    pushToast,
    showHotspots,
  } = useApartment();
  const { playTransientAnim } = useCharacterState();
  const { beauty, currentMakeup, setActiveTab } = useBeautyStudio();

  const pal = getRoomPalette(state.timeOfDay);
  const makeupLayers = countActiveMakeupSteps(currentMakeup);
  const activePerfume = getBeautyProduct(beauty.activePerfumeId);

  const openStation = (
    tab: BeautyStationTab,
    walkX: number,
    walkY: number,
    pose: 'idle' | 'sitting',
    status: string
  ) => {
    moveCharacterTo(walkX, walkY, pose, status);
    playTransientAnim(tab === 'dyson' ? 'DYSON_STYLING' : 'INTERACTING', 900);
    setActiveTab(tab);
    setActivePanel('beauty-studio');
  };

  return (
    <RoomShell
      floorPattern="wood"
      behindCharacter={
        <g className="pixel-crisp">
          {/* Soft Blush & Lavender Feature Arch Backdrop Behind Vanity */}
          <path
            d="M 420 624 L 420 180 Q 660 44 900 180 L 900 624 Z"
            fill={pal.isNight ? '#2B2852' : '#FFEAF4'}
            opacity={pal.isNight ? 0.52 : 0.85}
          />

          {/* Luxury Crystal Pastel Chandelier Hanging Overhead */}
          <g>
            <line x1="660" y1="0" x2="660" y2="54" stroke="#E8C58E" strokeWidth="3.5" />
            <ellipse cx="660" cy="60" rx="58" ry="12" fill="#FFF8F5" stroke="#E8C58E" strokeWidth="2.5" />
            {[616, 638, 660, 682, 704].map((cx, i) => (
              <g key={cx}>
                <line x1={cx} y1="68" x2={cx} y2={i % 2 === 0 ? 86 : 92} stroke="#FF9FCB" strokeWidth="1.5" />
                <circle cx={cx} cy={i % 2 === 0 ? 88 : 94} r="4.5" fill={i % 2 === 0 ? '#FFF3B0' : '#D9EEFF'} className="animate-twinkle" />
              </g>
            ))}
          </g>

          {/* Aesthetic Beauty Wall Posters */}
          <g>
            <rect x="386" y="132" width="66" height="82" rx="6" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="2" />
            <rect x="392" y="138" width="54" height="70" rx="3" fill="#FFE6F2" />
            <text x="419" y="168" textAnchor="middle" fill="#FF6FAD" fontFamily="'Silkscreen', monospace" fontSize="6.5">
              GLOW
            </text>
            <text x="419" y="182" textAnchor="middle" fill="#303B60" fontFamily="'Silkscreen', monospace" fontSize="6">
              STUDIO ♡
            </text>
          </g>

          {/* ==================== ZONE 1: SKINCARE & HAIRCARE GLASS SHELVES (FAR LEFT) ==================== */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() =>
              openStation('skincare', 252, 668, 'idle', 'Doing 6-step skincare routine 🫧')
            }
            onMouseEnter={() =>
              setTooltip({
                title: `Skincare & Haircare Shelf (${beauty.completedSkincareSteps.length}/6 routine steps)`,
                hint: 'Cetaphil, CeraVe, Neutrogena Hydro Boost, Minimalist, Plum, The Ordinary & Haircare 🫧',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Glass-Framed Pastel Display Cabinet */}
            <rect x="148" y="170" width="212" height="450" rx="10" fill="#FFF8F5" stroke="#A8D8FF" strokeWidth="3.5" />
            <rect x="160" y="186" width="188" height="418" rx="6" fill={pal.isNight ? '#242C52' : '#F3FAFF'} />
            <text x="254" y="204" textAnchor="middle" fill="#3B82F6" fontFamily="'Silkscreen', monospace" fontSize="7.5" fontWeight="bold">
              SKINCARE &amp; HAIR
            </text>

            {/* Shelf 1: Cetaphil Pump, Rose Toner, Minimalist, Plum Vit-C, The Ordinary */}
            <rect x="162" y="286" width="184" height="8" rx="3" fill="#A8D8FF" />
            {/* Cetaphil White/Blue Pump */}
            <rect x="174" y="242" width="26" height="44" rx="5" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.6" />
            <rect x="183" y="232" width="12" height="10" fill="#3B82F6" />
            <rect x="177" y="254" width="20" height="8" fill="#DBEAFE" />
            {/* Rose Toner */}
            <rect x="210" y="248" width="22" height="38" rx="5" fill="#FFE0EE" stroke="#FF6FAD" strokeWidth="1.5" />
            {/* Minimalist Clinical Dropper */}
            <rect x="242" y="252" width="20" height="34" rx="3" fill="#F8FAFC" stroke="#1E293B" strokeWidth="1.5" />
            <rect x="247" y="242" width="10" height="10" fill="#1E293B" />
            {/* Plum Orange Vit-C Dropper */}
            <rect x="272" y="250" width="20" height="36" rx="3" fill="#FDBA74" stroke="#EA580C" strokeWidth="1.5" />
            <rect x="277" y="241" width="10" height="9" fill="#FFF8F5" />
            {/* The Ordinary Frosted Dropper */}
            <rect x="302" y="252" width="20" height="34" rx="3" fill="#E2E8F0" stroke="#334155" strokeWidth="1.5" />
            <rect x="307" y="242" width="10" height="10" fill="#FFFFFF" />

            {/* Shelf 2: CeraVe Tub, Neutrogena Hydro Boost Jar, Sunscreen, Sheet Mask, Lip Balm */}
            <rect x="162" y="388" width="184" height="8" rx="3" fill="#FF9FCB" />
            {/* CeraVe White & Cobalt Tub */}
            <rect x="174" y="352" width="44" height="36" rx="5" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.6" />
            <rect x="172" y="346" width="48" height="8" rx="3" fill="#1D4ED8" />
            {/* Neutrogena Hydro Boost Aqua Jar */}
            <rect x="228" y="356" width="36" height="32" rx="6" fill="#7DD3FC" stroke="#0284C7" strokeWidth="1.6" />
            <rect x="228" y="350" width="36" height="7" rx="3" fill="#E0F2FE" />
            {/* Yellow SPF 50 Sunscreen */}
            <rect x="274" y="348" width="22" height="40" rx="4" fill="#FEF08A" stroke="#F59E0B" strokeWidth="1.5" />
            {/* Sakura Sheet Mask */}
            <rect x="304" y="346" width="30" height="42" rx="4" fill="#FFE4F0" stroke="#FF6FAD" strokeWidth="1.5" />

            {/* Shelf 3: Haircare Collection (Shampoo, Conditioner, Honey Hair Mask, Dry Shampoo) */}
            <rect x="162" y="492" width="184" height="8" rx="3" fill="#CDBBFF" />
            <rect x="176" y="446" width="26" height="46" rx="6" fill="#FFC1DA" stroke="#FF6FAD" strokeWidth="1.5" />
            <rect x="210" y="446" width="26" height="46" rx="6" fill="#D9EEFF" stroke="#75BDF5" strokeWidth="1.5" />
            <rect x="246" y="460" width="38" height="32" rx="6" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
            <rect x="294" y="448" width="24" height="44" rx="5" fill="#E8D8FF" stroke="#9C83F0" strokeWidth="1.5" />

            {/* Lower Closed Skincare Drawer */}
            <rect x="168" y="514" width="172" height="80" rx="6" fill="#FFE6F2" stroke="#FF9FCB" strokeWidth="1.6" />
            <rect x="234" y="548" width="40" height="8" rx="4" fill="#FF6FAD" />
          </g>

          {/* ==================== ZONE 2: LUXURY HOLLYWOOD MAKEUP VANITY (CENTER FOCAL POINT) ==================== */}
          {/* Scalloped Pastel Vanity Area Rug */}
          <ellipse cx="660" cy="726" rx="224" ry="66" fill="#FFD1E3" opacity="0.82" />
          <ellipse cx="660" cy="726" rx="194" ry="50" fill="#FFF8F5" opacity="0.85" />

          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() =>
              openStation(
                'vanity',
                660,
                676,
                'sitting',
                'Sitting at Luxury Hollywood Vanity applying makeup 💄'
              )
            }
            onMouseEnter={() =>
              setTooltip({
                title: `Luxury Hollywood Makeup Vanity (${makeupLayers} layers active)`,
                hint: 'MAC, Charlotte Tilbury, Fenty, Rare Beauty, Dior, Huda, Urban Decay, Maybelline & NARS 💄',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Large LED Hollywood Bulb Mirror */}
            <rect x="484" y="138" width="352" height="266" rx="20" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="5" />
            <rect x="506" y="160" width="308" height="222" rx="12" fill="#EBF6FF" />
            {/* Live Sriya Vanity Mirror Reflection! */}
            <g opacity="0.72">
              <PlayerCharacter
                x={660}
                y={368}
                facing="front"
                pose="idle"
                scale={2.9}
                showShadow={false}
              />
            </g>
            <polygon points="516,166 576,166 516,320" fill="#FFFFFF" opacity="0.45" />
            {/* Glowing LED Hollywood Mirror Bulbs */}
            {[502, 554, 606, 658, 710, 762, 814].map((bx) => (
              <circle key={`hb-t-${bx}`} cx={bx} cy="150" r="6.5" fill="#FFF3B0" className="animate-twinkle" />
            ))}
            {[198, 254, 310, 366].map((by) => (
              <g key={`hb-s-${by}`}>
                <circle cx="496" cy={by} r="6.5" fill="#FFF3B0" />
                <circle cx="824" cy={by} r="6.5" fill="#FFF3B0" />
              </g>
            ))}

            {/* Spacious Pink & White Vanity Table & Multi-Drawer Cabinetry */}
            <rect x="444" y="416" width="432" height="22" rx="6" fill="#FFF8F5" stroke="#303B60" strokeWidth="2" />
            <rect x="452" y="438" width="416" height="184" rx="4" fill="#FFE6F2" stroke="#303B60" strokeWidth="2" />

            {/* Left Drawer Stack (shifts slightly forward when drawerOpen!) */}
            <rect x="466" y="452" width="122" height="46" rx="5" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="1.6" />
            <rect x="510" y="472" width="34" height="6" rx="3" fill="#E8C58E" />
            <rect
              x={beauty.drawerOpen ? 462 : 466}
              y="506"
              width="122"
              height="46"
              rx="5"
              fill={beauty.drawerOpen ? '#FFEBF4' : '#D9EEFF'}
              stroke="#75BDF5"
              strokeWidth="1.6"
            />
            <rect x="510" y="526" width="34" height="6" rx="3" fill="#E8C58E" />
            <rect x="466" y="560" width="122" height="48" rx="5" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="1.6" />
            <rect x="510" y="582" width="34" height="6" rx="3" fill="#E8C58E" />

            {/* Center Kneehole Arch + Right Drawer Stack */}
            <rect x="602" y="452" width="116" height="28" rx="5" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="1.6" />
            <rect x="644" y="463" width="32" height="6" rx="3" fill="#FF6FAD" />
            <rect x="602" y="488" width="116" height="134" rx="8" fill={pal.isNight ? '#242A4C' : '#F3DFEC'} />

            <rect x="732" y="452" width="122" height="46" rx="5" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="1.6" />
            <rect x="776" y="472" width="34" height="6" rx="3" fill="#E8C58E" />
            <rect x="732" y="506" width="122" height="46" rx="5" fill="#D9EEFF" stroke="#75BDF5" strokeWidth="1.6" />
            <rect x="776" y="526" width="34" height="6" rx="3" fill="#E8C58E" />
            <rect x="732" y="560" width="122" height="48" rx="5" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="1.6" />
            <rect x="776" y="582" width="34" height="6" rx="3" fill="#E8C58E" />

            {/* Acrylic Makeup Organizers & Recognizable Branded Products on Vanity Top */}
            {/* Pastel Flower Vase (Left) */}
            <rect x="456" y="388" width="22" height="28" rx="6" fill="#D9EEFF" stroke="#303B60" strokeWidth="1.3" />
            <circle cx="462" cy="382" r="6" fill="#FF9FCB" />
            <circle cx="472" cy="380" r="6" fill="#FF6FAD" />
            <circle cx="467" cy="375" r="5" fill="#FFF8F5" />

            {/* Acrylic Lipstick Tower (MAC Black Bullet, Charlotte Tilbury Rose-Gold, Fenty Gloss Bomb, Lifter Gloss) */}
            <rect x="488" y="394" width="76" height="22" rx="3" fill="#FFFFFF" fillOpacity="0.65" stroke="#A8D8FF" strokeWidth="1.4" />
            <rect x="494" y="380" width="9" height="16" fill="#1E1D26" />
            <rect x="495" y="374" width="7" height="6" fill="#C62845" />
            <rect x="508" y="378" width="10" height="18" fill="#E2B39B" />
            <rect x="524" y="376" width="12" height="20" fill="#F7C2D4" />
            <rect x="542" y="376" width="12" height="20" fill="#D98E80" />

            {/* Rare Beauty Gold-Ball Blush + Dior Pink Compact + Huda 9-Pan Palette + Pink Beauty Blender */}
            <rect x="576" y="394" width="14" height="22" rx="4" fill="#F083A4" stroke="#303B60" strokeWidth="1.2" />
            <circle cx="583" cy="389" r="5" fill="#E8BC70" />
            <rect x="598" y="398" width="26" height="18" rx="3" fill="#252B48" />
            <rect x="602" y="402" width="18" height="10" fill="#FF9CC2" />
            <rect x="632" y="394" width="38" height="22" rx="3" fill="#D689A0" stroke="#303B60" strokeWidth="1.2" />
            <ellipse cx="684" cy="408" rx="8" ry="10" fill="#FF5D9E" stroke="#303B60" strokeWidth="1.1" />

            {/* Brush Jar + Fit Me / Fenty Foundation + Sky High Mascara */}
            <rect x="752" y="390" width="24" height="26" rx="4" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.3" />
            <line x1="758" y1="372" x2="758" y2="390" stroke="#FF6FAD" strokeWidth="3" />
            <line x1="764" y1="368" x2="764" y2="390" stroke="#FF9FCB" strokeWidth="3" />
            <line x1="770" y1="374" x2="770" y2="390" stroke="#75BDF5" strokeWidth="3" />
            <rect x="786" y="384" width="18" height="32" rx="3" fill="#F2CBB1" stroke="#303B60" strokeWidth="1.2" />
            <rect x="789" y="376" width="12" height="8" fill="#1E1D26" />
            <rect x="810" y="382" width="18" height="34" rx="3" fill="#F0C5AA" stroke="#303B60" strokeWidth="1.2" />
            <rect x="813" y="374" width="12" height="8" fill="#FFFFFF" />
            <rect x="836" y="384" width="10" height="32" rx="4" fill="#EFA3BD" stroke="#303B60" strokeWidth="1.2" />

            {showHotspots && (
              <circle cx="660" cy="272" r="28" fill="none" stroke="#FF6FAD" strokeWidth="3" strokeDasharray="6 4" className="animate-hotspot-ring" />
            )}
          </g>

          {/* Plush Upholstered Pink Vanity Chair (Sriya sits right here!) */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() =>
              openStation('vanity', 660, 676, 'sitting', 'Seated at Luxury Hollywood Vanity 💄')
            }
            onMouseEnter={() =>
              setTooltip({
                title: 'Plush Pink Velvet Vanity Chair',
                hint: 'Click to sit at the vanity & apply makeup 💄',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="616" y="556" width="88" height="44" rx="20" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.8" />
            <rect x="626" y="592" width="68" height="22" rx="8" fill="#FFE6F2" stroke="#303B60" strokeWidth="1.6" />
            <line x1="636" y1="614" x2="632" y2="638" stroke="#E8C58E" strokeWidth="4" />
            <line x1="684" y1="614" x2="688" y2="638" stroke="#E8C58E" strokeWidth="4" />
          </g>

          {/* ==================== ZONE 3: DYSON HAIR STYLING STATION (RIGHT-CENTER) ==================== */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() =>
              openStation('dyson', 1002, 668, 'idle', 'Styling hair at the Dyson Airwrap Station 💨')
            }
            onMouseEnter={() =>
              setTooltip({
                title: `Dyson Airwrap & Hair Styling Station (${beauty.dyson.powerOn ? 'ON' : 'Ready'})`,
                hint: 'Dyson Airwrap + 5 attachments, Supersonic, Airstrait & live hairstyle styling 💨',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Dyson Feature Wall Sign & Hair Tool Organizer Shelf */}
            <rect x="920" y="180" width="166" height="32" rx="12" fill="#1E2540" stroke="#EC4899" strokeWidth="2" />
            <text x="1003" y="200" textAnchor="middle" fill="#F472B6" fontFamily="'Silkscreen', monospace" fontSize="8.5" fontWeight="bold">
              DYSON STUDIO
            </text>

            {/* Wall Magnetic Stand with Dyson Supersonic & Attachments */}
            <rect x="924" y="232" width="158" height="122" rx="10" fill="#FFF8F5" stroke="#CDBBFF" strokeWidth="2.5" />
            {/* Iconic Dyson Supersonic Hollow-Head Dryer */}
            <rect x="944" y="256" width="38" height="24" rx="10" fill="#EC4899" stroke="#303B60" strokeWidth="1.5" />
            <circle cx="963" cy="268" r="6" fill="#FFF8F5" />
            <rect x="958" y="280" width="10" height="34" rx="4" fill="#94A3B8" stroke="#303B60" strokeWidth="1.4" />
            {/* 4 Dyson Airwrap Interchangeable Attachments Rack */}
            {[1002, 1022, 1042, 1062].map((ax, i) => (
              <rect
                key={ax}
                x={ax}
                y="256"
                width="12"
                height="48"
                rx="4"
                fill={['#EC4899', '#F472B6', '#A855F7', '#38BDF8'][i]}
                stroke="#303B60"
                strokeWidth="1.2"
              />
            ))}
            <rect x="936" y="324" width="134" height="10" rx="4" fill="#E8C58E" />

            {/* Dyson Styling Console Table */}
            <rect x="914" y="424" width="178" height="198" rx="8" fill="#FFF8F5" stroke="#303B60" strokeWidth="2" />
            <rect x="926" y="446" width="154" height="68" rx="6" fill="#FFEBF4" stroke="#FF9FCB" strokeWidth="1.5" />
            <rect x="926" y="528" width="154" height="76" rx="6" fill="#EBF6FF" stroke="#A8D8FF" strokeWidth="1.5" />

            {/* Velvet Dyson Storage Case + Active Airwrap Handle + Airstrait on Counter */}
            <rect x="926" y="384" width="92" height="40" rx="7" fill="#B68B6B" stroke="#303B60" strokeWidth="1.8" />
            <rect x="934" y="392" width="76" height="24" rx="4" fill="#3B2B3A" />
            <rect x="942" y="399" width="46" height="8" rx="3" fill="#94A3B8" />
            <rect x="982" y="399" width="20" height="8" rx="3" fill="#EC4899" />
            {/* Standing Dyson Airstrait + Heat Protectant Bottle */}
            <rect x="1032" y="378" width="14" height="46" rx="4" fill="#94A3B8" stroke="#303B60" strokeWidth="1.4" />
            <rect x="1034" y="382" width="10" height="22" fill="#EC4899" />
            <rect x="1056" y="388" width="20" height="36" rx="5" fill="#FFE0EE" stroke="#EC4899" strokeWidth="1.3" />
          </g>

          {/* ==================== ZONE 4: PERFUME & JEWELRY LUXURY DISPLAY (FAR RIGHT) ==================== */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() =>
              openStation(
                'perfume-jewelry',
                1218,
                668,
                'idle',
                'Spritzing perfume & choosing jewelry ✨'
              )
            }
            onMouseEnter={() =>
              setTooltip({
                title: `Perfume & Jewelry Display (Scent: ${activePerfume?.name ?? 'Miss Dior'})`,
                hint: 'Miss Dior, Chanel Chance, YSL Libre, Good Girl, VS/BBW Mists & Wardrobe-synced Jewelry 💎',
                accent: 'lavender',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Tall Gold-Trimmed Luxury Showcase Cabinet */}
            <rect x="1126" y="170" width="186" height="450" rx="12" fill="#FFF8F5" stroke="#E8C58E" strokeWidth="3.5" />
            <rect x="1138" y="186" width="162" height="418" rx="8" fill={pal.isNight ? '#28254A' : '#FFF4FA'} />
            <text x="1219" y="204" textAnchor="middle" fill="#FF6FAD" fontFamily="'Silkscreen', monospace" fontSize="7.2" fontWeight="bold">
              PERFUMES &amp; GEMS
            </text>

            {/* Shelf 1: Miss Dior Bow, Chanel Chance Round, YSL Libre Gold, Good Girl Stiletto Heel */}
            <rect x="1142" y="294" width="154" height="8" rx="3" fill="#E8C58E" />
            {/* Miss Dior Bow Flacon */}
            <rect x="1150" y="256" width="26" height="38" rx="4" fill="#FFC4DC" stroke="#303B60" strokeWidth="1.4" />
            <polygon points="1154,254 1163,258 1154,262" fill="#E2E8F0" />
            <polygon points="1172,254 1163,258 1172,262" fill="#E2E8F0" />
            {/* Chanel Chance Round Glass Disc */}
            <circle cx="1198" cy="276" r="16" fill="#FFD6E6" stroke="#94A3B8" strokeWidth="2" />
            <rect x="1194" y="254" width="8" height="7" fill="#F1F5F9" />
            {/* YSL Libre Golden Flacon */}
            <rect x="1224" y="256" width="24" height="38" rx="3" fill="#FDE6B8" stroke="#303B60" strokeWidth="1.4" />
            <rect x="1228" y="246" width="16" height="10" fill="#1E1D26" />
            <rect x="1224" y="272" width="24" height="6" fill="#EAB308" />
            {/* Carolina Herrera Good Girl Midnight Blue Stiletto */}
            <path d="M 1258 290 L 1276 290 Q 1284 290 1286 268 L 1280 256 L 1274 274 L 1258 284 Z" fill="#1E3A8A" stroke="#303B60" strokeWidth="1.3" />
            <rect x="1282" y="270" width="4" height="22" fill="#FACC15" />

            {/* Shelf 2: VS Bare Vanilla & Bath & Body Works Cherry Blossom Mists */}
            <rect x="1142" y="396" width="154" height="8" rx="3" fill="#FF9FCB" />
            <rect x="1160" y="344" width="28" height="52" rx="5" fill="#FDE8C8" stroke="#E8B87D" strokeWidth="1.5" />
            <rect x="1198" y="344" width="28" height="52" rx="5" fill="#FF9FCB" stroke="#DC2626" strokeWidth="1.5" />
            <rect x="1240" y="352" width="44" height="44" rx="6" fill="#FFE6F2" stroke="#FF6FAD" strokeWidth="1.5" />
            <circle cx="1262" cy="374" r="10" fill="#FFF3B0" />

            {/* Shelf 3: Velvet Jewelry Box (Chains, Rings, Earrings, Watches) */}
            <rect x="1142" y="502" width="154" height="8" rx="3" fill="#CDBBFF" />
            <rect x="1154" y="452" width="130" height="50" rx="8" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.6" />
            <rect x="1164" y="462" width="110" height="30" rx="4" fill="#FFF8F5" />
            <circle cx="1182" cy="477" r="6" fill="#FACC15" />
            <circle cx="1206" cy="477" r="6" fill="#E2E8F0" />
            <circle cx="1230" cy="477" r="6" fill="#FF6FAD" />
            <circle cx="1256" cy="477" r="6" fill="#75BDF5" />

            {/* Bottom Pastel Handbag Display */}
            <rect x="1158" y="534" width="52" height="52" rx="8" fill="#FF6FAD" stroke="#303B60" strokeWidth="1.6" />
            <rect x="1226" y="534" width="52" height="52" rx="8" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.6" />
          </g>

          {/* ==================== ZONE 5: NAIL & SELF-CARE SPA CORNER (FOREGROUND LEFT, WALKABLE 360°) ==================== */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() =>
              openStation(
                'nails',
                304,
                720,
                'sitting',
                'Doing pastel gel manicure & self-care spa 💅'
              )
            }
            onMouseEnter={() =>
              setTooltip({
                title: `Nail & Self-Care Spa Corner${beauty.activeNailColor ? ' (Manicured ✓)' : ''}`,
                hint: '9 Gel Nail Polishes, UV Manicure Lamp, Stickers, Hand Cream & Bubbling Foot Spa 💅',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Plush Lavender Spa Rug */}
            <rect x="180" y="730" width="248" height="86" rx="22" fill="#EBDDFD" opacity="0.82" />
            {/* Manicure Table */}
            <rect x="204" y="746" width="150" height="44" rx="8" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.8" />
            <rect x="212" y="752" width="134" height="30" rx="5" fill="#FFEBF4" />
            {/* Mini Gel Nail Polish Bottles */}
            {['#FF9FCB', '#9BD5FF', '#CDBBFF', '#E11D48', '#7CE0B8'].map((hex, i) => (
              <rect
                key={hex}
                x={220 + i * 14}
                y={758}
                width="9"
                height="16"
                rx="2"
                fill={hex}
                stroke="#303B60"
                strokeWidth="1"
              />
            ))}
            {/* Glowing Pastel UV Manicure Lamp */}
            <path
              d="M 298 774 Q 318 750 338 774 Z"
              fill={beauty.uvLampCuring ? '#CDBBFF' : '#FFFFFF'}
              stroke="#303B60"
              strokeWidth="1.4"
            />
            {beauty.uvLampCuring && (
              <circle cx="318" cy="770" r="7" fill="#A855F7" opacity="0.45" className="animate-twinkle" />
            )}

            {/* Bubbling Pastel Foot Spa Basin Beside Table */}
            <ellipse cx="384" cy="772" rx="24" ry="15" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.6" />
            <ellipse cx="384" cy="770" rx="17" ry="10" fill="#E0F2FE" />
            {beauty.footSpaRunning && (
              <g className="animate-twinkle">
                <circle cx="378" cy="768" r="3" fill="#FFFFFF" />
                <circle cx="388" cy="772" r="3.5" fill="#FF9FCB" />
                <circle cx="384" cy="764" r="2.5" fill="#FFFFFF" />
              </g>
            )}
          </g>

          {/* Small Decorative Studio Plant (Left Door Corner) */}
          <g className="animate-leaf-sway" onClick={() => pushToast('🌿', 'Fresh eucalyptus in the Beauty Studio smells calming!')}>
            <rect x="82" y="556" width="42" height="58" rx="6" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.5" />
            <circle cx="94" cy="534" r="14" fill="#7CE0B8" />
            <circle cx="112" cy="532" r="14" fill="#6BD490" />
            <circle cx="103" cy="516" r="12" fill="#8EEBC6" />
          </g>
        </g>
      }
    />
  );
};
