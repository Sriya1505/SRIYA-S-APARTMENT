import React from 'react';
import { useCharacterState } from '../character/CharacterStateManager';
import { useApartment } from '../context/ApartmentContext';
import { RoomShell } from '../components/engine/RoomShell';
import { CinemaLighting } from './CinemaLighting';
import { CinemaSeating } from './CinemaSeating';
import {
  LIGHTING_MODES,
  TheatreModalTab,
  getOfficialYouTubeThumb,
  useTheatre,
} from './MovieNightSystem';

/**
 * Sriya's Luxury Private Cinema, YouTube Entertainment Lounge, Popcorn Snack Bar & RGB Gaming Corner.
 */
export const LuxuryHomeTheatre: React.FC = () => {
  const { state, moveCharacterTo, setActivePanel, setTooltip, pushToast, showHotspots } =
    useApartment();
  const { playTransientAnim } = useCharacterState();
  const {
    theatre,
    playback,
    setActiveTab,
    setRemoteOpen,
    cycleLightingMode,
    sitInCinemaSeat,
  } = useTheatre();

  const lightingMeta =
    LIGHTING_MODES.find((l) => l.id === theatre.lightingMode) ?? LIGHTING_MODES[0];

  const openTheatreHub = (
    tab: TheatreModalTab,
    walkX?: number,
    walkY?: number,
    statusText?: string,
    anim?: 'USING_REMOTE' | 'EATING_POPCORN' | 'RECLINING' | 'INTERACTING'
  ) => {
    if (walkX !== undefined && walkY !== undefined) {
      moveCharacterTo(walkX, walkY, 'idle', statusText ?? 'In Sriya’s Private Luxury Cinema 🎬');
    }
    if (anim) playTransientAnim(anim, 1100);
    setActiveTab(tab);
    setActivePanel('cinema-studio');
  };

  // Dynamic 2.5D depth sorting for the foreground luxury cinema seating
  const characterInFrontOfSeating = state.character.y >= 764;

  const seatingNode = (
    <CinemaSeating
      arrangement={theatre.seatingArrangement}
      sofaColorId={theatre.sofaColorId}
      cushionColor={theatre.cushionColor}
      reclined={theatre.reclined}
      trayCount={theatre.traySnacks.length}
      showHotspots={showHotspots}
      onSitAtSeat={(seatIdx, x, y, label) => {
        sitInCinemaSeat(seatIdx, true);
        moveCharacterTo(x, y, 'sitting', label);
        pushToast('🛋️', 'Reclined into your luxury cinema seat — click the screen to watch YouTube!');
      }}
      onHover={setTooltip}
    />
  );

  return (
    <RoomShell
      floorPattern="wood"
      ambientDim={lightingMeta.ambientDim}
      behindCharacter={
        <g className="pixel-crisp">
          {/* ================= 1. LUXURY CINEMA LIGHTING, STAR CEILING & NEON SIGNS ================= */}
          <CinemaLighting
            lightingMode={theatre.lightingMode}
            starCeilingOn={theatre.starCeilingOn}
            screenPowerOn={theatre.screenPowerOn}
            isPlaying={playback.isPlaying}
            onCycleLighting={() => {
              cycleLightingMode();
              pushToast('💡', 'Switched luxury cinema lighting atmosphere!');
            }}
            onHover={setTooltip}
          />

          {/* ================= 2. HUGE 4K ULTRA-WIDE CINEMA SCREEN (MAIN FOCAL POINT) ================= */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() =>
              openTheatreHub(
                theatre.selectedVideo ? 'cinema' : 'youtube',
                720,
                664,
                'Opening Sriya’s 4K YouTube Cinema Screen 🎬',
                'USING_REMOTE'
              )
            }
            onMouseEnter={() =>
              setTooltip({
                title: theatre.selectedVideo
                  ? `4K Cinema Screen · ${theatre.selectedVideo.title}`
                  : '4K Ultra-Wide YouTube Cinema Screen',
                hint: 'Click to browse & watch real YouTube videos on the big screen ▶',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Slim Glowing 4K Cinema Frame */}
            <rect
              x="348"
              y="112"
              width="744"
              height="356"
              rx="14"
              fill="#0D1024"
              stroke={lightingMeta.ledPrimary}
              strokeWidth="4.5"
            />
            <rect
              x="358"
              y="122"
              width="724"
              height="336"
              rx="8"
              fill="#080B19"
              stroke="#2C355E"
              strokeWidth="2"
            />

            {theatre.screenPowerOn ? (
              theatre.selectedVideo ? (
                <g>
                  <defs>
                    <clipPath id="cinemaScreenThumbClip">
                      <rect x="362" y="126" width="716" height="328" rx="6" />
                    </clipPath>
                  </defs>
                  {/* Real Official YouTube Video Thumbnail Preview */}
                  <image
                    href={getOfficialYouTubeThumb(theatre.selectedVideo.videoId)}
                    x="362"
                    y="126"
                    width="716"
                    height="328"
                    preserveAspectRatio="xMidYMid slice"
                    clipPath="url(#cinemaScreenThumbClip)"
                  />
                  <rect x="362" y="126" width="716" height="328" rx="6" fill="#0B0E22" opacity="0.34" />
                  {/* Play Overlay Button */}
                  <circle cx="720" cy="274" r="38" fill="#FF0033" opacity="0.92" stroke="#FFFFFF" strokeWidth="3" />
                  <polygon points="710,256 710,292 742,274" fill="#FFFFFF" />
                  {/* Video Title Banner */}
                  <rect x="394" y="388" width="652" height="50" rx="10" fill="#10142A" opacity="0.86" />
                  <text
                    x="720"
                    y="410"
                    textAnchor="middle"
                    fill="#FFE6F2"
                    fontFamily="'Silkscreen', monospace"
                    fontSize="11"
                  >
                    {theatre.selectedVideo.title.slice(0, 48)}
                  </text>
                  <text
                    x="720"
                    y="428"
                    textAnchor="middle"
                    fill="#A8D8FF"
                    fontFamily="'Nunito', sans-serif"
                    fontSize="11"
                    fontWeight="bold"
                  >
                    {theatre.selectedVideo.channel} · Click to Watch Live YouTube Video
                  </text>
                </g>
              ) : (
                <g>
                  <defs>
                    <linearGradient id="cinemaIdleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#1B1F44" />
                      <stop offset="50%" stopColor="#2A1F4D" />
                      <stop offset="100%" stopColor="#162448" />
                    </linearGradient>
                  </defs>
                  <rect x="362" y="126" width="716" height="328" rx="6" fill="url(#cinemaIdleGrad)" />
                  {/* Official YouTube Play Pill Icon */}
                  <rect x="668" y="216" width="104" height="68" rx="18" fill="#FF0033" stroke="#FFF8F5" strokeWidth="2.5" />
                  <polygon points="708,236 708,264 736,250" fill="#FFFFFF" />
                  <text
                    x="720"
                    y="322"
                    textAnchor="middle"
                    fill="#FFF8F5"
                    fontFamily="'Silkscreen', monospace"
                    fontSize="15"
                  >
                    SRIYA&apos;S 4K YOUTUBE CINEMA
                  </text>
                  <text
                    x="720"
                    y="348"
                    textAnchor="middle"
                    fill="#A8D8FF"
                    fontFamily="'Nunito', sans-serif"
                    fontSize="13"
                    fontWeight="bold"
                  >
                    Click screen to Search YouTube, Paste Any URL &amp; Watch!
                  </text>
                  <rect x="576" y="370" width="288" height="30" rx="15" fill="#FF6FAD" opacity="0.9" />
                  <text
                    x="720"
                    y="389"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontFamily="'Silkscreen', monospace"
                    fontSize="10"
                  >
                    ▶ OPEN YOUTUBE CINEMA
                  </text>
                </g>
              )
            ) : (
              <g>
                <rect x="362" y="126" width="716" height="328" rx="6" fill="#0B0E1D" />
                <text
                  x="720"
                  y="296"
                  textAnchor="middle"
                  fill="#64748B"
                  fontFamily="'Silkscreen', monospace"
                  fontSize="13"
                >
                  4K DISPLAY STANDBY · CLICK OR USE REMOTE TO POWER ON
                </text>
              </g>
            )}
          </g>

          {/* ================= 3. SURROUND SOUND SYSTEM (TOWERS, SOUNDBAR, SUBWOOFER & RECEIVER) ================= */}
          {/* Wide Front Soundbar Below Screen */}
          <g
            transform="translate(510, 480)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openTheatreHub('cinema', 720, 664, 'Adjusting Cinema Surround Audio 🔊', 'USING_REMOTE')}
            onMouseEnter={() =>
              setTooltip({
                title: `Cinema Soundbar & AV Receiver (Vol ${theatre.audio.muted ? 'MUTE' : `${theatre.audio.volume}%`})`,
                hint: 'Click to adjust volume, bass, sound mode & wireless headphones 🔊',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="0" y="0" width="420" height="24" rx="10" fill="#1C2242" stroke="#75BDF5" strokeWidth="2" />
            <rect
              x="24"
              y="9"
              width={Math.max(12, Math.round((theatre.audio.muted ? 0 : theatre.audio.volume) * 3.72))}
              height="6"
              rx="3"
              fill={theatre.audio.speakersOn ? '#FF9FCB' : '#475569'}
            />
          </g>

          {/* Left & Right Floorstanding Tower Speakers */}
          {[332, 1062].map((sx) => (
            <g
              key={sx}
              transform={`translate(${sx}, 474)`}
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => openTheatreHub('cinema', 720, 664, 'Adjusting Tower Surround Speakers 🔊', 'USING_REMOTE')}
              onMouseEnter={() =>
                setTooltip({
                  title: `Floorstanding Tower Speaker (${theatre.audio.speakersOn ? 'ON' : 'OFF'})`,
                  hint: 'Click to open Cinema Audio & Volume Controls 🔊',
                  accent: 'blue',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              <rect x="0" y="0" width="46" height="142" rx="8" fill="#1E2547" stroke="#A8D8FF" strokeWidth="2.5" />
              <circle cx="23" cy="30" r="11" fill="#FF9FCB" stroke="#141830" strokeWidth="2" />
              <circle cx="23" cy="70" r="14" fill="#75BDF5" stroke="#141830" strokeWidth="2" />
              <circle cx="23" cy="112" r="13" fill="#CDBBFF" stroke="#141830" strokeWidth="2" />
            </g>
          ))}

          {/* Dedicated Floor Subwoofer (Left of Console) */}
          <g transform="translate(402, 534)">
            <rect x="0" y="0" width="76" height="82" rx="10" fill="#1A2040" stroke="#CDBBFF" strokeWidth="2.4" />
            <circle cx="38" cy="42" r="24" fill="#0F1329" stroke="#FF9FCB" strokeWidth="2.2" />
            <circle cx="38" cy="42" r="10" fill="#A8D8FF" opacity={theatre.audio.speakersOn ? 0.9 : 0.3} />
          </g>

          {/* Center Media Console, AV Receiver, Wireless Headphones & Cute Cinema Remote */}
          <g
            transform="translate(500, 526)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              setRemoteOpen(true);
              openTheatreHub('cinema', 720, 664, 'Picked up Sriya’s Cinema Remote 📱', 'USING_REMOTE');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'AV Receiver, Wireless Headphones & Cinema Remote',
                hint: 'Click to pick up the Cinema Remote & control playback/lights 📱',
                accent: 'lavender',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="0" y="24" width="440" height="66" rx="10" fill="#232B52" stroke="#E8C58E" strokeWidth="2.5" />
            {/* Audio/Video Receiver Display */}
            <rect x="26" y="36" width="168" height="40" rx="6" fill="#10142A" stroke="#75BDF5" strokeWidth="1.5" />
            <text x="110" y="54" textAnchor="middle" fill="#7CE0B8" fontFamily="monospace" fontSize="9">
              {theatre.audio.soundMode.toUpperCase()} · VOL {theatre.audio.muted ? 'MUTE' : `${theatre.audio.volume}%`}
            </text>
            <text x="110" y="68" textAnchor="middle" fill="#FF9FCB" fontFamily="monospace" fontSize="8">
              BASS {theatre.audio.bassLevel}% · {theatre.lightingMode.toUpperCase()}
            </text>
            {/* Pastel Media Shelf & Cute Remote */}
            <rect x="214" y="38" width="108" height="38" rx="6" fill="#171D38" />
            <rect x="242" y="10" width="48" height="14" rx="5" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.5" />
            <circle cx="254" cy="17" r="2.5" fill="#FF0033" />
            <circle cx="266" cy="17" r="2.5" fill="#A8D8FF" />
            {/* Wireless Headphones on Stand */}
            <g transform="translate(352, -4)">
              <rect x="14" y="22" width="24" height="6" rx="3" fill="#E8C58E" />
              <line x1="26" y1="22" x2="26" y2="4" stroke="#E8C58E" strokeWidth="3" />
              <path d="M 10 14 Q 26 -6 42 14" fill="none" stroke="#FF9FCB" strokeWidth="4" />
              <rect x="6" y="10" width="8" height="12" rx="3" fill="#A8D8FF" />
              <rect x="38" y="10" width="8" height="12" rx="3" fill="#A8D8FF" />
            </g>
          </g>

          {/* ================= 4. POPCORN & CINEMA SNACK BAR (LEFT WING, x: 162..322) ================= */}
          <g
            transform="translate(162, 366)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() =>
              openTheatreHub('snacks', 248, 662, 'Popping butter popcorn & grabbing snacks 🍿', 'EATING_POPCORN')
            }
            onMouseEnter={() =>
              setTooltip({
                title: `Popcorn & Cinema Snack Bar (${theatre.traySnacks.length} on tray · FREE)`,
                hint: 'Click to make popcorn, grab nachos, cookies, candy & cold drinks 🍿',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Pastel Snack Bar Counter & Mini Fridge Base */}
            <rect x="0" y="132" width="156" height="118" rx="10" fill="#2A2450" stroke="#FF9FCB" strokeWidth="2.6" />
            <rect x="-4" y="122" width="164" height="14" rx="5" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="2" />
            {/* Glass-Front Mini Refrigerator with Chilled Drinks */}
            <rect x="12" y="146" width="66" height="92" rx="6" fill="#D9EEFF" stroke="#303B60" strokeWidth="2" />
            <rect x="20" y="160" width="12" height="22" rx="3" fill="#FF6FAD" />
            <rect x="36" y="160" width="12" height="22" rx="3" fill="#FDBA74" />
            <rect x="52" y="160" width="12" height="22" rx="3" fill="#75BDF5" />
            <rect x="20" y="196" width="14" height="26" rx="3" fill="#A8D8FF" />
            <rect x="40" y="196" width="22" height="24" rx="4" fill="#FF9FCB" />

            {/* Retro Pastel Popcorn Machine on Counter Left */}
            <g transform="translate(8, 22)">
              <rect x="0" y="0" width="76" height="14" rx="4" fill="#FF6FAD" stroke="#303B60" strokeWidth="1.6" />
              <rect x="6" y="14" width="64" height="62" rx="5" fill="#EBF6FF" opacity="0.92" stroke="#FF9FCB" strokeWidth="2.2" />
              <rect x="0" y="74" width="76" height="26" rx="5" fill="#FF6FAD" stroke="#303B60" strokeWidth="1.6" />
              <rect x="14" y="54" width="48" height="18" rx="5" fill="#FFF3B0" />
              <circle cx="28" cy="48" r="5" fill="#FFF8DC" />
              <circle cx="46" cy="46" r="5" fill="#FFF3B0" />
            </g>

            {/* Candy Jars, Nachos & Striped Popcorn Buckets on Counter Right */}
            <g transform="translate(94, 72)">
              <rect x="0" y="20" width="22" height="30" rx="6" fill="#FFE6F2" stroke="#303B60" strokeWidth="1.4" />
              <circle cx="11" cy="36" r="6" fill="#CDBBFF" />
              <rect x="28" y="20" width="22" height="30" rx="6" fill="#E6F4FF" stroke="#303B60" strokeWidth="1.4" />
              <circle cx="39" cy="36" r="6" fill="#FF9FCB" />
              {/* Popcorn Bucket */}
              <rect x="8" y="76" width="44" height="44" rx="6" fill="#FF6FAD" stroke="#FFF8F5" strokeWidth="1.5" />
              <rect x="16" y="76" width="8" height="44" fill="#FFF8F5" />
              <rect x="34" y="76" width="8" height="44" fill="#FFF8F5" />
              <ellipse cx="30" cy="74" rx="18" ry="8" fill="#FFF3B0" />
            </g>
          </g>

          {/* ================= 5. RGB GAMING & ENTERTAINMENT CORNER (RIGHT WING, x: 1126..1294) ================= */}
          <g
            transform="translate(1126, 206)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() =>
              openTheatreHub('gaming', 1196, 662, 'Playing arcade games at the RGB Gaming Corner 🎮', 'INTERACTING')
            }
            onMouseEnter={() =>
              setTooltip({
                title: 'RGB Gaming & Entertainment Corner (Playable Mini-Games!)',
                hint: 'Click to play Star Catcher Arcade & Pastel Memory Match 🎮',
                accent: 'lavender',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Secondary 4K Gaming Display */}
            <rect x="8" y="8" width="152" height="96" rx="10" fill="#121730" stroke="#A855F7" strokeWidth="3" />
            <rect x="16" y="16" width="136" height="80" rx="6" fill="#1B224B" />
            <circle cx="52" cy="46" r="8" fill="#FDE047" />
            <circle cx="106" cy="38" r="7" fill="#FF9FCB" />
            <rect x="66" y="74" width="36" height="12" rx="4" fill="#75BDF5" />
            <text x="84" y="64" textAnchor="middle" fill="#FFE6F2" fontFamily="'Silkscreen', monospace" fontSize="8">
              PLAY ARCADE
            </text>

            {/* RGB Gaming Desk */}
            <rect x="0" y="130" width="168" height="16" rx="5" fill="#232B56" stroke="#38BDF8" strokeWidth="2.2" />
            <rect x="8" y="146" width="16" height="262" rx="4" fill="#1D2345" />
            <rect x="144" y="146" width="16" height="262" rx="4" fill="#1D2345" />

            {/* Next-Gen Pastel Gaming Console & Two Wireless Controllers */}
            <rect x="14" y="108" width="36" height="22" rx="5" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.5" />
            <line x1="20" y1="114" x2="44" y2="114" stroke="#75BDF5" strokeWidth="2.5" />
            {/* Dual Controllers */}
            <rect x="64" y="116" width="26" height="14" rx="6" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.4" />
            <rect x="96" y="116" width="26" height="14" rx="6" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.4" />
            {/* Cat-Ear Headphone Stand */}
            <rect x="134" y="102" width="18" height="28" rx="4" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.4" />

            {/* Ergonomic Pastel RGB Gaming Chair Tucked at Desk */}
            <g transform="translate(46, 232)">
              <rect x="10" y="0" width="56" height="92" rx="16" fill="#FF9FCB" stroke="#303B60" strokeWidth="2.4" />
              <rect x="20" y="14" width="36" height="44" rx="8" fill="#FFF8F5" opacity="0.7" />
              <rect x="4" y="84" width="68" height="24" rx="8" fill="#A8D8FF" stroke="#303B60" strokeWidth="2.2" />
              <rect x="34" y="108" width="8" height="42" fill="#303B60" />
              <rect x="14" y="148" width="48" height="10" rx="4" fill="#303B60" />
            </g>
          </g>

          {/* ================= 6. PLUSH CINEMA CARPET UNDER SEATING ================= */}
          <g>
            <rect
              x="432"
              y="704"
              width="576"
              height="120"
              rx="28"
              fill="#26224F"
              stroke={lightingMeta.ledPrimary}
              strokeWidth="2.5"
              opacity="0.92"
            />
            <rect
              x="448"
              y="718"
              width="544"
              height="92"
              rx="20"
              fill="none"
              stroke={lightingMeta.ledSecondary}
              strokeWidth="1.8"
              strokeDasharray="8 6"
              opacity="0.75"
            />
          </g>

          {/* Render Seating in behindCharacter when Sriya is standing IN FRONT of the sofa */}
          {characterInFrontOfSeating && seatingNode}
        </g>
      }
      inFrontOfCharacter={
        <g className="pixel-crisp">
          {/* Render Seating in front of Sriya when she walks behind the sofa */}
          {!characterInFrontOfSeating && seatingNode}
        </g>
      }
    />
  );
};
