import React, { useState } from 'react';
import { useCharacterState } from '../../character/CharacterStateManager';
import { useApartment } from '../../context/ApartmentContext';
import { getRoomPalette } from '../../components/engine/EnvironmentDefs';
import { RoomShell } from '../../components/engine/RoomShell';
import { SkyWindowSprite } from '../../components/engine/SkyWindowSprite';
import { useWorld } from '../WorldContext';

/**
 * Sriya's Sunlit Pastel Relaxation Lounge (connected directly to the Indoor Garden).
 * Features a cloud daybed, herbal tea & matcha cart, lo-fi vinyl turntable,
 * aromatherapy candles, and cozy floor cushion reading nook.
 */
export const RelaxationLounge: React.FC = () => {
  const {
    state,
    moveCharacterTo,
    setActivePanel,
    setTooltip,
    pushToast,
    recordActivity,
  } = useApartment();
  const { playTransientAnim } = useCharacterState();
  const { unlockAchievement, logWorldActivity } = useWorld();
  const pal = getRoomPalette(state.timeOfDay);
  const [diffuserOn, setDiffuserOn] = useState(true);
  const [teaSteaming, setTeaSteaming] = useState(true);

  const handleRelaxDaybed = () => {
    moveCharacterTo(705, 678, 'relaxing', 'Unwinding on the cloud daybed ☁️');
    playTransientAnim('RESTING', 2200);
    recordActivity('Relaxed on the Pastel Lounge daybed');
    logWorldActivity('Unwound on the cloud daybed in the Relaxation Lounge ☁️');
    pushToast('☁️', 'Curled up on the pastel cloud daybed with warm throws ♡');
  };

  const handlePourTea = () => {
    setTeaSteaming(true);
    moveCharacterTo(1015, 674, 'relaxing', 'Sipping warm rose matcha tea 🫖');
    playTransientAnim('DRINKING', 2000);
    recordActivity('Enjoyed herbal tea in the Relaxation Lounge');
    logWorldActivity('Sipped rose matcha & chamomile tea in the Relaxation Lounge 🫖');
    unlockAchievement('zen-lounge');
    pushToast('🫖', 'Poured a fragrant cup of rose chamomile & matcha tea!');
  };

  const handleVinylMusic = () => {
    moveCharacterTo(340, 674, 'idle', 'Spinning cozy lo-fi vinyl records 🎶');
    playTransientAnim('INTERACTING', 1100);
    setActivePanel('music');
  };

  const handleReadingCushion = () => {
    moveCharacterTo(492, 742, 'reading', 'Reading on plush pastel floor cushions 📚');
    playTransientAnim('READING', 1800);
    setActivePanel('books');
  };

  return (
    <RoomShell
      floorPattern="wood"
      behindCharacter={
        <g className="pixel-crisp">
          {/* Soft Botanical Wall Arch Behind Garden-View Window */}
          <path
            d="M 480 624 L 480 218 Q 710 68 940 218 L 940 624 Z"
            fill={pal.isNight ? '#272F57' : '#FFF1F7'}
            opacity="0.78"
          />

          {/* Decorative Wall Title Plaque */}
          <rect
            x="588"
            y="62"
            width="244"
            height="28"
            rx="14"
            fill={pal.isNight ? '#242B52' : '#FFF8F5'}
            stroke="#FF9FCB"
            strokeWidth="2"
          />
          <text
            x="710"
            y="80"
            textAnchor="middle"
            fill="#FF6FAD"
            fontFamily="'Silkscreen', monospace"
            fontSize="9.5"
            fontWeight="bold"
          >
            PASTEL RELAXATION LOUNGE ♡
          </text>

          {/* Large Panoramic Garden-View Sky Window */}
          <SkyWindowSprite
            x={524}
            y={104}
            width={372}
            height={216}
            timeOfDay={state.timeOfDay}
            weather={state.weather}
            curtainsOpen={true}
            clipId="relaxLoungeWindowClip"
          />

          {/* Warm Fairy Lights Across Window */}
          <path
            d="M 522 116 Q 616 146 710 120 T 898 118"
            fill="none"
            stroke="#303B60"
            strokeWidth="1.8"
          />
          {[548, 594, 640, 686, 732, 778, 824, 870].map((fx, i) => (
            <circle
              key={fx}
              cx={fx}
              cy={i % 2 === 0 ? 128 : 136}
              r="5"
              fill={i % 2 === 0 ? '#FFD166' : '#FF9FCB'}
              className="animate-twinkle"
            />
          ))}

          {/* Framed Pastel Botanical Wall Art Left & Right */}
          <g>
            <rect x="194" y="164" width="112" height="140" rx="8" fill="#FFF8F5" stroke="#303B60" strokeWidth="2" />
            <rect x="204" y="174" width="92" height="120" rx="4" fill="#E8F9F0" />
            <circle cx="250" cy="222" r="24" fill="#7CE0B8" opacity="0.85" />
            <circle cx="236" cy="240" r="16" fill="#FF9FCB" opacity="0.85" />
            <circle cx="266" cy="244" r="14" fill="#A8D8FF" opacity="0.85" />
            <text x="250" y="282" textAnchor="middle" fill="#303B60" fontFamily="'Silkscreen', monospace" fontSize="7.5">
              BREATHE ♡
            </text>
          </g>
          <g>
            <rect x="1080" y="164" width="112" height="140" rx="8" fill="#FFF8F5" stroke="#303B60" strokeWidth="2" />
            <rect x="1090" y="174" width="92" height="120" rx="4" fill="#F5EEFF" />
            <circle cx="1136" cy="216" r="22" fill="#FFD166" opacity="0.8" />
            <path d="M 1096 270 Q 1136 226 1176 270 Z" fill="#FF9FCB" opacity="0.78" />
            <text x="1136" y="284" textAnchor="middle" fill="#303B60" fontFamily="'Silkscreen', monospace" fontSize="7.5">
              SLOW DAYS
            </text>
          </g>

          {/* Soft Scalloped Lounge Area Rug */}
          <rect x="268" y="664" width="888" height="154" rx="28" fill="#FFE6F2" opacity="0.86" />
          <rect x="296" y="682" width="832" height="118" rx="20" fill="#FFF8F5" opacity="0.92" />
          <rect x="328" y="700" width="768" height="82" rx="14" fill="#EBF6FF" opacity="0.65" />

          {/* 1. LO-FI VINYL TURNTABLE & AROMATHERAPY CONSOLE (LEFT) */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={handleVinylMusic}
            onMouseEnter={() =>
              setTooltip({
                title: 'Lo-Fi Vinyl Turntable & Music Console',
                hint: 'Click to spin pastel lo-fi, rain, or chimes 🎶',
                accent: 'lavender',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Pastel Wood Media Console */}
            <rect x="242" y="514" width="196" height="110" rx="10" fill="#FFF8F5" stroke="#303B60" strokeWidth="2" />
            <rect x="256" y="534" width="78" height="72" rx="6" fill="#F5EEFF" stroke="#CDBBFF" strokeWidth="1.5" />
            <rect x="346" y="534" width="78" height="72" rx="6" fill="#FFEBF4" stroke="#FF9FCB" strokeWidth="1.5" />
            {/* Record Spines inside Left Cubby */}
            {[0, 1, 2, 3, 4].map((i) => (
              <rect
                key={i}
                x={264 + i * 13}
                y={548}
                width="9"
                height="50"
                rx="2"
                fill={['#FF9FCB', '#A8D8FF', '#CDBBFF', '#7CE0B8', '#FFD1A9'][i]}
              />
            ))}
            {/* Pastel Vinyl Record Player on Top */}
            <rect x="260" y="476" width="96" height="38" rx="6" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.6" />
            <ellipse cx="300" cy="495" rx="24" ry="11" fill="#303B60" />
            <ellipse cx="300" cy="495" rx="8" ry="3.5" fill="#FFD166" />
            <line x1="336" y1="484" x2="316" y2="496" stroke="#FFF8F5" strokeWidth="2.5" />
            {/* Aromatherapy Diffuser & Lavender Mist */}
            <rect
              x="376"
              y="482"
              width="36"
              height="32"
              rx="10"
              fill="#D9EEFF"
              stroke="#303B60"
              strokeWidth="1.5"
              onClick={(e) => {
                e.stopPropagation();
                setDiffuserOn((v) => !v);
                pushToast('🫧', diffuserOn ? 'Aromatherapy diffuser paused' : 'Lavender & vanilla mist flowing ✨');
              }}
            />
            {diffuserOn && (
              <g className="animate-twinkle">
                <circle cx="394" cy="468" r="5" fill="#E8D8FF" opacity="0.85" />
                <circle cx="388" cy="456" r="4" fill="#FFE6F2" opacity="0.75" />
                <circle cx="400" cy="450" r="3.5" fill="#D9EEFF" opacity="0.75" />
              </g>
            )}
          </g>

          {/* 2. PLUSH CLOUD DAYBED & CHAISE LOUNGE (CENTER) */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={handleRelaxDaybed}
            onMouseEnter={() =>
              setTooltip({
                title: 'Plush Cloud Daybed & Throw Blanket',
                hint: 'Click to relax & unwind by the garden window ☁️',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Soft Backrest Frame */}
            <rect x="524" y="486" width="360" height="92" rx="24" fill="#FF9FCB" stroke="#303B60" strokeWidth="2" />
            <rect x="542" y="502" width="324" height="68" rx="16" fill="#FFF8F5" />
            {/* Pastel Cushions */}
            <rect x="556" y="514" width="66" height="48" rx="12" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.3" />
            <rect x="634" y="510" width="70" height="52" rx="14" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.3" />
            <rect x="716" y="514" width="64" height="48" rx="12" fill="#FFE6F2" stroke="#303B60" strokeWidth="1.3" />
            <rect x="790" y="516" width="62" height="46" rx="12" fill="#FFD1A9" stroke="#303B60" strokeWidth="1.3" />
            {/* Deep Plush Seat & Knit Blanket */}
            <rect x="510" y="556" width="388" height="68" rx="16" fill="#FFEBF4" stroke="#303B60" strokeWidth="2" />
            <rect x="530" y="570" width="348" height="36" rx="10" fill="#FFF8F5" />
            {/* Draped Sage/Mint Cozy Throw Blanket */}
            <path
              d="M 786 558 L 866 558 L 872 622 Q 828 630 782 620 Z"
              fill="#B8F0D2"
              stroke="#303B60"
              strokeWidth="1.4"
              opacity="0.92"
            />
          </g>

          {/* 3. HERBAL TEA & MATCHA BAR CART (RIGHT) */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={handlePourTea}
            onMouseEnter={() =>
              setTooltip({
                title: 'Herbal Tea & Matcha Bar Cart',
                hint: 'Click to pour rose matcha & chamomile tea 🫖',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Pastel Rolling Tea Cart */}
            <rect x="942" y="516" width="166" height="106" rx="10" fill="#D9EEFF" stroke="#303B60" strokeWidth="2" />
            <rect x="954" y="532" width="142" height="36" rx="6" fill="#FFF8F5" />
            <rect x="954" y="576" width="142" height="32" rx="6" fill="#FFEBF4" />
            <circle cx="964" cy="624" r="7" fill="#303B60" />
            <circle cx="1086" cy="624" r="7" fill="#303B60" />

            {/* Ceramic Pastel Teapot & Matcha Cups */}
            <ellipse cx="994" cy="500" rx="20" ry="15" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.5" />
            <rect x="986" y="480" width="16" height="7" rx="3" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.2" />
            <rect x="1032" y="498" width="18" height="16" rx="4" fill="#B8F0D2" stroke="#303B60" strokeWidth="1.3" />
            <rect x="1058" y="498" width="18" height="16" rx="4" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.3" />
            {teaSteaming && (
              <g className="animate-twinkle">
                <circle cx="1041" cy="486" r="3.5" fill="#FFF8F5" opacity="0.85" />
                <circle cx="1067" cy="484" r="3.5" fill="#FFE6F2" opacity="0.85" />
              </g>
            )}
            {/* Scone Plate on Lower Shelf */}
            <ellipse cx="1025" cy="596" rx="28" ry="8" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.2" />
            <circle cx="1016" cy="592" r="6" fill="#FFD1A9" />
            <circle cx="1032" cy="592" r="6" fill="#FF9FCB" />
          </g>

          {/* 4. FOREGROUND COZY READING FLOOR CUSHION & MINI TEA TABLE */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={handleReadingCushion}
            onMouseEnter={() =>
              setTooltip({
                title: 'Cozy Reading Floor Cushions & Book Stack',
                hint: 'Click to sit & browse Sriya’s Personal Library 📚',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <ellipse cx="442" cy="768" rx="46" ry="22" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.6" />
            <ellipse cx="442" cy="764" rx="34" ry="14" fill="#E8D8FF" />
            <ellipse cx="526" cy="774" rx="42" ry="20" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.6" />
            <ellipse cx="526" cy="770" rx="30" ry="12" fill="#FFE6F2" />
            {/* Mini Stacked Books beside Cushions */}
            <rect x="372" y="766" width="34" height="10" rx="2" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.1" />
            <rect x="376" y="756" width="28" height="10" rx="2" fill="#FF6FAD" stroke="#303B60" strokeWidth="1.1" />
          </g>

          {/* 5. SUNLIT INDOOR LOUNGE PLANTS (LEFT & RIGHT CORNERS) */}
          <g className="animate-leaf-sway">
            <rect x="148" y="556" width="48" height="62" rx="6" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.6" />
            <rect x="166" y="484" width="12" height="72" fill="#5CC99F" />
            <circle cx="154" cy="498" r="18" fill="#7CE0B8" />
            <circle cx="184" cy="494" r="18" fill="#6BD490" />
            <circle cx="170" cy="472" r="16" fill="#8EEBC6" />
          </g>
          <g className="animate-leaf-sway">
            <rect x="1152" y="556" width="48" height="62" rx="6" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.6" />
            <rect x="1170" y="484" width="12" height="72" fill="#5CC99F" />
            <circle cx="1158" cy="496" r="18" fill="#6BD490" />
            <circle cx="1188" cy="498" r="17" fill="#7CE0B8" />
            <circle cx="1174" cy="474" r="15" fill="#FF9FCB" />
          </g>
        </g>
      }
    />
  );
};
