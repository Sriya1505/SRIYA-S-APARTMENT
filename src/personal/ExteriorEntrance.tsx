import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCharacterState } from '../character/CharacterStateManager';
import { useApartment } from '../context/ApartmentContext';
import { APARTMENT_ROOMS } from '../data/apartmentData';
import { ROOM_SEAT_ANCHORS } from '../engine/seatingSystem';
import { RoomShell } from '../components/engine/RoomShell';
import { ambientAudio } from '../utils/ambientAudio';
import { FrontDoor } from './FrontDoor';
import { SHOE_RACK_ITEMS, usePersonal } from './PersonalContext';
import { ShoeArt } from './ShoeArt';

const ALL_CONSOLE_ACCESSORIES = [
  { label: 'Sakura Mini Perfume', icon: '🌸', action: 'Spritzed Sakura Mini Perfume ✨' },
  { label: 'Pearl Hair Clip', icon: '🎀', action: 'Styled with Pearl Hair Clip 🎀' },
  { label: 'Pastel Cat-Eye Sunglasses', icon: '🕶️', action: 'Tucked Pastel Sunglasses into bag 🕶️' },
  { label: 'Silk Scrunchie', icon: '💗', action: 'Slipped Silk Scrunchie onto wrist 💗' },
];

export const ExteriorEntrance: React.FC = () => {
  const {
    state,
    activeSeat,
    activePanel,
    doorAnimStates,
    nearestDoor,
    setWalkTarget,
    useDoor,
    sitOnSeat,
    standUpFromSeat,
    setActivePanel,
    setTooltip,
    pushToast,
    recordActivity,
  } = useApartment();
  const { playTransientAnim } = useCharacterState();

  const {
    welcomeOpen,
    arrivalPhase,
    setArrivalPhase,
    doorbellRinging,
    ringDoorbell,
    currentShoe,
    entranceLightsOn,
    entranceFairyLightsOn,
    hasApartmentKeys,
    consoleAccessories,
    entrancePlantsWatered,
    toggleEntranceLights,
    toggleEntranceFairyLights,
    toggleApartmentKeys,
    toggleConsoleAccessory,
    waterEntrancePlants,
    switchToIndoorFootwear,
  } = usePersonal();

  const [waterSparkle, setWaterSparkle] = useState(false);

  const room = APARTMENT_ROOMS.exterior;
  const frontDoor = room.doors[0];
  const isNight = state.timeOfDay === 'night';
  const isEvening = state.timeOfDay === 'evening';
  const isNearDoor =
    nearestDoor?.id === frontDoor.id ||
    Math.hypot(state.character.x - frontDoor.spawnX, state.character.y - frontDoor.spawnY) < 135;

  // Automatic smooth arrival walk-up starts right after the Welcome Screen fades out (no teleport, never auto-skipped!)
  useEffect(() => {
    if (welcomeOpen) return;
    if (state.currentRoom !== 'exterior') return;
    if (arrivalPhase !== 'walking-up') return;

    const startTimer = window.setTimeout(() => {
      setWalkTarget({ x: 720, y: 702 });
    }, 340);

    return () => window.clearTimeout(startTimer);
  }, [
    welcomeOpen,
    state.currentRoom,
    arrivalPhase,
    setWalkTarget,
  ]);

  // Detect when Sriya reaches the front door to finish arrival walk-up
  useEffect(() => {
    if (state.currentRoom !== 'exterior' || arrivalPhase !== 'walking-up') return;
    if (Math.hypot(state.character.x - 720, state.character.y - 702) < 34) {
      setArrivalPhase('at-door');
    }
  }, [state.currentRoom, state.character.x, state.character.y, arrivalPhase, setArrivalPhase]);

  const handleRingBell = () => {
    ringDoorbell();
    ambientAudio.playInteractChime();
    pushToast('🔔', 'Ding-dong! Welcome home, Sriya ♡');
  };

  const handleOpenFrontDoor = () => {
    if (Math.hypot(state.character.x - frontDoor.spawnX, state.character.y - frontDoor.spawnY) < 145) {
      useDoor(frontDoor);
    } else {
      setWalkTarget({ x: frontDoor.spawnX, y: frontDoor.spawnY, doorToEnter: frontDoor });
    }
  };

  const handleWaterPlants = () => {
    waterEntrancePlants();
    setWaterSparkle(true);
    playTransientAnim('WATERING', 1600);
    pushToast('🌿', 'Watered the penthouse entrance plants — fresh pastel blossoms!');
    recordActivity('Watered entrance plants at APT 015');
    window.setTimeout(() => setWaterSparkle(false), 1800);
  };

  const handleSitShoeBench = () => {
    const benchSeat = ROOM_SEAT_ANCHORS.exterior?.[0];
    if (!benchSeat) return;
    if (activeSeat?.id === benchSeat.id) {
      standUpFromSeat();
    } else {
      sitOnSeat(benchSeat);
      pushToast('🛋️', 'Seated on the velvet shoe-changing bench!');
    }
  };

  // Shoes currently displayed inside the illuminated boutique glass shoe cabinet
  const rackVisibleShoes = SHOE_RACK_ITEMS.filter((item) => item.id !== currentShoe);

  const skyTop = isNight ? '#151B3A' : isEvening ? '#F7A3C6' : '#A9DAFF';
  const skyBottom = isNight ? '#283163' : isEvening ? '#FFE1EC' : '#F3F9FF';
  const facadeMain = isNight ? '#2B335E' : isEvening ? '#FCE8F1' : '#FFF4F9';
  const facadeTrim = isNight ? '#3B457A' : isEvening ? '#F8D4E6' : '#FFE3F0';
  const pilasterFill = isNight ? '#252C52' : '#F9F3FF';
  const sconceGlowOpacity = entranceLightsOn
    ? isNearDoor
      ? 0.92
      : isNight
      ? 0.85
      : isEvening
      ? 0.65
      : 0.42
    : 0;

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <RoomShell
        floorPattern="tile"
        ambientDim={!entranceLightsOn && isNight}
        customWalls={
          <g className="pixel-crisp">
            {/* ============================================================
                1. DYNAMIC PENTHOUSE SKY, SUNLIGHT / SUNSET / STARLIGHT
               ============================================================ */}
            <defs>
              <linearGradient id="penthouseSkyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={skyTop} />
                <stop offset="100%" stopColor={skyBottom} />
              </linearGradient>
              <linearGradient id="penthouseCanopyLed" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFF2B8" stopOpacity={entranceLightsOn ? (isNearDoor ? '0.88' : '0.58') : '0'} />
                <stop offset="100%" stopColor="#FFC7E2" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="penthouseSconceGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFE8AE" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#FFC9E2" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#FFC9E2" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="penthouseMarbleFloor" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={isNight ? '#242A4C' : isEvening ? '#F9E8F2' : '#FFF8FC'} />
                <stop offset="100%" stopColor={isNight ? '#1B203D' : isEvening ? '#F1DDF0' : '#F4ECFA'} />
              </linearGradient>
              <linearGradient id="penthouseSunlightBeam" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF7D6" stopOpacity={isNight ? '0' : isEvening ? '0.18' : '0.24'} />
                <stop offset="100%" stopColor="#FFD4E8" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="shoeCabinetLed" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFF1C2" stopOpacity={entranceLightsOn ? '0.52' : '0.08'} />
                <stop offset="100%" stopColor="#FFF8F5" stopOpacity="0.06" />
              </linearGradient>
            </defs>

            <rect x="0" y="0" width="1440" height="632" fill="url(#penthouseSkyGrad)" />

            {/* Soft Clouds / Night Crescent Moon & Stars */}
            {isNight ? (
              <g className="animate-twinkle" opacity="0.88">
                {[88, 210, 390, 560, 920, 1080, 1210, 1345].map((sx, idx) => (
                  <rect key={sx} x={sx} y={32 + (idx % 3) * 24} width="4" height="4" fill="#FFF8F5" />
                ))}
                <circle cx="1310" cy="64" r="20" fill="#FFF2B8" />
                <circle cx="1320" cy="57" r="16" fill="#151B3A" />
              </g>
            ) : (
              <g opacity="0.84">
                <rect x="82" y="42" width="118" height="22" rx="11" fill="#FFFBF8" />
                <rect x="112" y="30" width="62" height="20" rx="10" fill="#FFFBF8" />
                <rect x="1210" y="48" width="126" height="22" rx="11" fill="#FFFBF8" />
                <rect x="1240" y="36" width="66" height="20" rx="10" fill="#FFFBF8" />
              </g>
            )}

            {/* ============================================================
                2. GRAND LUXURY PENTHOUSE FACADE, MOULDINGS & PILASTERS
               ============================================================ */}
            <rect x="96" y="108" width="1248" height="524" fill={facadeMain} />

            {/* Crown Cornice & Hidden Ceiling LED Strip */}
            <rect x="84" y="96" width="1272" height="20" rx="5" fill={isNight ? '#444E82' : '#FFFBF8'} stroke="#E5C090" strokeWidth="2.5" />
            <rect x="96" y="116" width="1248" height="6" fill={entranceLightsOn ? '#FFF0B8' : '#EED5E3'} />
            {entranceLightsOn && (
              <rect x="96" y="122" width="1248" height="44" fill="url(#penthouseCanopyLed)" pointerEvents="none" />
            )}

            {/* Symmetrical Fluted Architectural Pilasters with Gold Capitals */}
            {[96, 520, 882, 1306].map((px, idx) => (
              <g key={`pil-${idx}`}>
                <rect x={px} y="120" width="38" height="506" fill={pilasterFill} stroke={isNight ? '#4E5890' : '#E7D5E8'} strokeWidth="2" />
                <line x1={px + 12} y1="138" x2={px + 12} y2="606" stroke={isNight ? '#3D4778' : '#EFE0F2'} strokeWidth="2" />
                <line x1={px + 26} y1="138" x2={px + 26} y2="606" stroke={isNight ? '#3D4778' : '#EFE0F2'} strokeWidth="2" />
                {/* Champagne-Gold Capital & Base */}
                <rect x={px - 5} y="118" width="48" height="14" rx="3" fill="#ECC996" />
                <rect x={px - 4} y="608" width="46" height="18" rx="3" fill="#E6D5F5" stroke="#E5C090" strokeWidth="1.5" />
              </g>
            ))}

            {/* Decorative Wall Moulding Panels & Lower Wainscoting */}
            {[152, 360, 938, 1146].map((mx, idx) => (
              <rect
                key={`mold-${idx}`}
                x={mx}
                y="418"
                width="144"
                height="182"
                rx="6"
                fill="none"
                stroke={facadeTrim}
                strokeWidth="3"
              />
            ))}
            <rect x="96" y="406" width="1248" height="7" fill={isNight ? '#4A558A' : '#EED4E2'} />
            {/* Elegant Marble Skirting / Baseboard */}
            <rect x="96" y="610" width="1248" height="20" fill={isNight ? '#3C4678' : '#FFF9F7'} stroke="#E5C090" strokeWidth="1.8" />

            {/* ============================================================
                3. SOPHISTICATED ENTRANCE CANOPY & TWINKLING FAIRY LIGHTS
               ============================================================ */}
            <g>
              {/* Layered Penthouse Entrance Marquee Canopy */}
              <rect x="486" y="116" width="468" height="52" rx="12" fill="#FFB3D6" stroke="#E5C090" strokeWidth="2.8" />
              <rect x="498" y="124" width="444" height="22" rx="6" fill="#FFD6E9" />
              {Array.from({ length: 12 }).map((_, i) => (
                <rect
                  key={`can-${i}`}
                  x={502 + i * 37}
                  y="156"
                  width="28"
                  height="14"
                  rx="7"
                  fill={i % 2 === 0 ? '#FFFBF8' : '#D9EEFF'}
                />
              ))}
              {/* Hidden Under-Canopy Warm LED Glow */}
              {entranceLightsOn && (
                <rect x="498" y="168" width="444" height="62" fill="url(#penthouseCanopyLed)" pointerEvents="none" />
              )}
            </g>

            {/* Tiny Hanging Fairy Lights Draped Across Facade (Clickable!) */}
            <g
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => {
                toggleEntranceFairyLights();
                pushToast('✨', entranceFairyLightsOn ? 'Entrance fairy lights OFF' : 'Entrance fairy lights sparkling ✨');
              }}
              onMouseEnter={() =>
                setTooltip({
                  title: 'Penthouse Fairy Lights',
                  hint: `Currently ${entranceFairyLightsOn ? 'ON ✨' : 'OFF'} — Click to toggle`,
                  accent: 'lavender',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              <path
                d="M 134 134 Q 320 184 516 142 M 924 142 Q 1120 184 1306 134"
                fill="none"
                stroke="#D8C2B0"
                strokeWidth="1.8"
              />
              {[
                [175, 149],
                [235, 160],
                [300, 166],
                [370, 164],
                [440, 155],
                [995, 155],
                [1065, 164],
                [1135, 166],
                [1200, 160],
                [1260, 149],
              ].map(([fx, fy], idx) => (
                <g key={`efl-${idx}`}>
                  {entranceFairyLightsOn && (
                    <circle cx={fx} cy={fy} r="10" fill={idx % 2 === 0 ? '#FFE8A3' : '#FFC4E0'} opacity={isNight ? 0.42 : 0.28} />
                  )}
                  <circle
                    cx={fx}
                    cy={fy}
                    r="3.2"
                    fill={entranceFairyLightsOn ? (idx % 2 === 0 ? '#FFF3BD' : '#FFB8DA') : '#A1A9C7'}
                  />
                </g>
              ))}
            </g>

            {/* ============================================================
                4. TWIN ARCHED PENTHOUSE WINDOWS WITH SKYLINE VIEW & CURTAINS
               ============================================================ */}
            {[178, 1114].map((wx, wIdx) => (
              <g key={`archwin-${wIdx}`}>
                {/* Gold & Cream Arched Window Frame */}
                <rect x={wx} y="182" width="148" height="196" rx="74" fill="#FFFBF8" stroke="#E5C090" strokeWidth="3.5" />
                <rect x={wx + 10} y="192" width="128" height="176" rx="64" fill={isNight ? '#2B3568' : isEvening ? '#FFD1E4' : '#D5EEFF'} />
                {/* Beautiful Pastel City Skyline View Inside Window */}
                <rect x={wx + 24} y="314" width="22" height="46" fill={isNight ? '#404A85' : '#C3B5E8'} opacity="0.7" />
                <rect x={wx + 52} y="294" width="28" height="66" fill={isNight ? '#353F73' : '#B2C8EE'} opacity="0.75" />
                <rect x={wx + 86} y="310" width="24" height="50" fill={isNight ? '#404A85' : '#D3B7E8'} opacity="0.7" />
                {isNight && (
                  <>
                    <rect x={wx + 58} y="306" width="5" height="5" fill="#FFE699" />
                    <rect x={wx + 68} y="320" width="5" height="5" fill="#FFAED2" />
                    <rect x={wx + 92} y="322" width="5" height="5" fill="#A8D8FF" />
                  </>
                )}
                {/* Gently Swaying Translucent Interior Curtains */}
                <g className="animate-leaf-sway">
                  <path
                    d={`M ${wx + 12} 222 L ${wx + 44} 222 L ${wx + 36} 366 L ${wx + 12} 366 Z`}
                    fill="#FFE6F2"
                    opacity="0.78"
                  />
                  <path
                    d={`M ${wx + 104} 222 L ${wx + 136} 222 L ${wx + 136} 366 L ${wx + 112} 366 Z`}
                    fill="#FFE6F2"
                    opacity="0.78"
                  />
                </g>
                {/* Brass Mullions & Diagonal Glass Shine */}
                <line x1={wx + 74} y1="192" x2={wx + 74} y2="368" stroke="#FFFBF8" strokeWidth="3.5" />
                <line x1={wx + 12} y1="286" x2={wx + 136} y2="286" stroke="#FFFBF8" strokeWidth="3.5" />
                <polygon points={`${wx + 24},224 ${wx + 54},204 ${wx + 60},216 ${wx + 24},242`} fill="#FFFFFF" opacity="0.45" />
                {/* Floral Window Box with Subtle Sway */}
                <rect x={wx - 8} y="370" width="164" height="22" rx="6" fill="#FFB3D6" stroke="#E5C090" strokeWidth="2" />
                <g className="animate-leaf-sway">
                  <circle cx={wx + 18} cy="364" r="9" fill="#7AD4A6" />
                  <circle cx={wx + 38} cy="360" r="8" fill="#FF7FB5" />
                  <circle cx={wx + 64} cy="363" r="10" fill="#8AE0B4" />
                  <circle cx={wx + 88} cy="359" r="8" fill="#FFF8F5" />
                  <circle cx={wx + 112} cy="363" r="9" fill="#7AD4A6" />
                  <circle cx={wx + 132} cy="360" r="8" fill="#CDBBFF" />
                </g>
              </g>
            ))}

            {/* Symmetrical Framed Pastel Wall Artwork */}
            {[362, 984].map((ax, idx) => (
              <g key={`art-${idx}`}>
                <rect x={ax} y="226" width="96" height="114" rx="6" fill="#E5C090" />
                <rect x={ax + 6} y="232" width="84" height="102" rx="3" fill="#FFFBF8" />
                <rect x={ax + 12} y="238" width="72" height="52" fill={idx === 0 ? '#DFF1FF' : '#F4ECFF'} />
                <circle cx={ax + 48} cy="264" r="15" fill={idx === 0 ? '#FFAED2' : '#A8D8FF'} />
                <path
                  d={`M ${ax + 12} 290 Q ${ax + 48} 274 ${ax + 84} 290 L ${ax + 84} 328 L ${ax + 12} 328 Z`}
                  fill={idx === 0 ? '#CDBBFF' : '#FFAED2'}
                  opacity="0.72"
                />
              </g>
            ))}

            {/* ============================================================
                5. GLOSSY PASTEL MARBLE FLOORING & SUBTLE LIGHT REFLECTIONS
               ============================================================ */}
            <rect x="0" y="628" width="1440" height="272" fill="url(#penthouseMarbleFloor)" />
            {/* Veined Glossy Marble Tile Grid */}
            {[676, 728, 780, 832, 884].map((fy) => (
              <rect
                key={fy}
                x="120"
                y={fy}
                width="1200"
                height="2"
                fill={isNight ? '#353E6B' : '#EADBF2'}
                opacity="0.75"
              />
            ))}
            {[240, 380, 520, 920, 1060, 1200].map((fx) => (
              <line
                key={fx}
                x1={fx}
                y1="628"
                x2={fx + (fx < 720 ? -36 : 36)}
                y2="900"
                stroke={isNight ? '#353E6B' : '#EDE0F5'}
                strokeWidth="2"
                opacity="0.65"
              />
            ))}
            {/* Centered Grand Cream & Rose-Marble Foyer Runner with Gold Inlay */}
            <rect x="570" y="628" width="300" height="272" fill={isNight ? '#2F3866' : '#FFFBF8'} />
            <rect x="576" y="628" width="6" height="272" fill="#E5C090" opacity="0.88" />
            <rect x="858" y="628" width="6" height="272" fill="#E5C090" opacity="0.88" />
            <rect x="594" y="628" width="252" height="272" fill={isNight ? '#363F73' : '#FFF2F8'} opacity="0.65" />

            {/* Subtle Glossy Floor Light Reflections */}
            {entranceLightsOn && (
              <g pointerEvents="none" opacity={isNight ? 0.34 : 0.24}>
                <ellipse cx="556" cy="684" rx="64" ry="18" fill="#FFE6A3" />
                <ellipse cx="884" cy="684" rx="64" ry="18" fill="#FFE6A3" />
                <ellipse cx="720" cy="706" rx="110" ry="28" fill="#FFD3E8" />
              </g>
            )}

            {/* Soft Botanical Garden Lawn Borders on Far Left & Far Right */}
            <rect x="0" y="628" width="124" height="272" fill={isNight ? '#1E3C3C' : '#C7F2DC'} />
            <rect x="1316" y="628" width="124" height="272" fill={isNight ? '#1E3C3C' : '#C7F2DC'} />

            {/* Diagonal Natural Daytime / Sunset Sunlight Beam */}
            {!isNight && (
              <polygon
                points="0,0 560,0 1120,900 420,900"
                fill="url(#penthouseSunlightBeam)"
                pointerEvents="none"
              />
            )}
          </g>
        }
        behindCharacter={
          <g className="pixel-crisp">
            {/* ============================================================
                6. WARM GOLDEN WALL SCONCES (CLICKABLE / PROXIMITY-ILLUMINATED)
               ============================================================ */}
            {[556, 884].map((lx) => (
              <g
                key={`sconce-${lx}`}
                className="interactive-hotspot"
                role="button"
                tabIndex={0}
                onClick={() => {
                  toggleEntranceLights();
                  pushToast('✨', entranceLightsOn ? 'Entrance wall sconces dimmed' : 'Golden wall sconces illuminated ✨');
                }}
                onMouseEnter={() =>
                  setTooltip({
                    title: 'Golden Penthouse Wall Sconce',
                    hint: `Warm welcome lights ${entranceLightsOn ? 'ON ✨' : 'OFF'} — Click to toggle`,
                    accent: 'pink',
                  })
                }
                onMouseLeave={() => setTooltip(null)}
              >
                {entranceLightsOn && (
                  <circle
                    cx={lx}
                    cy="416"
                    r={isNearDoor ? 92 : 76}
                    fill="url(#penthouseSconceGlow)"
                    opacity={sconceGlowOpacity}
                    pointerEvents="none"
                  />
                )}
                {/* Gold Backplate & Crystal Glass Shade */}
                <rect x={lx - 8} y="400" width="16" height="44" rx="5" fill="#E5C090" />
                <rect
                  x={lx - 13}
                  y="386"
                  width="26"
                  height="38"
                  rx="8"
                  fill={entranceLightsOn ? '#FFF6D4' : '#DFE4F2'}
                  stroke="#D9B17B"
                  strokeWidth="2"
                />
                <rect x={lx - 6} y="396" width="12" height="18" rx="4" fill={entranceLightsOn ? '#FFE299' : '#B5BDD8'} />
                <circle cx={lx} cy="444" r="4" fill="#F2CC8F" />
              </g>
            ))}

            {/* ============================================================
                7. LEFT LUXURY DECORATIVE CONSOLE TABLE (KEYS, PERFUME, LAMP & FLOWERS)
               ============================================================ */}
            <g
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => setActivePanel('exterior-console')}
              onMouseEnter={() =>
                setTooltip({
                  title: 'Luxury Entrance Console Table',
                  hint: 'Pick up keys, spritz perfume, collect accessories & lamp ✨',
                  accent: 'pink',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              {/* Soft Shadow */}
              <ellipse cx="331" cy="624" rx="112" ry="8" fill="#2A3052" opacity="0.14" />
              {/* Marble & Gold Console Table */}
              <rect x="224" y="514" width="214" height="14" rx="4" fill="#FFFDFB" stroke="#E5C090" strokeWidth="2.2" />
              <rect x="232" y="528" width="198" height="32" rx="3" fill={isNight ? '#3D4675' : '#FFEBF4'} stroke="#E5C090" strokeWidth="1.8" />
              {/* Two Subtle Drawers with Brass Pulls */}
              <rect x="242" y="534" width="84" height="20" rx="3" fill={isNight ? '#4A548A' : '#FFF8FB'} />
              <circle cx="284" cy="544" r="3" fill="#E5C090" />
              <rect x="336" y="534" width="84" height="20" rx="3" fill={isNight ? '#4A548A' : '#FFF8FB'} />
              <circle cx="378" cy="544" r="3" fill="#E5C090" />
              {/* Fluted Gold Console Legs & Lower Shelf */}
              <rect x="234" y="560" width="8" height="62" fill="#E5C090" />
              <rect x="420" y="560" width="8" height="62" fill="#E5C090" />
              <rect x="238" y="598" width="186" height="8" rx="2" fill="#FFF8F5" stroke="#E5C090" strokeWidth="1.5" />
              {/* Decorative Wicker Storage Basket Under Console */}
              <rect x="300" y="574" width="62" height="24" rx="6" fill="#F2D7BD" stroke="#CFA986" strokeWidth="1.8" />

              {/* Stylish Ceramic Vase with Fresh Swaying Flowers */}
              <g transform="translate(242, 444)" className="animate-leaf-sway">
                <rect x="10" y="38" width="26" height="32" rx="10" fill="#D9EEFF" stroke="#E5C090" strokeWidth="1.8" />
                <line x1="23" y1="38" x2="14" y2="14" stroke="#64B387" strokeWidth="2.5" />
                <line x1="23" y1="38" x2="24" y2="8" stroke="#57A57A" strokeWidth="2.5" />
                <line x1="23" y1="38" x2="34" y2="16" stroke="#64B387" strokeWidth="2.5" />
                <circle cx="13" cy="14" r="7" fill="#FF84B7" />
                <circle cx="24" cy="9" r="8" fill="#FFD3E7" />
                <circle cx="35" cy="16" r="7" fill="#CDBBFF" />
                <circle cx="23" cy="20" r="5" fill="#FFF8F5" />
              </g>

              {/* Brass Tray with Apartment Keys, Perfume Bottle & Accessories */}
              <g transform="translate(298, 492)">
                <rect x="0" y="12" width="72" height="10" rx="5" fill="#F2CC8F" stroke="#C7995B" strokeWidth="1.5" />
                {/* Pink Perfume Bottle */}
                <rect x="8" y="-2" width="14" height="16" rx="4" fill="#FF9FCB" stroke="#E5C090" strokeWidth="1.2" />
                <rect x="12" y="-7" width="6" height="5" fill="#E5C090" />
                {/* Rose-Gold Apartment Keys (shown when resting on tray!) */}
                {!hasApartmentKeys && (
                  <g>
                    <circle cx="36" cy="11" r="5" fill="none" stroke="#ECC996" strokeWidth="2.2" />
                    <rect x="40" y="10" width="14" height="3" fill="#ECC996" />
                    <rect x="49" y="13" width="3" height="3" fill="#ECC996" />
                  </g>
                )}
                {/* Pearl Hair Clip / Sunglasses Accent */}
                {consoleAccessories.length > 0 && (
                  <circle cx="60" cy="11" r="4" fill="#CDBBFF" stroke="#FFF8F5" strokeWidth="1.2" />
                )}
              </g>

              {/* Cute Decorative Glowing Table Lamp */}
              <g transform="translate(382, 446)">
                {entranceLightsOn && (
                  <circle cx="22" cy="24" r="46" fill="url(#penthouseSconceGlow)" opacity={isNight ? 0.72 : 0.32} pointerEvents="none" />
                )}
                <ellipse cx="22" cy="60" rx="14" ry="9" fill="#FFAED2" stroke="#E5C090" strokeWidth="1.5" />
                <rect x="19" y="38" width="6" height="16" fill="#E5C090" />
                <polygon
                  points="4,42 40,42 33,14 11,14"
                  fill={entranceLightsOn ? '#FFF4D4' : '#E5DDE8'}
                  stroke="#E5C090"
                  strokeWidth="1.8"
                />
              </g>
            </g>

            {/* ============================================================
                8. TWO LARGE SYMMETRICAL INDOOR PLANTS IN CERAMIC POTS (WATERABLE!)
               ============================================================ */}
            {[
              { px: 470, pot: '#FFB3D6', accent: '#E5C090' },
              { px: 1208, pot: '#BDE1FF', accent: '#E5C090' },
            ].map((pl, idx) => (
              <g
                key={`symplant-${idx}`}
                className="interactive-hotspot animate-leaf-sway"
                role="button"
                tabIndex={0}
                onClick={handleWaterPlants}
                onMouseEnter={() =>
                  setTooltip({
                    title: 'Symmetrical Penthouse Botanical Planter',
                    hint: entrancePlantsWatered
                      ? 'Freshly watered & blooming! Click to mist again 🌿'
                      : 'Click to water entrance plants 💧',
                    accent: 'blue',
                  })
                }
                onMouseLeave={() => setTooltip(null)}
              >
                <ellipse cx={pl.px + 28} cy="624" rx="30" ry="7" fill="#2A3052" opacity="0.14" />
                {/* Sculpted Ceramic Pot with Gold Rim */}
                <rect x={pl.px} y="556" width="56" height="66" rx="10" fill={pl.pot} stroke={pl.accent} strokeWidth="2.2" />
                <rect x={pl.px - 5} y="546" width="66" height="13" rx="4" fill="#FFFBF8" stroke={pl.accent} strokeWidth="2" />
                <rect x={pl.px + 10} y="574" width="36" height="4" rx="2" fill={pl.accent} opacity="0.7" />
                {/* Lush Layered Foliage & Blossoms */}
                <path d={`M ${pl.px + 28} 546 L ${pl.px + 28} 462`} stroke="#4EA57D" strokeWidth="4.5" />
                <ellipse cx={pl.px + 8} cy="508" rx="18" ry="10" fill="#74CF9F" transform={`rotate(-26 ${pl.px + 8} 508)`} />
                <ellipse cx={pl.px + 48} cy="502" rx="18" ry="10" fill="#63BF8E" transform={`rotate(24 ${pl.px + 48} 502)`} />
                <ellipse cx={pl.px + 14} cy="476" rx="16" ry="9" fill="#89DEB1" transform={`rotate(-18 ${pl.px + 14} 476)`} />
                <ellipse cx={pl.px + 42} cy="474" rx="16" ry="9" fill="#77D4A3" transform={`rotate(18 ${pl.px + 42} 474)`} />
                <ellipse cx={pl.px + 28} cy="454" rx="15" ry="11" fill="#9AECC3" />
                {/* Pastel Blossoms (Extra blooms when watered!) */}
                <circle cx={pl.px + 14} cy="474" r="5" fill="#FF84B7" />
                <circle cx={pl.px + 42} cy="496" r="5" fill="#FFF8F5" />
                {entrancePlantsWatered && (
                  <>
                    <circle cx={pl.px + 28} cy="450" r="5.5" fill="#FFD3E7" />
                    <circle cx={pl.px + 44} cy="470" r="4.5" fill="#CDBBFF" />
                  </>
                )}
                {waterSparkle && (
                  <g className="animate-bounce">
                    <circle cx={pl.px + 16} cy="440" r="4" fill="#A8D8FF" />
                    <circle cx={pl.px + 38} cy="434" r="4" fill="#D9EEFF" />
                  </g>
                )}
              </g>
            ))}

            {/* ============================================================
                9. WELCOME MAT READING "HOME ♡" + GRAND DOUBLE DOOR
               ============================================================ */}
            <g transform="translate(632, 634)">
              <rect
                x="0"
                y="0"
                width="176"
                height="40"
                rx="10"
                fill="#FFA8CE"
                stroke="#E5C090"
                strokeWidth="2.5"
              />
              <rect x="8" y="6" width="160" height="28" rx="6" fill="#FFF5FA" />
              <text
                x="88"
                y="24.5"
                textAnchor="middle"
                fill="#4A4268"
                fontFamily="'Silkscreen', monospace"
                fontSize="12"
                fontWeight="bold"
                letterSpacing="2"
              >
                HOME ♡
              </text>
            </g>

            {/* Grand Oversized Pastel Double-Door Entrance + APT 015 + Doorbell */}
            <FrontDoor
              x={720}
              y={626}
              animState={doorAnimStates[frontDoor.id] ?? 'closed'}
              isNear={isNearDoor}
              lightsOn={entranceLightsOn}
              doorbellRinging={doorbellRinging}
              onDoorClick={handleOpenFrontDoor}
              onRingDoorbell={handleRingBell}
              onHover={setTooltip}
            />

            {/* ============================================================
                10. LUXURY BOUTIQUE SHOE DISPLAY CABINET, SLIPPER BASKET, BENCH & FULL-LENGTH MIRROR
               ============================================================ */}
            {/* Illuminated Glass-Fronted Boutique Shoe Cabinet */}
            <g
              transform="translate(908, 396)"
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => setActivePanel('shoe-rack')}
              onMouseEnter={() =>
                setTooltip({
                  title: "Sriya's Boutique Shoe Display Cabinet",
                  hint: 'Illuminated sneaker & footwear shelves — Click to change shoes 👟✨',
                  accent: 'pink',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              <ellipse cx="88" cy="230" rx="88" ry="8" fill="#2A3052" opacity="0.14" />
              {/* Small Decorative Plant on Top of Cabinet */}
              <g transform="translate(18, -34)" className="animate-leaf-sway">
                <rect x="6" y="14" width="22" height="20" rx="5" fill="#D9EEFF" stroke="#E5C090" strokeWidth="1.5" />
                <circle cx="12" cy="10" r="7" fill="#7AD4A6" />
                <circle cx="22" cy="8" r="8" fill="#92E6BA" />
              </g>
              {/* Boutique Crown & Cabinet Frame */}
              <rect x="-4" y="-8" width="184" height="12" rx="4" fill="#FFFBF8" stroke="#E5C090" strokeWidth="2" />
              <rect x="0" y="4" width="176" height="222" rx="8" fill="#FFF9F6" stroke="#E5C090" strokeWidth="2.5" />
              {/* Warm Illuminated Interior Shelves */}
              <rect x="10" y="14" width="156" height="148" rx="4" fill="#FFF5F9" />
              <rect x="10" y="14" width="156" height="148" rx="4" fill="url(#shoeCabinetLed)" />

              {/* 3 Dedicated Sneaker & Footwear Shelves with Warm LED Under-Glow */}
              {[58, 106, 154].map((sy, idx) => (
                <g key={`sh-${idx}`}>
                  <rect x="10" y={sy} width="156" height="5" fill="#E5C090" />
                  {entranceLightsOn && (
                    <rect x="14" y={sy - 40} width="148" height="3" fill="#FFF2B8" opacity="0.85" />
                  )}
                </g>
              ))}

              {/* Real Selectable Shoes Displayed Live on Illuminated Shelves */}
              {[0, 1, 2].map((row) => {
                const rowItems = rackVisibleShoes.filter((s) => s.shelfRow === row);
                return rowItems.map((shoe, colIdx) => (
                  <g key={shoe.id} transform={`translate(${20 + colIdx * 72}, ${14 + row * 48})`}>
                    <ShoeArt shoeId={shoe.id} size={42} />
                  </g>
                ));
              })}

              {/* Subtle Glass-Fronted Door Reflection Overlay */}
              <rect x="10" y="14" width="156" height="148" rx="4" fill="none" stroke="#CBE6FF" strokeWidth="2" opacity="0.85" />
              <line x1="88" y1="14" x2="88" y2="162" stroke="#E5C090" strokeWidth="1.8" opacity="0.7" />
              <polygon points="16,24 54,18 24,84 16,74" fill="#FFFFFF" opacity="0.28" pointerEvents="none" />
              <polygon points="96,24 134,18 104,84 96,74" fill="#FFFFFF" opacity="0.22" pointerEvents="none" />
              {/* Gold Glass Cabinet Handles */}
              <rect x="81" y="82" width="4" height="16" rx="2" fill="#E5C090" />
              <rect x="91" y="82" width="4" height="16" rx="2" fill="#E5C090" />

              {/* Elegant Pink & Cream Bottom Storage Drawers */}
              <rect x="10" y="168" width="75" height="48" rx="4" fill="#FFE3F0" stroke="#E8B5CE" strokeWidth="1.5" />
              <rect x="38" y="189" width="18" height="5" rx="2" fill="#E5C090" />
              <rect x="91" y="168" width="75" height="48" rx="4" fill="#FFF5EE" stroke="#E5C090" strokeWidth="1.5" />
              <rect x="119" y="189" width="18" height="5" rx="2" fill="#E5C090" />
            </g>

            {/* Full-Length Arch Boutique Mirror (Clickable / Press E) */}
            <g
              transform="translate(1140, 398)"
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => setActivePanel('mirror')}
              onMouseEnter={() =>
                setTooltip({
                  title: 'Full-Length Penthouse Mirror',
                  hint: 'Check your outfit & footwear before heading out 🪞',
                  accent: 'lavender',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              <rect x="0" y="0" width="60" height="222" rx="30" fill="#E5C090" />
              <rect x="6" y="6" width="48" height="210" rx="24" fill="#DFF1FF" />
              <polygon points="12,38 46,16 50,30 12,56" fill="#FFFFFF" opacity="0.58" />
              <polygon points="12,110 50,84 50,94 12,120" fill="#FFFFFF" opacity="0.35" />
            </g>

            {/* Cute Woven Slipper Basket Beside Shoe Cabinet */}
            <g
              transform="translate(1088, 574)"
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => {
                switchToIndoorFootwear('cute-slippers');
                pushToast('🐰', 'Slipped into cozy pastel bunny slippers from the basket!');
              }}
              onMouseEnter={() =>
                setTooltip({
                  title: 'Woven Slipper Basket',
                  hint: 'Click to slip right into cozy indoor bunny slippers 🐰',
                  accent: 'pink',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              <rect x="0" y="14" width="46" height="34" rx="8" fill="#F2D7BD" stroke="#CDA580" strokeWidth="2" />
              <line x1="6" y1="26" x2="40" y2="26" stroke="#CDA580" strokeWidth="1.5" />
              <line x1="6" y1="36" x2="40" y2="36" stroke="#CDA580" strokeWidth="1.5" />
              <ellipse cx="16" cy="14" rx="9" ry="6" fill="#FFAED2" />
              <ellipse cx="30" cy="14" rx="9" ry="6" fill="#FFD3E7" />
            </g>

            {/* Comfortable Blush-Velvet Shoe-Changing Bench (Clickable / Click to Sit!) */}
            <g
              transform="translate(1084, 624)"
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={handleSitShoeBench}
              onMouseEnter={() =>
                setTooltip({
                  title: 'Velvet Shoe-Changing Bench',
                  hint: 'Click to sit down & change shoes comfortably 🛋️',
                  accent: 'pink',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              <ellipse cx="42" cy="40" rx="44" ry="7" fill="#2A3052" opacity="0.14" />
              <rect x="0" y="0" width="84" height="24" rx="10" fill="#FFAED2" stroke="#E5C090" strokeWidth="2" />
              <rect x="8" y="5" width="68" height="12" rx="6" fill="#FFD6E9" />
              {/* Tufted Buttons */}
              <circle cx="24" cy="11" r="2" fill="#E589B3" />
              <circle cx="42" cy="11" r="2" fill="#E589B3" />
              <circle cx="60" cy="11" r="2" fill="#E589B3" />
              {/* Gold Hairpin Legs */}
              <rect x="8" y="24" width="5" height="16" fill="#E5C090" />
              <rect x="71" y="24" width="5" height="16" fill="#E5C090" />
            </g>
          </g>
        }
        inFrontOfCharacter={
          /* Gentle Floating Golden Light Particles for Dreamy Penthouse Ambience */
          <g pointerEvents="none" opacity={entranceLightsOn ? 0.65 : 0.2}>
            {[
              [268, 560, '#FFE8A3'],
              [446, 610, '#FFD3E7'],
              [608, 520, '#FFF2B8'],
              [832, 540, '#FFD3E7'],
              [1018, 590, '#FFE8A3'],
              [1176, 540, '#D9EEFF'],
            ].map(([px, py, col], idx) => (
              <circle
                key={`part-${idx}`}
                cx={px as number}
                cy={py as number}
                r={idx % 2 === 0 ? 3 : 2.2}
                fill={col as string}
                className="animate-twinkle"
              />
            ))}
          </g>
        }
      />

      {/* Quick Seated Shoe-Bench Bar when seated on the bench */}
      {activePanel === null && activeSeat?.id === 'exterior-shoe-bench' && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-30 flex flex-wrap items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#FFF9FC]/95 backdrop-blur-md border-2 border-[#F2C3DA] shadow-xl text-[#303B60]">
          <span className="text-xs font-bold">🛋️ Shoe-Changing Bench</span>
          <button
            type="button"
            onClick={() => setActivePanel('shoe-rack')}
            className="px-3 py-1 rounded-xl bg-[#FFE6F2] hover:bg-[#FFD3E7] text-xs font-bold"
          >
            👟 Change Shoes
          </button>
          <button
            type="button"
            onClick={() => standUpFromSeat()}
            className="px-3 py-1 rounded-xl bg-[#A8D8FF] hover:bg-[#8FCBFF] text-xs font-bold"
          >
            🧍‍♀️ Stand Up (Space)
          </button>
        </div>
      )}

      {/* Interactive Luxury Console Table Tray Modal (Keys, Perfume, Accessories & Lights) */}
      <AnimatePresence>
        {activePanel === 'exterior-console' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D2240]/45 backdrop-blur-sm p-3"
            onClick={() => setActivePanel(null)}
          >
            <motion.div
              initial={{ scale: 0.94, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-3xl bg-[#FFF9FC] border-2 border-[#ECC996] shadow-2xl p-5 text-[#303B60]"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F2DCE8]">
                <div>
                  <h2 className="font-pixel text-sm text-[#303B60]">
                    ✨ APT 015 Entrance Console Tray
                  </h2>
                  <p className="text-xs text-[#6E779F] mt-0.5">
                    Keys, signature perfume, accessories & penthouse welcome lights.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePanel(null)}
                  className="px-3 py-1.5 rounded-xl bg-[#FFE6F2] hover:bg-[#FFD4E8] text-xs font-bold"
                >
                  ✕ Close
                </button>
              </div>

              {/* Apartment Keys + Entrance Lights */}
              <div className="grid grid-cols-2 gap-2.5 mt-4">
                <button
                  type="button"
                  onClick={() => {
                    toggleApartmentKeys();
                    pushToast(
                      '🔑',
                      hasApartmentKeys
                        ? 'Placed Rose-Gold APT 015 Keys neatly on the tray'
                        : 'Picked up Rose-Gold APT 015 Keys!'
                    );
                  }}
                  className={`p-3 rounded-2xl border text-left transition ${
                    hasApartmentKeys
                      ? 'bg-[#FFF0F7] border-[#FF6FAD]'
                      : 'bg-white hover:bg-[#FFF6FA] border-[#EEDCE7]'
                  }`}
                >
                  <div className="text-lg">🔑</div>
                  <div className="text-xs font-bold mt-1">APT 015 Keys</div>
                  <div className="text-[11px] text-[#7A82A8]">
                    {hasApartmentKeys ? 'Carrying in pocket ✓' : 'Resting on gold tray'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    toggleEntranceLights();
                    pushToast(
                      '💡',
                      entranceLightsOn
                        ? 'Switched entrance sconces & lamp OFF'
                        : 'Illuminated golden sconces & console lamp ✨'
                    );
                  }}
                  className="p-3 rounded-2xl bg-[#FFF8EB] hover:bg-[#FFF0D4] border border-[#ECC996] text-left transition"
                >
                  <div className="text-lg">💡</div>
                  <div className="text-xs font-bold mt-1">Welcome Lights</div>
                  <div className="text-[11px] text-[#8B765B]">
                    {entranceLightsOn ? 'Golden Glow ON ✨' : 'Lights OFF'}
                  </div>
                </button>
              </div>

              {/* Perfume & Entrance Accessories */}
              <div className="mt-4 space-y-2">
                <p className="text-xs font-bold text-[#303B60]">🎀 Tray Accessories & Perfume</p>
                <div className="grid grid-cols-2 gap-2">
                  {ALL_CONSOLE_ACCESSORIES.map((acc) => {
                    const onTray = consoleAccessories.includes(acc.label);
                    return (
                      <button
                        key={acc.label}
                        type="button"
                        onClick={() => {
                          toggleConsoleAccessory(acc.label);
                          if (acc.label.includes('Perfume')) {
                            playTransientAnim('SPRAYING_PERFUME', 1400);
                          }
                          pushToast(
                            acc.icon,
                            onTray ? acc.action : `Placed ${acc.label} back on the console tray`
                          );
                        }}
                        className={`p-2.5 rounded-xl border text-left transition ${
                          onTray
                            ? 'bg-white hover:bg-[#FFF6FA] border-[#EEDCE7]'
                            : 'bg-[#F4ECFF] border-[#CDBBFF]'
                        }`}
                      >
                        <div className="text-xs font-bold">
                          {acc.icon} {acc.label}
                        </div>
                        <div className="text-[10px] text-[#7A82A8] mt-0.5">
                          {onTray ? 'On console tray · Click to take' : 'Collected ✓ · Click to place'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    toggleEntranceFairyLights();
                    pushToast(
                      '✨',
                      entranceFairyLightsOn ? 'Fairy lights OFF' : 'Entrance fairy lights ON ✨'
                    );
                  }}
                  className="flex-1 py-2 rounded-xl bg-[#F4ECFF] hover:bg-[#E7DAFF] text-xs font-bold"
                >
                  ✨ Fairy Lights: {entranceFairyLightsOn ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleWaterPlants();
                    setActivePanel(null);
                  }}
                  className="flex-1 py-2 rounded-xl bg-[#ECFBF4] hover:bg-[#DAF6E8] text-xs font-bold"
                >
                  🌿 Water Entrance Plants
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
