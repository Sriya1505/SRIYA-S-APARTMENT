import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useCharacterState } from '../../character/CharacterStateManager';
import { useApartment } from '../../context/ApartmentContext';
import { ROOM_SEAT_ANCHORS } from '../../engine/seatingSystem';
import {
  CURTAIN_THEMES,
  CUSHION_STYLES,
  LIVING_LIGHTING_MODES,
  RUG_THEMES,
  SOFA_THEMES,
  WALLPAPER_THEMES,
  useLivingRoom,
} from '../../livingroom/LivingRoomContext';
import { SmartTV } from '../../livingroom/SmartTV';
import { YouTubePlayer } from '../../livingroom/YouTubePlayer';
import { LivingRoomLighting } from '../../livingroom/LivingRoomLighting';
import { CoffeeTableRefreshmentsModal } from '../../livingroom/SofaInteraction';
import { getRoomPalette } from '../engine/EnvironmentDefs';
import { RoomShell } from '../engine/RoomShell';
import { SkyWindowSprite } from '../engine/SkyWindowSprite';

export const LivingRoom: React.FC = () => {
  const {
    state,
    activeSeat,
    activePanel,
    sitOnSeat,
    standUpFromSeat,
    moveCharacterTo,
    walkToAndInteract,
    setActivePanel,
    setTooltip,
    pushToast,
    recordActivity,
    showHotspots,
  } = useApartment();
  const { playTransientAnim } = useCharacterState();
  const {
    living,
    playback,
    carriedRefreshment,
    toggleChandelier,
    toggleCurtains,
    toggleConsole,
    popFreshPopcorn,
    setTvPowerOn,
    setRemoteHeld,
  } = useLivingRoom();

  const [plantPulse, setPlantPulse] = useState(false);
  const [clockText, setClockText] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setClockText(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  const pal = getRoomPalette(state.timeOfDay);
  const isNight = pal.isNight || living.lightingMode === 'night' || living.lightingMode === 'movie';
  const sofa = SOFA_THEMES[living.sofaTheme];
  const cushions = CUSHION_STYLES[living.cushionStyle];
  const rug = RUG_THEMES[living.rugTheme];
  const curtain = CURTAIN_THEMES[living.curtainTheme];
  const wall = WALLPAPER_THEMES[living.wallpaperTheme];
  const lightingMeta =
    LIVING_LIGHTING_MODES.find((m) => m.id === living.lightingMode) ?? LIVING_LIGHTING_MODES[0];

  const showCoffeeTableInFront = state.character.y < 732;

  const handlePlant = () => {
    setPlantPulse(true);
    pushToast('🌿', 'Indoor botanical garden rustles with fresh breeze!');
    window.setTimeout(() => setPlantPulse(false), 1200);
  };

  const handleSitAtSeat = (seatId: 'living-sofa-left' | 'living-sofa-middle' | 'living-sofa-right') => {
    const targetSeat =
      ROOM_SEAT_ANCHORS.living?.find((s) => s.id === seatId) ?? ROOM_SEAT_ANCHORS.living?.[0];
    if (!targetSeat) return;
    if (activeSeat?.id === targetSeat.id) {
      setRemoteHeld(false);
      standUpFromSeat();
    } else {
      walkToAndInteract(
        targetSeat.standX,
        targetSeat.standY,
        () => {
          sitOnSeat(targetSeat);
          if (carriedRefreshment) {
            playTransientAnim(carriedRefreshment.kind === 'drink' ? 'DRINKING' : 'EATING', 1600);
            pushToast(
              carriedRefreshment.emoji,
              `Sat on ${targetSeat.label} with ${carriedRefreshment.name}!`
            );
          } else {
            pushToast('🛋️', `Relaxing on ${targetSeat.label}`);
          }
          recordActivity('Relaxed on the Living Room L-shaped sofa');
        },
        targetSeat.label
      );
    }
  };

  const handleOpenSmartTv = () => {
    walkToAndInteract(
      601,
      668,
      () => {
        setRemoteHeld(true);
        setTvPowerOn(true);
        playTransientAnim('USING_REMOTE', 900);
        setActivePanel('living-tv');
      },
      'Smart TV'
    );
  };

  // Reusable Y-Depth-Sorted Coffee Table Sprite
  const coffeeTableSprite = (
    <g
      className="interactive-hotspot pixel-crisp"
      role="button"
      tabIndex={0}
      onClick={() =>
        walkToAndInteract(690, 724, () => setActivePanel('living-refreshments'), 'Coffee Table')
      }
      onMouseEnter={() =>
        setTooltip({
          title: 'Marble Coffee Table & Refreshments',
          hint: 'Coffee, tea, popcorn, cookies, flowers & Kitchen tray ☕',
          accent: 'pink',
        })
      }
      onMouseLeave={() => setTooltip(null)}
    >
      {/* Floor Shadow */}
      <ellipse cx="690" cy="756" rx="122" ry="16" fill="#1C2242" opacity="0.16" />
      {/* Gold Legs */}
      <rect x="590" y="736" width="8" height="22" rx="2" fill="#E6C298" />
      <rect x="782" y="736" width="8" height="22" rx="2" fill="#E6C298" />
      {/* Oval-Pill Cream Marble Tabletop */}
      <rect
        x="572"
        y="702"
        width="236"
        height="40"
        rx="18"
        fill="#FFFBF8"
        stroke="#E6C298"
        strokeWidth="2.5"
      />
      <rect x="582" y="710" width="216" height="24" rx="12" fill="#FFF3F8" opacity="0.82" />
      {/* Decorative Serving Tray */}
      <rect
        x="598"
        y="698"
        width="102"
        height="26"
        rx="8"
        fill="#F4DFC8"
        stroke="#D8B69B"
        strokeWidth="1.5"
      />
      {/* Coffee Cup with Rising Steam */}
      <rect x="608" y="694" width="16" height="14" rx="4" fill="#A8D8FF" stroke="#79B7EC" strokeWidth="1.2" />
      <path d="M 614 690 Q 616 684 614 680" stroke="#FFF8F5" strokeWidth="2" fill="none" className="animate-steam-1" />
      {/* Tea Cup & Saucer */}
      <rect x="632" y="696" width="15" height="12" rx="4" fill="#FFAED2" stroke="#E08AB2" strokeWidth="1.2" />
      {/* Popcorn Bowl / Cookies */}
      <rect x="656" y="695" width="20" height="14" rx="4" fill="#FF6FAD" />
      <circle cx="662" cy="694" r="4" fill="#FFF2B2" />
      <circle cx="668" cy="693" r="4.5" fill="#FFE588" />
      <circle cx="673" cy="695" r="3.5" fill="#FFF2B2" />
      {/* Cookie Plate */}
      <ellipse cx="688" cy="708" rx="9" ry="4" fill="#FFF8F5" />
      <circle cx="685" cy="706" r="3" fill="#C9946B" />
      <circle cx="691" cy="706" r="3" fill="#FF9FCB" />

      {/* Flower Vase, Candles & Stacked Coffee-Table Magazines */}
      <rect x="712" y="704" width="38" height="16" rx="3" fill="#CDBBFF" />
      <rect x="716" y="700" width="32" height="12" rx="2" fill="#FFF8F5" stroke="#E8C6D8" strokeWidth="1" />
      {/* Flickering Candle */}
      <rect x="758" y="698" width="10" height="14" rx="2" fill="#FFF4E6" stroke="#E6C298" strokeWidth="1" />
      <circle cx="763" cy="694" r="3.2" fill="#FFD678" className="animate-twinkle" />
      {/* Mini Rosebud Vase */}
      <rect x="774" y="696" width="14" height="18" rx="5" fill="#D9EEFF" stroke="#99C7EE" strokeWidth="1.2" />
      <circle cx="778" cy="692" r="4.5" fill="#FF84B7" />
      <circle cx="785" cy="693" r="4" fill="#FFD3E7" />
    </g>
  );

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <RoomShell
        floorPattern="wood"
        ambientDim={living.lightingMode === 'movie' || (!living.chandelierOn && !living.floorLampOn)}
        behindCharacter={
          <g className="pixel-crisp">
            {/* ============================================================
                1. LUXURY WALLPAPER, WAINSCOTING & AMBIENT DEFINITIONS
               ============================================================ */}
            <defs>
              <pattern id="livingLuxuryWall" width="40" height="40" patternUnits="userSpaceOnUse">
                <rect width="40" height="40" fill={isNight ? '#242A4A' : wall.wall} />
                <rect
                  x="0"
                  y="0"
                  width="20"
                  height="40"
                  fill={isNight ? '#293055' : wall.stripe}
                  opacity="0.7"
                />
              </pattern>
              <radialGradient id="livingChandelierGlow" cx="50%" cy="40%" r="55%">
                <stop offset="0%" stopColor="#FFF4D1" stopOpacity={isNight ? '0.45' : '0.26'} />
                <stop offset="60%" stopColor="#FFCBE2" stopOpacity={isNight ? '0.16' : '0.09'} />
                <stop offset="100%" stopColor="#FFCBE2" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="livingTvAura" cx="50%" cy="50%" r="55%">
                <stop
                  offset="0%"
                  stopColor={living.ledColor}
                  stopOpacity={
                    playback.status === 'playing'
                      ? '0.68'
                      : living.lightingMode === 'movie'
                      ? '0.55'
                      : '0.32'
                  }
                />
                <stop offset="100%" stopColor={living.ledColor} stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Full Back Wall spanning edge-to-edge so left & right doors sit cleanly inside the wall */}
            <rect x="0" y="48" width="1440" height="580" fill="url(#livingLuxuryWall)" />
            {/* Crown Molding */}
            <rect x="0" y="48" width="1440" height="14" fill={isNight ? '#39416B' : '#FFFDF9'} />
            <rect x="0" y="62" width="1440" height="4" fill={isNight ? '#566094' : '#EAD4DF'} />
            {/* Lower Wainscoting Panels */}
            <rect x="0" y="452" width="1440" height="176" fill={isNight ? '#1E2442' : wall.panel} />
            <rect x="0" y="448" width="1440" height="6" fill={isNight ? '#4C5688' : '#E7D1DD'} />
            {/* Baseboard */}
            <rect x="0" y="616" width="1440" height="12" fill={isNight ? '#343C64' : '#F2E3EC'} />

            {/* ============================================================
                2. PANORAMIC CITY-VIEW WINDOW + FLOOR-TO-CEILING CURTAINS
               ============================================================ */}
            <g>
              <SkyWindowSprite
                x={448}
                y={82}
                width={576}
                height={186}
                timeOfDay={state.timeOfDay}
                weather={state.weather}
                curtainsOpen={living.curtainsOpen}
                onToggleCurtains={() => {
                  toggleCurtains();
                  pushToast('🪟', living.curtainsOpen ? 'Floor-to-ceiling curtains drawn' : 'Curtains opened to the city skyline');
                }}
                onHover={setTooltip}
                clipId="livingSkylineWindowClip"
              />
              {/* Pastel City Skyline Silhouette inside Panoramic Window */}
              {living.curtainsOpen && (
                <g opacity={isNight ? 0.82 : 0.42} pointerEvents="none">
                  {[
                    [466, 206, 36, 56],
                    [508, 182, 44, 80],
                    [560, 198, 34, 64],
                    [602, 168, 48, 94],
                    [658, 192, 40, 70],
                    [706, 174, 52, 88],
                    [766, 186, 38, 76],
                    [812, 162, 54, 100],
                    [874, 188, 44, 74],
                    [926, 176, 46, 86],
                    [978, 198, 36, 64],
                  ].map(([bx, by, bw, bh], i) => (
                    <g key={`city-bld-${i}`}>
                      <rect
                        x={bx}
                        y={by}
                        width={bw}
                        height={bh}
                        fill={isNight ? '#272E59' : '#B9AEE0'}
                      />
                      {isNight && (
                        <>
                          <rect x={bx + 8} y={by + 10} width="6" height="6" fill="#FFE79E" />
                          <rect x={bx + 20} y={by + 20} width="6" height="6" fill="#FFAED2" />
                          <rect x={bx + 10} y={by + 34} width="6" height="6" fill="#A8D8FF" />
                        </>
                      )}
                    </g>
                  ))}
                </g>
              )}

              {/* Floor-to-Ceiling Curtain Rod & Luxury Drapes */}
              <rect x="420" y="72" width="632" height="7" rx="3" fill="#E6C298" />
              <circle cx="420" cy="75.5" r="6" fill="#F4DBB8" />
              <circle cx="1052" cy="75.5" r="6" fill="#F4DBB8" />
              {living.curtainsOpen ? (
                <>
                  <path d="M 426 78 L 466 78 L 456 604 L 422 604 Z" fill={curtain.main} opacity="0.93" />
                  <path d="M 436 78 L 444 78 L 438 604 L 430 604 Z" fill={curtain.fold} opacity="0.65" />
                  <path d="M 1006 78 L 1046 78 L 1050 604 L 1016 604 Z" fill={curtain.main} opacity="0.93" />
                  <path d="M 1024 78 L 1032 78 L 1036 604 L 1028 604 Z" fill={curtain.fold} opacity="0.65" />
                </>
              ) : (
                <>
                  <rect x="426" y="78" width="310" height="200" fill={curtain.main} opacity="0.95" />
                  <rect x="736" y="78" width="310" height="200" fill={curtain.main} opacity="0.95" />
                  {[458, 514, 570, 626, 682, 774, 830, 886, 942, 998].map((fx) => (
                    <rect key={fx} x={fx} y="78" width="7" height="200" fill={curtain.fold} opacity="0.5" />
                  ))}
                </>
              )}
            </g>

            {/* ============================================================
                3. MODERN CEILING CHANDELIER (CLICKABLE)
               ============================================================ */}
            {living.chandelierOn && (
              <ellipse cx="720" cy="210" rx="450" ry="185" fill="url(#livingChandelierGlow)" pointerEvents="none" />
            )}
            <g
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => {
                toggleChandelier();
                pushToast('💎', living.chandelierOn ? 'Ceiling chandelier dimmed' : 'Crystal chandelier glowing ✨');
              }}
              onMouseEnter={() =>
                setTooltip({
                  title: 'Modern Crystal Chandelier',
                  hint: `Currently ${living.chandelierOn ? 'ON ✨' : 'OFF'} — Click to toggle`,
                  accent: 'pink',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              <rect x="717" y="48" width="6" height="24" fill="#E6C298" />
              <ellipse cx="720" cy="76" rx="48" ry="10" fill="none" stroke="#E6C298" strokeWidth="3.5" />
              {[676, 698, 720, 742, 764].map((gx, i) => (
                <g key={`ch-${i}`}>
                  <line x1={gx} y1="76" x2={gx} y2={i === 2 ? 98 : 90} stroke="#E6C298" strokeWidth="1.5" />
                  <circle
                    cx={gx}
                    cy={i === 2 ? 102 : 94}
                    r={living.chandelierOn ? 7 : 5}
                    fill={living.chandelierOn ? '#FFF4C7' : '#B5BDD8'}
                    stroke="#FFFDF9"
                    strokeWidth="1.2"
                  />
                </g>
              ))}
            </g>

            {/* ============================================================
                4. MINIMALIST WALL ART & PHOTO FRAMES (LEFT & RIGHT WALLS)
               ============================================================ */}
            {/* Left Gallery Diptych above Bookshelf */}
            <g>
              <rect x="148" y="122" width="84" height="106" rx="4" fill="#E6C298" />
              <rect x="154" y="128" width="72" height="94" fill="#FFF9F6" />
              <circle cx="190" cy="166" r="22" fill="#FFAED2" opacity="0.8" />
              <rect x="166" y="182" width="48" height="26" rx="4" fill="#2F3962" opacity="0.82" />
              <circle cx="204" cy="154" r="8" fill="#A8D8FF" />

              <rect x="242" y="140" width="66" height="82" rx="4" fill="#E6C298" />
              <rect x="247" y="145" width="56" height="72" fill="#F4ECFF" />
              <polygon points="275,158 292,198 258,198" fill="#FF9FCB" opacity="0.85" />
              <circle cx="275" cy="164" r="9" fill="#FFF8F5" />
            </g>

            {/* Right Framed Photo Wall above Indoor Garden Corner */}
            <g>
              <rect x="1164" y="124" width="76" height="96" rx="4" fill="#E6C298" />
              <rect x="1170" y="130" width="64" height="84" fill="#EBF6FF" />
              <circle cx="1202" cy="162" r="18" fill="#CDBBFF" />
              <path d="M 1170 190 Q 1202 172 1234 190 L 1234 214 L 1170 214 Z" fill="#FF9FCB" opacity="0.8" />

              <rect x="1250" y="144" width="64" height="76" rx="4" fill="#E6C298" />
              <rect x="1255" y="149" width="54" height="66" fill="#FFF8F5" />
              <rect x="1264" y="160" width="36" height="44" fill="#303B60" rx="2" />
              <circle cx="1282" cy="176" r="8" fill="#FF9FCB" />
              <rect x="1272" y="188" width="20" height="8" rx="3" fill="#A8D8FF" />
            </g>

            {/* ============================================================
                5. STYLISH BUILT-IN BOOKSHELF & COLLECTIBLES (CLEAR OF LEFT STUDY & BEDROOM DOORS)
               ============================================================ */}
            <g
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => {
                moveCharacterTo(242, 680, 'reading', 'Browsing living room bookshelf 📚');
                setActivePanel('books');
              }}
              onMouseEnter={() =>
                setTooltip({
                  title: 'Lounge Bookshelf & Collectibles',
                  hint: 'Books, magazines & decor — Click to open Personal Library 📚',
                  accent: 'lavender',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              <rect x="182" y="294" width="122" height="324" rx="6" fill={isNight ? '#353D68' : '#FFF9F6'} stroke="#DFC4D4" strokeWidth="2.5" />
              <rect x="190" y="306" width="106" height="300" rx="3" fill={isNight ? '#242A4B' : '#F8EDF4'} />
              {[356, 416, 476, 536].map((sy, rowIdx) => (
                <g key={sy}>
                  <rect x="190" y={sy} width="106" height="6" fill="#E8C6A0" />
                  {[0, 1, 2, 3].map((bi) => (
                    <rect
                      key={bi}
                      x={198 + bi * 22}
                      y={sy - 36 + ((bi + rowIdx) % 2) * 5}
                      width="15"
                      height={36 - ((bi + rowIdx) % 2) * 5}
                      rx="2"
                      fill={
                        (bi + rowIdx) % 4 === 0
                          ? '#FF9FCB'
                          : (bi + rowIdx) % 4 === 1
                          ? '#A8D8FF'
                          : (bi + rowIdx) % 4 === 2
                          ? '#CDBBFF'
                          : '#3A4675'
                      }
                    />
                  ))}
                </g>
              ))}
              {/* Bottom Collectibles & Mini Succulent */}
              <circle cx="212" cy="576" r="11" fill="#FFD3E7" />
              <rect x="234" y="566" width="22" height="22" rx="4" fill="#A8D8FF" />
              <rect x="264" y="572" width="20" height="16" rx="4" fill="#FFE6F2" />
              <circle cx="274" cy="566" r="6" fill="#77CCA2" />
            </g>

            {/* ============================================================
                6. GRAND ENTERTAINMENT FEATURE WALL + REAL SMART TV + CONSOLE
               ============================================================ */}
            {/* Feature Wall Fluted Navy/Pastel Architectural Panel */}
            <g>
              {/* Ambient LED Backlight Glow */}
              {(living.ledStripOn || living.tvPowerOn) && (
                <rect
                  x="442"
                  y="272"
                  width="318"
                  height="340"
                  rx="16"
                  fill="url(#livingTvAura)"
                  pointerEvents="none"
                />
              )}
              <rect
                x="456"
                y="282"
                width="290"
                height="328"
                rx="10"
                fill={wall.feature}
                stroke={living.ledStripOn ? living.ledColor : '#586494'}
                strokeWidth={living.ledStripOn ? '3.5' : '2'}
              />
              {/* Vertical Luxury Fluted Slats */}
              {[476, 496, 516, 536, 556, 576, 596, 616, 636, 656, 676, 696, 716, 732].map((sx) => (
                <line key={sx} x1={sx} y1="286" x2={sx} y2="516" stroke="#FFFFFF" strokeOpacity="0.08" strokeWidth="2" />
              ))}

              {/* Wall-Mounted Live Digital Clock above TV */}
              <g>
                <rect x="556" y="290" width="90" height="24" rx="6" fill="#181D38" stroke="#E6C298" strokeWidth="1.5" />
                <text
                  x="601"
                  y="306"
                  textAnchor="middle"
                  fill="#FFAED2"
                  fontFamily="'Silkscreen', monospace"
                  fontSize="10"
                >
                  {clockText}
                </text>
              </g>

              {/* LARGE PREMIUM WALL-MOUNTED SMART TV — LIVE REAL YOUTUBE PLAYBACK INSIDE THE TV FRAME! */}
              <g
                className="interactive-hotspot"
                role="button"
                tabIndex={0}
                onClick={handleOpenSmartTv}
                onMouseEnter={() =>
                  setTooltip({
                    title: 'Luxury Smart TV · Official YouTube',
                    hint: living.tvPowerOn
                      ? living.selectedVideo
                        ? `${playback.status === 'playing' ? '▶ Playing' : 'Loaded'}: ${living.selectedVideo.title} — Click TV for Remote & Search 📺`
                        : 'TV ON & Ready — Click to paste YouTube URL or Search 📺'
                      : 'TV OFF — Click to power ON & watch real YouTube 📺',
                    accent: 'blue',
                  })
                }
                onMouseLeave={() => setTooltip(null)}
              >
                {/* Slim Cinema Bezel */}
                <rect x="472" y="324" width="258" height="154" rx="8" fill="#12162E" stroke="#E8C6A0" strokeWidth="2.5" />
                <rect
                  x="479"
                  y="331"
                  width="244"
                  height="140"
                  rx="4"
                  fill={living.tvPowerOn ? '#121833' : '#080A16'}
                />

                {!living.tvPowerOn ? (
                  /* Realistic Dark Standby Screen with subtle glass sheen & power LED */
                  <g>
                    <polygon
                      points="484,335 556,335 516,467 484,467"
                      fill="#FFFFFF"
                      opacity="0.035"
                    />
                    <circle cx="712" cy="462" r="3" fill="#FF6FAD" opacity="0.85" />
                    <text
                      x="601"
                      y="406"
                      textAnchor="middle"
                      fill="#4B5584"
                      fontFamily="'Silkscreen', monospace"
                      fontSize="8.5"
                    >
                      TV OFF · CLICK TO TURN ON
                    </text>
                  </g>
                ) : !living.selectedVideo ? (
                  /* TV ON with no video — Beautiful Pastel Smart TV Idle Screen */
                  <g>
                    <rect x="485" y="337" width="232" height="128" rx="4" fill="#151C3D" />
                    <rect x="556" y="358" width="90" height="24" rx="7" fill="#FF0033" />
                    <text
                      x="601"
                      y="374"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontFamily="'Silkscreen', monospace"
                      fontSize="10"
                    >
                      ▶ YOUTUBE
                    </text>
                    <text
                      x="601"
                      y="406"
                      textAnchor="middle"
                      fill="#FFE6F2"
                      fontFamily="'Silkscreen', monospace"
                      fontSize="8.5"
                    >
                      SMART TV READY ♡
                    </text>
                    <text
                      x="601"
                      y="424"
                      textAnchor="middle"
                      fill="#A8D8FF"
                      fontFamily="'Silkscreen', monospace"
                      fontSize="7"
                    >
                      CLICK TO PASTE URL OR SEARCH
                    </text>
                    <rect x="536" y="442" width="130" height="4" rx="2" fill="#FF9FCB" opacity="0.55" />
                  </g>
                ) : activePanel === 'living-tv' ? (
                  /* Full Smart TV panel is currently open — keep single YT.Player instance inside SmartTV */
                  <g>
                    <rect x="485" y="337" width="232" height="128" rx="4" fill="#111633" />
                    <text
                      x="601"
                      y="398"
                      textAnchor="middle"
                      fill="#FFE6F2"
                      fontFamily="'Silkscreen', monospace"
                      fontSize="8"
                    >
                      {living.selectedVideo.title.slice(0, 26)}
                    </text>
                    <text
                      x="601"
                      y="416"
                      textAnchor="middle"
                      fill="#A8D8FF"
                      fontFamily="'Silkscreen', monospace"
                      fontSize="7"
                    >
                      VIEWING IN FULL SMART TV
                    </text>
                  </g>
                ) : (
                  /* LIVE REAL YOUTUBE EMBEDDED VIDEO PLAYING DIRECTLY INSIDE THE LIVING ROOM WALL TV! */
                  <foreignObject
                    x="479"
                    y="331"
                    width="244"
                    height="140"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="w-full h-full rounded-[4px] overflow-hidden bg-black">
                      <YouTubePlayer
                        variant="wall"
                        onExpandFullTv={handleOpenSmartTv}
                      />
                    </div>
                  </foreignObject>
                )}

                {/* Subtle Live Title & Status Strip under TV Bezel */}
                {living.tvPowerOn && living.selectedVideo && (
                  <g>
                    <rect
                      x="476"
                      y="482"
                      width="250"
                      height="22"
                      rx="6"
                      fill="#151B3A"
                      stroke={playback.status === 'playing' ? '#FF9FCB' : '#4C5688'}
                      strokeWidth="1.2"
                    />
                    <text
                      x="601"
                      y="496"
                      textAnchor="middle"
                      fill="#FFE6F2"
                      fontFamily="'Silkscreen', monospace"
                      fontSize="7"
                    >
                      {playback.status === 'playing'
                        ? `▶ ${living.selectedVideo.title.slice(0, 28)}`
                        : playback.status === 'paused'
                        ? `⏸ ${living.selectedVideo.title.slice(0, 28)}`
                        : `📺 ${living.selectedVideo.title.slice(0, 28)}`}
                    </text>
                  </g>
                )}

                {showHotspots && (
                  <circle cx="601" cy="401" r="24" fill="none" stroke="#A8D8FF" strokeWidth="3" strokeDasharray="6 4" className="animate-hotspot-ring" />
                )}
              </g>

              {/* ELEGANT TV CONSOLE WITH DRAWERS, BLUETOOTH SPEAKERS, GAMING CONSOLE & POPCORN MACHINE */}
              <rect x="454" y="514" width="294" height="98" rx="6" fill={isNight ? '#353E6B' : '#FFF9F5'} stroke="#E2C7D6" strokeWidth="2.5" />
              <rect x="454" y="514" width="294" height="10" rx="3" fill="#FFB8D6" />
              {/* Left & Right Drawers */}
              <rect x="464" y="534" width="76" height="66" rx="4" fill={isNight ? '#272F54' : '#FFEBF4'} />
              <rect x="490" y="564" width="24" height="5" rx="2" fill="#E6C298" />
              <rect x="662" y="534" width="76" height="66" rx="4" fill={isNight ? '#272F54' : '#EBF6FF'} />
              <rect x="688" y="564" width="24" height="5" rx="2" fill="#E6C298" />

              {/* Center Open Media Shelf: Gaming Console & 2 Pastel Controllers */}
              <g
                className="interactive-hotspot"
                role="button"
                tabIndex={0}
                onClick={() => {
                  toggleConsole();
                  pushToast('🎮', living.consoleOn ? 'Gaming console in rest mode' : 'Pastel gaming console powered ON!');
                }}
                onMouseEnter={() =>
                  setTooltip({
                    title: 'Pastel Gaming Console & Controllers',
                    hint: `Console ${living.consoleOn ? 'ON 🎮' : 'Standby'} — Click to toggle power`,
                    accent: 'lavender',
                  })
                }
                onMouseLeave={() => setTooltip(null)}
              >
                <rect x="548" y="534" width="106" height="66" rx="4" fill="#232949" />
                <rect x="560" y="544" width="82" height="20" rx="4" fill="#FFF8F5" />
                <rect x="568" y="551" width="44" height="5" rx="2" fill="#303B60" />
                <circle cx="628" cy="554" r="3.5" fill={living.consoleOn ? '#6FE2B3' : '#FF84B7'} />
                {/* Decorative Pastel Controllers */}
                <rect x="562" y="574" width="32" height="14" rx="6" fill="#FF9FCB" />
                <circle cx="570" cy="581" r="2.5" fill="#FFF8F5" />
                <circle cx="586" cy="581" r="2.5" fill="#303B60" />
                <rect x="606" y="574" width="32" height="14" rx="6" fill="#A8D8FF" />
                <circle cx="614" cy="581" r="2.5" fill="#FFF8F5" />
                <circle cx="630" cy="581" r="2.5" fill="#303B60" />
              </g>

              {/* Left Bluetooth Speaker on Console (Wired to Music Player) */}
              <g
                className="interactive-hotspot"
                role="button"
                tabIndex={0}
                onClick={() => setActivePanel('music')}
                onMouseEnter={() =>
                  setTooltip({
                    title: 'Bluetooth Lounge Speakers',
                    hint: 'Click to open Sriya’s Music Player & lo-fi audio 🎵',
                    accent: 'lavender',
                  })
                }
                onMouseLeave={() => setTooltip(null)}
              >
                <rect x="462" y="486" width="38" height="28" rx="7" fill="#CDBBFF" stroke="#A68EE8" strokeWidth="2" />
                <circle cx="474" cy="500" r="6" fill="#3A4370" />
                <circle cx="489" cy="500" r="6" fill="#3A4370" />
              </g>

              {/* Right Movie-Night Popcorn Machine on Console */}
              <g
                className="interactive-hotspot"
                role="button"
                tabIndex={0}
                onClick={() => {
                  popFreshPopcorn();
                  playTransientAnim('EATING_POPCORN', 1500);
                  pushToast('🍿', 'Popped fresh warm movie-night popcorn!');
                }}
                onMouseEnter={() =>
                  setTooltip({
                    title: 'Movie-Night Popcorn Machine',
                    hint: 'Click to pop fresh warm buttered popcorn 🍿',
                    accent: 'pink',
                  })
                }
                onMouseLeave={() => setTooltip(null)}
              >
                <rect x="702" y="472" width="40" height="42" rx="5" fill="#FF9FCB" stroke="#E07DAC" strokeWidth="2" />
                <rect x="707" y="478" width="30" height="22" rx="3" fill="#FFF8EE" />
                <circle cx="715" cy="494" r="4" fill="#FFE68C" />
                <circle cx="722" cy="492" r="4.5" fill="#FFF3B8" />
                <circle cx="729" cy="494" r="4" fill="#FFE68C" />
                <rect x="700" y="468" width="44" height="6" rx="2" fill="#FF6FAD" />
              </g>
            </g>

            {/* ============================================================
                7. LARGE LUXURY PASTEL AREA RUG (CUSTOMIZABLE)
               ============================================================ */}
            <g>
              <rect x="444" y="664" width="606" height="146" rx="22" fill="#1F2442" opacity="0.1" />
              <rect
                x="448"
                y="660"
                width="598"
                height="142"
                rx="20"
                fill={rug.outer}
                stroke={rug.border}
                strokeWidth="3"
              />
              <rect x="468" y="676" width="558" height="110" rx="14" fill={rug.inner} opacity="0.92" />
            </g>

            {/* ============================================================
                8. LARGE LUXURY L-SHAPED PASTEL PINK & BABY-BLUE SOFA (3 REAL SEATS!)
               ============================================================ */}
            <g>
              {/* Soft Floor Shadow */}
              <rect x="762" y="654" width="306" height="22" rx="10" fill="#1C2242" opacity="0.14" />

              {/* Main Sofa Frame & Backrest */}
              <rect x="768" y="518" width="292" height="104" rx="18" fill={sofa.main} stroke={sofa.accent} strokeWidth="2.5" />
              <rect x="780" y="528" width="268" height="82" rx="14" fill={sofa.light} />

              {/* Decorative Cushions & Throw Pillows */}
              <rect x="794" y="544" width="48" height="44" rx="12" fill={cushions.c1} stroke="#FFF8F5" strokeWidth="1.8" />
              <rect x="886" y="546" width="52" height="42" rx="12" fill={cushions.c2} stroke="#F0D3E2" strokeWidth="1.8" />
              <rect x="976" y="544" width="50" height="44" rx="12" fill={cushions.c3} stroke="#FFF8F5" strokeWidth="1.8" />

              {/* Draped Cozy Knit Blanket over Left Armrest */}
              <path
                d="M 762 574 Q 782 566 798 584 L 792 652 L 762 646 Z"
                fill="#FFF7EE"
                stroke="#E8D2C3"
                strokeWidth="1.8"
              />
              <line x1="766" y1="600" x2="792" y2="604" stroke="#FFB8D6" strokeWidth="3" />
              <line x1="766" y1="618" x2="790" y2="622" stroke="#A8D8FF" strokeWidth="3" />

              {/* 3 Individually Clickable Cushioned Seats (Left, Middle, Right L-Chaise) */}
              {/* LEFT SEAT */}
              <g
                className="interactive-hotspot"
                role="button"
                tabIndex={0}
                onClick={() => handleSitAtSeat('living-sofa-left')}
                onMouseEnter={() =>
                  setTooltip({
                    title: 'L-Shaped Sofa · Left Seat',
                    hint: 'Click to sit on the left seat 🛋️',
                    accent: 'pink',
                  })
                }
                onMouseLeave={() => setTooltip(null)}
              >
                <rect x="782" y="596" width="86" height="58" rx="10" fill={sofa.trim} stroke={sofa.accent} strokeWidth="2" />
                <rect x="790" y="604" width="70" height="36" rx="8" fill="#FFF8FA" opacity="0.42" />
              </g>

              {/* MIDDLE SEAT */}
              <g
                className="interactive-hotspot"
                role="button"
                tabIndex={0}
                onClick={() => handleSitAtSeat('living-sofa-middle')}
                onMouseEnter={() =>
                  setTooltip({
                    title: 'L-Shaped Sofa · Middle Seat',
                    hint: 'Click to sit & watch YouTube TV 🛋️',
                    accent: 'blue',
                  })
                }
                onMouseLeave={() => setTooltip(null)}
              >
                <rect x="870" y="596" width="88" height="58" rx="10" fill={sofa.trim} stroke={sofa.accent} strokeWidth="2" />
                <rect x="878" y="604" width="72" height="36" rx="8" fill="#FFF8FA" opacity="0.42" />
              </g>

              {/* RIGHT L-SHAPED CHAISE LOUNGER */}
              <g
                className="interactive-hotspot"
                role="button"
                tabIndex={0}
                onClick={() => handleSitAtSeat('living-sofa-right')}
                onMouseEnter={() =>
                  setTooltip({
                    title: 'L-Shaped Sofa · Cozy Chaise Lounger',
                    hint: 'Click to lounge & relax on the L-chaise 🛋️',
                    accent: 'lavender',
                  })
                }
                onMouseLeave={() => setTooltip(null)}
              >
                <rect x="960" y="596" width="96" height="82" rx="12" fill={sofa.trim} stroke={sofa.accent} strokeWidth="2.2" />
                <rect x="968" y="604" width="80" height="60" rx="8" fill="#FFF8FA" opacity="0.45" />
                {/* Cozy Ottoman Footrest Edge */}
                <rect x="964" y="666" width="88" height="12" rx="5" fill={sofa.main} />
              </g>

              {/* Left & Right Sculpted Armrests */}
              <rect x="758" y="566" width="26" height="88" rx="10" fill={sofa.main} stroke={sofa.accent} strokeWidth="2" />
              <rect x="1044" y="566" width="24" height="88" rx="10" fill={sofa.main} stroke={sofa.accent} strokeWidth="2" />

              {/* Brass Sofa Feet */}
              <rect x="770" y="654" width="10" height="12" rx="2" fill="#E6C298" />
              <rect x="950" y="654" width="10" height="12" rx="2" fill="#E6C298" />
              <rect x="1042" y="676" width="10" height="10" rx="2" fill="#E6C298" />

              {showHotspots && (
                <circle cx="912" cy="624" r="22" fill="none" stroke="#FF6FAD" strokeWidth="3" strokeDasharray="6 4" className="animate-hotspot-ring" />
              )}
            </g>

            {/* ============================================================
                9. WARM FLOOR LAMP & INDOOR BOTANICAL ACCENT (CLEAR OF BALCONY & DEV STUDIO DOORS!)
               ============================================================ */}
            {/* Standing Floor Lamp positioned cleanly between Balcony Door (1082..1186) & Dev Studio Door (1282..1386) */}
            <g
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => setActivePanel('living-lighting')}
              onMouseEnter={() =>
                setTooltip({
                  title: 'Warm Lounge Floor Lamp & Lighting Controls',
                  hint: `Currently ${living.floorLampOn ? 'ON 💡' : 'OFF'} — Click for smart lights & style`,
                  accent: 'pink',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              {living.floorLampOn && (
                <circle cx="1226" cy="436" r="96" fill="url(#lampGlowGrad)" pointerEvents="none" />
              )}
              <rect x="1222" y="452" width="8" height="168" fill="#E6C298" />
              <ellipse cx="1226" cy="620" rx="20" ry="7" fill="#FF9FCB" />
              <polygon
                points="1202,404 1250,404 1260,456 1192,456"
                fill={living.floorLampOn ? '#FFF3D4' : '#7E87B0'}
                stroke="#E6C298"
                strokeWidth="2"
              />
            </g>

            {/* Compact Aesthetic Botanical Accent Plant tucked neatly below the lamp, clear of Right Door */}
            <g
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={handlePlant}
              onMouseEnter={() =>
                setTooltip({
                  title: 'Indoor Botanical Garden Corner',
                  hint: 'Monstera & potted greenery — Click to rustle 🌿',
                  accent: 'blue',
                })
              }
              onMouseLeave={() => setTooltip(null)}
              style={{ transform: plantPulse ? 'translateY(-5px)' : undefined }}
            >
              <rect x="1206" y="576" width="38" height="44" rx="7" fill="#D9EEFF" stroke="#96C5EE" strokeWidth="2" />
              <g className="animate-leaf-sway">
                <path d="M 1225 576 L 1225 516" stroke="#5EA67F" strokeWidth="3.5" />
                <ellipse cx="1210" cy="542" rx="14" ry="8" fill="#7CD4A6" transform="rotate(-24 1210 542)" />
                <ellipse cx="1240" cy="536" rx="14" ry="8" fill="#68C493" transform="rotate(24 1240 536)" />
                <ellipse cx="1225" cy="512" rx="13" ry="9" fill="#8FE0B6" />
              </g>
            </g>

            {/* Coffee Table Behind Sriya when Sriya walks in front of it */}
            {!showCoffeeTableInFront && coffeeTableSprite}
          </g>
        }
        inFrontOfCharacter={
          <g className="pixel-crisp">
            {/* Coffee Table in Front of Sriya when Sriya walks behind it */}
            {showCoffeeTableInFront && coffeeTableSprite}

            {/* Preserved Indoor Entryway Shoe Mat & Mini Shoe Rack Beside Front Door (clear of Front Door threshold!) */}
            <g
              transform="translate(946, 780)"
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => setActivePanel('shoe-rack')}
              onMouseEnter={() =>
                setTooltip({
                  title: 'Entryway Shoe Rack',
                  hint: 'Click to change into cozy indoor slippers 👟',
                  accent: 'pink',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              <rect x="0" y="0" width="86" height="44" rx="8" fill="#E8C39E" stroke="#FF9FCB" strokeWidth="2.5" />
              <rect x="6" y="6" width="74" height="32" rx="5" fill="#FFF8F5" />
              <rect x="14" y="14" width="22" height="14" rx="3" fill="#FF9FCB" />
              <rect x="46" y="14" width="22" height="14" rx="3" fill="#A8D8FF" />
              <text
                x="43"
                y="36"
                textAnchor="middle"
                fill="#303B60"
                fontFamily="'Silkscreen', monospace"
                fontSize="7"
              >
                SHOES
              </text>
            </g>

            {/* Dynamic Smart Lighting Mood Tint Overlay */}
            <rect
              x="0"
              y="0"
              width="1440"
              height="900"
              fill={lightingMeta.overlayColor}
              opacity={lightingMeta.overlayOpacity}
              pointerEvents="none"
            />
          </g>
        }
      />

      {/* Interactive Living Room Modals */}
      <AnimatePresence>
        {activePanel === 'living-tv' && <SmartTV onClose={() => setActivePanel(null)} />}
        {activePanel === 'living-lighting' && (
          <LivingRoomLighting onClose={() => setActivePanel(null)} />
        )}
        {activePanel === 'living-refreshments' && (
          <CoffeeTableRefreshmentsModal onClose={() => setActivePanel(null)} />
        )}
      </AnimatePresence>
    </div>
  );
};
