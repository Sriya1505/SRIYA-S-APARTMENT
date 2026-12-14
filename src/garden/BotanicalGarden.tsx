import React from 'react';
import { useCharacterState } from '../character/CharacterStateManager';
import { useApartment } from '../context/ApartmentContext';
import { ROOM_SEAT_ANCHORS } from '../engine/seatingSystem';
import { RoomShell } from '../components/engine/RoomShell';
import { SkyWindowSprite } from '../components/engine/SkyWindowSprite';
import {
  GARDEN_LIGHTING_PRESETS,
  GardenModalTab,
  useBotanicalGarden,
} from './GardeningInteractionSystem';
import { EDIBLE_CROPS, FLOWER_SPECIES } from './PlantGrowthSystem';

/**
 * Sriya's Magical Luxury Botanical Garden & Pinterest-Inspired Greenhouse.
 * Curved stone paths, cherry blossom trees, animated marble fountain & lily-pad pond,
 * 15 flower species, Glass Greenhouse, raised organic fruit/veg beds, Florist Studio,
 * white garden swing, pink sofa reading nook, butterflies/bees/songbirds (NO pets!),
 * twinkling fairy lights & "WHERE FLOWERS BLOOM, SO DOES HAPPINESS ♡".
 */
export const BotanicalGarden: React.FC = () => {
  const {
    state,
    sitOnSeat,
    moveCharacterTo,
    setActivePanel,
    setTooltip,
    pushToast,
  } = useApartment();
  const { playTransientAnim } = useCharacterState();
  const { garden, setActiveTab, updateGardenStyle } = useBotanicalGarden();

  const lightingMeta =
    GARDEN_LIGHTING_PRESETS.find((l) => l.id === garden.lightingPreset) ??
    GARDEN_LIGHTING_PRESETS[1];
  const isEveningOrNight =
    state.timeOfDay === 'night' ||
    state.timeOfDay === 'evening' ||
    lightingMeta.firefliesOn;

  const fountainBase =
    garden.fountainStyle === 'rose-quartz'
      ? '#FFD6E8'
      : garden.fountainStyle === 'sky-ceramic'
      ? '#D9EEFF'
      : '#FFFDF9';
  const stoneColor =
    garden.pathwayStyle === 'rose-brick'
      ? '#FFD9E8'
      : garden.pathwayStyle === 'curved-stone'
      ? '#FFF8EE'
      : '#F5E9FF';

  const openGardenHub = (tab: GardenModalTab, x?: number, y?: number, status?: string) => {
    if (x !== undefined && y !== undefined) {
      moveCharacterTo(x, y, 'watering', status ?? 'Tending Sriya’s Botanical Paradise 🌸');
    }
    playTransientAnim('WATERING', 1100);
    setActiveTab(tab);
    setActivePanel('garden-hub');
  };

  return (
    <RoomShell
      floorPattern="garden"
      ambientDim={garden.lightingPreset === 'midnight-magic'}
      behindCharacter={
        <g className="pixel-crisp">
          {/* ================= 1. PANORAMIC CONSERVATORY GLASS WINDOWS & VINES ================= */}
          {[
            { x: 136, w: 344, clip: 'botanicalWinL' },
            { x: 518, w: 404, clip: 'botanicalWinC' },
            { x: 960, w: 344, clip: 'botanicalWinR' },
          ].map((win) => (
            <g key={win.clip}>
              <SkyWindowSprite
                x={win.x}
                y={82}
                width={win.w}
                height={346}
                timeOfDay={state.timeOfDay}
                weather={state.weather}
                curtainsOpen={true}
                clipId={win.clip}
              />
              {/* Elegant White Conservatory Mullions */}
              <rect x={win.x} y="82" width={win.w} height="346" fill="none" stroke="#FFFDF9" strokeWidth="8" rx="10" />
              <line x1={win.x + win.w / 2} y1="84" x2={win.x + win.w / 2} y2="426" stroke="#FFFDF9" strokeWidth="5" />
              <line x1={win.x} y1="226" x2={win.x + win.w} y2="226" stroke="#FFFDF9" strokeWidth="4" />
              {/* Climbing Bougainvillea & Ivy Vines Framing Glass */}
              <path
                d={`M ${win.x + 8} 102 Q ${win.x + 48} 136 ${win.x + 18} 206`}
                fill="none"
                stroke="#5CC99F"
                strokeWidth="4"
              />
              <circle cx={win.x + 28} cy="126" r="7" fill="#FF6FAD" />
              <circle cx={win.x + 18} cy="166" r="6" fill="#FF9FCB" />
              <circle cx={win.x + win.w - 24} cy="122" r="7" fill="#EC4899" />
              {/* Hanging Flower Basket inside each Conservatory Arch */}
              <g transform={`translate(${win.x + win.w / 2 - 22}, 94)`} className="animate-leaf-sway">
                <line x1="22" y1="-12" x2="22" y2="14" stroke="#E8C58E" strokeWidth="2" />
                <path d="M 4 14 L 40 14 L 34 34 L 10 34 Z" fill="#F4DFC8" stroke="#303B60" strokeWidth="1.5" />
                <circle cx="12" cy="12" r="7" fill="#7CE0B8" />
                <circle cx="22" cy="8" r="8" fill="#FF9FCB" />
                <circle cx="32" cy="12" r="7" fill="#CDBBFF" />
              </g>
            </g>
          ))}

          {/* ================= 2. MAGICAL HANGING FAIRY LIGHTS & GARDEN SIGN ================= */}
          {garden.fairyLightsOn && (
            <g>
              <path
                d="M 116 74 Q 360 116 720 74 Q 1080 116 1324 74"
                fill="none"
                stroke="#E8C58E"
                strokeWidth="2"
              />
              {[180, 260, 340, 420, 500, 580, 660, 740, 820, 900, 980, 1060, 1140, 1220].map(
                (fx, i) => (
                  <g key={fx} className="animate-twinkle">
                    <circle cx={fx} cy={i % 2 === 0 ? 88 : 96} r="7" fill="#FFE699" opacity="0.3" />
                    <circle cx={fx} cy={i % 2 === 0 ? 88 : 96} r="3" fill={i % 2 === 0 ? '#FFF6CC' : '#FFD1E6'} />
                  </g>
                )
              )}
            </g>
          )}

          {/* Sign: "WHERE FLOWERS BLOOM, SO DOES HAPPINESS ♡" */}
          <g
            transform="translate(476, 44)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openGardenHub('ambience')}
            onMouseEnter={() =>
              setTooltip({
                title: 'Garden Atmosphere & Lighting Presets',
                hint: 'Click to change lighting presets, fountain design & pathways ✨',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="0" y="0" width="488" height="36" rx="12" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="2.5" />
            <rect x="5" y="5" width="478" height="26" rx="8" fill="#FFF0F7" />
            <text
              x="244"
              y="22"
              textAnchor="middle"
              fill="#303B60"
              fontFamily="'Silkscreen', monospace"
              fontSize="9.5"
              fontWeight="bold"
            >
              WHERE FLOWERS BLOOM, SO DOES HAPPINESS ♡
            </text>
          </g>

          {/* ================= 3. LANDSCAPED GRASS, CURVED STONE PATHS, BRIDGE & POND ================= */}
          {/* Lush Emerald Hedges Lining Back Wall */}
          <rect x="102" y="576" width="1236" height="46" rx="14" fill="#68CFA2" stroke="#3E9A74" strokeWidth="2" />
          {/* Curved Stone Walking Path Sweeping Through the Entire Garden */}
          <path
            d="M 120 712 Q 410 660 720 742 Q 1030 820 1320 704"
            fill="none"
            stroke={stoneColor}
            strokeWidth="54"
            strokeLinecap="round"
            opacity="0.72"
          />
          {/* Pastel Stepping Stones & Flower Pathway Lights */}
          {[220, 310, 410, 515, 620, 720, 825, 930, 1035, 1135, 1225].map((sx, i) => (
            <g key={sx}>
              <ellipse
                cx={sx}
                cy={710 + Math.sin(i * 0.7) * 34}
                rx="22"
                ry="11"
                fill={stoneColor}
                stroke="#D8C3E8"
                strokeWidth="1.5"
              />
              {i % 2 === 0 && (
                <circle
                  cx={sx}
                  cy={684 + Math.sin(i * 0.7) * 30}
                  r="4.5"
                  fill={isEveningOrNight ? '#FFE699' : '#FF9FCB'}
                />
              )}
            </g>
          ))}

          {/* Sparkling Lily-Pad Pond & Cute Wooden Arch Bridge (Lower-Left Meadow) */}
          <g transform="translate(260, 756)">
            <ellipse cx="96" cy="46" rx="112" ry="38" fill="#8CD4FF" stroke="#FFFDF9" strokeWidth="3" />
            <ellipse cx="96" cy="44" rx="92" ry="26" fill="#A8E2FF" opacity="0.7" />
            {/* Floating Lily Pads & Lotus Flower */}
            <circle cx="52" cy="48" r="10" fill="#5CC99F" />
            <circle cx="142" cy="42" r="9" fill="#6BD490" />
            <circle cx="142" cy="39" r="4" fill="#FF9FCB" />
            {/* Small Arched Pastel Wooden Bridge */}
            <path d="M 64 26 Q 96 6 128 26 L 128 60 Q 96 42 64 60 Z" fill="#F2D2B4" stroke="#8C6245" strokeWidth="2" />
          </g>

          {/* ================= 4. BLOOMING CHERRY BLOSSOM TREES (LEFT & RIGHT) ================= */}
          {[
            { x: 120, y: 248 },
            { x: 1214, y: 248 },
          ].map((tr, i) => (
            <g key={i} transform={`translate(${tr.x}, ${tr.y})`} className="animate-leaf-sway">
              <rect x="44" y="138" width="20" height="200" rx="6" fill="#8E6352" stroke="#303B60" strokeWidth="2" />
              <circle cx="54" cy="96" r="56" fill="#FFB8DC" />
              <circle cx="24" cy="116" r="42" fill="#FF9FCB" />
              <circle cx="84" cy="116" r="42" fill="#FFD1E8" />
              <circle cx="54" cy="64" r="38" fill="#FFE6F2" />
            </g>
          ))}

          {/* ================= 5. GLASS GREENHOUSE CABINET (x: 162..326) ================= */}
          <g
            transform="translate(162, 366)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openGardenHub('greenhouse', 246, 656, 'Caring for plants in the Glass Greenhouse 🪴')}
            onMouseEnter={() =>
              setTooltip({
                title: 'Glass Greenhouse & 11 Indoor Plants',
                hint: 'Click to water, mist & repot Monstera, Pothos, Succulents & more 🪴',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <polygon points="0,42 82,0 164,42" fill="#EBF6FF" stroke="#FFFDF9" strokeWidth="3" />
            <rect x="0" y="42" width="164" height="202" rx="6" fill="#EBF6FF" opacity="0.88" stroke="#FFFDF9" strokeWidth="4" />
            {[102, 162].map((sy) => (
              <line key={sy} x1="8" y1={sy} x2="156" y2={sy} stroke="#E8C58E" strokeWidth="4" />
            ))}
            {/* Potted Monstera, Pothos, Succulents & Propagation Jars inside */}
            {[28, 72, 116].map((px, idx) => (
              <g key={px}>
                <rect x={px} y="76" width="24" height="24" rx="5" fill={idx === 0 ? '#FF9FCB' : idx === 1 ? '#E08E6D' : '#CDBBFF'} stroke="#303B60" strokeWidth="1.4" />
                <circle cx={px + 12} cy="68" r="12" fill="#5CC99F" />
                <rect x={px} y="136" width="24" height="24" rx="5" fill={idx === 1 ? '#A8D8FF' : '#FFF8F5'} stroke="#303B60" strokeWidth="1.4" />
                <circle cx={px + 12} cy="128" r="11" fill="#7CE0B8" />
                <rect x={px} y="196" width="24" height="24" rx="5" fill="#E08E6D" stroke="#303B60" strokeWidth="1.4" />
                <circle cx={px + 12} cy="188" r="12" fill="#34D399" />
              </g>
            ))}
          </g>

          {/* ================= 6. GRAND CIRCULAR PASTEL MARBLE FOUNTAIN (CENTER FOCAL POINT) ================= */}
          <g
            transform="translate(588, 434)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openGardenHub('ambience', 720, 668, 'Relaxing beside the pastel marble fountain ⛲')}
            onMouseEnter={() =>
              setTooltip({
                title: 'Grand Pastel Marble Fountain & Floating Petals',
                hint: 'Click to customize fountain design & lighting ✨',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Circular Outer Marble Basin */}
            <ellipse cx="132" cy="146" rx="124" ry="44" fill={fountainBase} stroke="#E8C58E" strokeWidth="3.5" />
            <ellipse cx="132" cy="142" rx="108" ry="34" fill="#8CD4FF" />
            <ellipse cx="132" cy="142" rx="92" ry="24" fill="#BAE6FD" className="animate-pulse" />
            {/* Pedestal & Upper Tier Bowl */}
            <rect x="114" y="56" width="36" height="82" rx="8" fill={fountainBase} stroke="#E8C58E" strokeWidth="2.2" />
            <ellipse cx="132" cy="68" rx="56" ry="18" fill={fountainBase} stroke="#E8C58E" strokeWidth="2.5" />
            <ellipse cx="132" cy="66" rx="46" ry="12" fill="#A8E2FF" />
            {/* Animated Flowing Water Streams & Floating Pink Petals */}
            <path d="M 132 22 Q 108 32 96 66 M 132 22 Q 156 32 168 66" fill="none" stroke="#E0F2FE" strokeWidth="4" className="animate-pulse" />
            <path d="M 86 72 Q 74 106 68 136 M 178 72 Q 190 106 196 136" fill="none" stroke="#FFFFFF" strokeWidth="3.5" opacity="0.85" />
            <circle cx="88" cy="148" r="5" fill="#FF9FCB" />
            <circle cx="176" cy="138" r="4.5" fill="#FFB8DC" />
            <circle cx="114" cy="156" r="8" fill="#5CC99F" />
          </g>

          {/* ================= 7. LUSH FLOWER BEDS (LEFT & RIGHT OF FOUNTAIN) ================= */}
          <g
            transform="translate(346, 514)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openGardenHub('flowers', 456, 654, 'Tending Sriya’s 15-species Flower Paradise 🌸')}
            onMouseEnter={() =>
              setTooltip({
                title: 'Pastel Flower Paradise Beds (15 Species)',
                hint: 'Click to plant, water, fertilize, prune & pick flowers 🌸',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="0" y="52" width="222" height="52" rx="14" fill="#A67C68" stroke="#FFFDF9" strokeWidth="3" />
            <rect x="8" y="58" width="206" height="38" rx="10" fill="#7D5A4B" />
            {garden.flowerSlots.slice(0, 5).map((slot, idx) => {
              const sp = FLOWER_SPECIES.find((f) => f.id === slot.speciesId) ?? FLOWER_SPECIES[0];
              const fx = 28 + idx * 40;
              return (
                <g key={slot.slotId} className="animate-leaf-sway">
                  <line x1={fx} y1="74" x2={fx} y2="34" stroke="#5CC99F" strokeWidth="4" />
                  <circle cx={fx} cy="30" r={slot.growth >= 90 ? 14 : 9} fill={sp.petalColor} stroke="#303B60" strokeWidth="1.4" />
                  <circle cx={fx} cy="30" r="4" fill={sp.accentColor} />
                </g>
              );
            })}
          </g>

          {/* ================= 8. RAISED ORGANIC FRUIT & VEGETABLE GARDEN BEDS ================= */}
          <g
            transform="translate(866, 514)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openGardenHub('edibles', 974, 654, 'Harvesting fresh organic veggies & fruits 🍓')}
            onMouseEnter={() =>
              setTooltip({
                title: 'Raised Fruit & Vegetable Beds (Synced to Kitchen!)',
                hint: 'Click to plant, water & harvest tomatoes, strawberries, mint & lemons 🍓',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="0" y="52" width="222" height="52" rx="14" fill="#D4A373" stroke="#FFFDF9" strokeWidth="3" />
            <rect x="8" y="58" width="206" height="38" rx="10" fill="#78533D" />
            {garden.edibleSlots.slice(0, 5).map((slot, idx) => {
              const crop = EDIBLE_CROPS.find((c) => c.id === slot.speciesId) ?? EDIBLE_CROPS[0];
              const cx = 28 + idx * 40;
              return (
                <g key={slot.slotId}>
                  <circle cx={cx} cy="52" r="14" fill="#4ADE80" />
                  <circle cx={cx - 4} cy="48" r="5" fill={crop.color} />
                  <circle cx={cx + 5} cy="54" r="5" fill={crop.color} />
                </g>
              );
            })}
          </g>

          {/* ================= 9. FLOWER ARRANGEMENT STUDIO WORKTABLE (FOREGROUND RIGHT) ================= */}
          <g
            transform="translate(888, 728)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openGardenHub('florist', 964, 712, 'Arranging a pastel flower bouquet 💐')}
            onMouseEnter={() =>
              setTooltip({
                title: `Florist Bouquet Studio (${garden.savedBouquets.length} bouquets crafted)`,
                hint: 'Click to arrange & save custom flower bouquets 💐',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="0" y="34" width="152" height="44" rx="8" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="2.2" />
            <rect x="-4" y="24" width="160" height="14" rx="5" fill="#FFE6F2" stroke="#FF9FCB" strokeWidth="1.8" />
            {/* Displayed Bouquet Vase */}
            <rect x="64" y="2" width="24" height="24" rx="6" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.4" />
            <circle cx="68" cy="-4" r="8" fill="#FF9FCB" />
            <circle cx="78" cy="-8" r="9" fill="#FFF8F5" stroke="#FF6FAD" strokeWidth="1.2" />
            <circle cx="86" cy="-2" r="7" fill="#CDBBFF" />
            {/* Ribbons & Flower Basket */}
            <rect x="16" y="8" width="28" height="18" rx="4" fill="#F4DFC8" stroke="#303B60" strokeWidth="1.3" />
            <circle cx="122" cy="14" r="7" fill="#FF6FAD" />
          </g>

          {/* ================= 10. COZY SEATING: WHITE GARDEN SWING + PINK SOFA READING NOOK ================= */}
          {/* White Garden Swing (Left) */}
          <g
            transform="translate(184, 530)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              const sw = ROOM_SEAT_ANCHORS.garden?.[0];
              if (sw) sitOnSeat(sw);
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'White Pastel Garden Swing',
                hint: 'Click to sit & gently swing among the cherry blossoms 🌸',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <line x1="20" y1="0" x2="20" y2="86" stroke="#FFFDF9" strokeWidth="5" />
            <line x1="124" y1="0" x2="124" y2="86" stroke="#FFFDF9" strokeWidth="5" />
            <rect x="14" y="0" width="116" height="8" rx="4" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1.5" />
            <rect x="26" y="42" width="92" height="32" rx="10" fill="#FFE6F2" stroke="#303B60" strokeWidth="2" />
            <rect x="36" y="48" width="22" height="18" rx="5" fill="#A8D8FF" />
            <rect x="84" y="48" width="22" height="18" rx="5" fill="#CDBBFF" />
          </g>

          {/* Pink Outdoor Sofa & Garden Reading Corner (Right) */}
          <g
            transform="translate(1096, 536)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              const sofa = ROOM_SEAT_ANCHORS.garden?.[1];
              if (sofa) sitOnSeat(sofa);
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Pink Garden Sofa & Reading Corner',
                hint: 'Click to sit, read & sip tea in the botanical garden 📖',
                accent: 'lavender',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="0" y="18" width="126" height="62" rx="14" fill="#FF9FCB" stroke="#303B60" strokeWidth="2.2" />
            <rect x="14" y="28" width="98" height="36" rx="8" fill="#FFE6F2" />
            <rect x="22" y="38" width="24" height="18" rx="6" fill="#FFF8F5" />
            <rect x="80" y="38" width="24" height="18" rx="6" fill="#CDBBFF" />
          </g>

          {/* ================= 11. ENVIRONMENTAL WILDLIFE: BUTTERFLIES, BEES, SONGBIRDS & FIREFLIES (NO PETS!) ================= */}
          {/* Wooden Birdhouse & Songbird */}
          <g
            transform="translate(1062, 342)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              updateGardenStyle({ birdFeederFilled: true });
              pushToast('🐦', 'Refilled the garden bird feeder — songbirds chirp happily!');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Pastel Birdhouse & Songbirds (Ambient Wildlife)',
                hint: 'Click to refill birdseed for visiting garden birds 🐦',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="18" y="34" width="6" height="64" fill="#D4A373" />
            <polygon points="4,22 21,6 38,22" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.5" />
            <rect x="8" y="22" width="26" height="22" rx="4" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.5" />
            <circle cx="21" cy="31" r="5" fill="#303B60" />
            {/* Tiny Blue Songbird Perched on Roof */}
            <ellipse cx="32" cy="10" rx="7" ry="5" fill="#75BDF5" />
            <polygon points="38,9 43,11 38,13" fill="#FACC15" />
          </g>

          {/* Fluttering Butterflies & Bees */}
          {[
            { x: 432, y: 468, c: '#FF9FCB' },
            { x: 644, y: 396, c: '#A8D8FF' },
            { x: 966, y: 454, c: '#FDE047' },
          ].map((bf, i) => (
            <g key={i} transform={`translate(${bf.x}, ${bf.y})`} className="animate-bounce">
              <ellipse cx="-5" cy="0" rx="5" ry="3.5" fill={bf.c} />
              <ellipse cx="5" cy="0" rx="5" ry="3.5" fill={bf.c} />
              <rect x="-1" y="-3" width="2" height="6" fill="#303B60" />
            </g>
          ))}

          {/* Subtle Glowing Fireflies During Evening/Night */}
          {isEveningOrNight && (
            <g>
              {[312, 498, 668, 844, 1024, 1188].map((fx, i) => (
                <g key={fx} className="animate-twinkle">
                  <circle cx={fx} cy={460 + (i % 3) * 62} r="7" fill="#FEF08A" opacity="0.28" />
                  <circle cx={fx} cy={460 + (i % 3) * 62} r="2.8" fill="#FEF9C3" />
                </g>
              ))}
            </g>
          )}

          {/* Garden Lighting Atmosphere Tint */}
          {lightingMeta.tint !== 'transparent' && (
            <rect
              x="0"
              y="0"
              width="1440"
              height="900"
              fill={lightingMeta.tint}
              style={{ pointerEvents: 'none' }}
            />
          )}
        </g>
      }
    />
  );
};
