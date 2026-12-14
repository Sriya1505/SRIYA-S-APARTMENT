import React from 'react';
import { TimeOfDay, TooltipPayload, WeatherMode } from '../types/apartment';
import { getRoomPalette } from '../components/engine/EnvironmentDefs';
import { SkyWindowSprite } from '../components/engine/SkyWindowSprite';
import {
  COMFORTER_SWATCHES,
  CURTAIN_SWATCHES,
  GUEST_DRINK_MENU,
  PILLOW_SWATCHES,
  RUG_SWATCHES,
  SHEET_SWATCHES,
  useGuestBedroom,
} from './GuestBedroomContext';

interface GuestBedroomFurnitureProps {
  timeOfDay: TimeOfDay;
  weather: WeatherMode;
  showHotspots: boolean;
  isSriyaSleeping: boolean;
  onHover: (tip: TooltipPayload | null) => void;
  onOpenBedModal: () => void;
  onOpenWardrobeModal: () => void;
  onOpenVanity: () => void;
  onOpenHospitalityModal: () => void;
  onOpenHostingModal: () => void;
  onOpenTv: () => void;
  onOpenMusic: () => void;
  onOpenBooks: () => void;
  onSitReadingChair: () => void;
  onToggleChandelier: () => void;
  onToggleBedsideLamps: () => void;
  onToggleFairyLights: () => void;
  onToggleCurtains: () => void;
}

export const GuestBedroomFurniture: React.FC<GuestBedroomFurnitureProps> = ({
  timeOfDay,
  weather,
  showHotspots,
  isSriyaSleeping,
  onHover,
  onOpenBedModal,
  onOpenWardrobeModal,
  onOpenVanity,
  onOpenHostingModal,
  onOpenTv,
  onOpenMusic,
  onOpenBooks,
  onSitReadingChair,
  onToggleChandelier,
  onToggleBedsideLamps,
  onToggleFairyLights,
  onToggleCurtains,
}) => {
  const { guestState, activeGuestProfile } = useGuestBedroom();
  const pal = getRoomPalette(timeOfDay);

  const sheet = SHEET_SWATCHES[guestState.sheetColor];
  const comforter = COMFORTER_SWATCHES[guestState.comforterColor];
  const pillow = PILLOW_SWATCHES[guestState.pillowColor];
  const curtain = CURTAIN_SWATCHES[guestState.curtainColor];
  const rug = RUG_SWATCHES[guestState.rugColor];

  const isNight = pal.isNight;
  const isEvening = timeOfDay === 'evening';

  const now = new Date();
  const hourAngle = ((now.getHours() % 12) + now.getMinutes() / 60) * 30;
  const minAngle = now.getMinutes() * 6;

  const hangingItems = guestState.wardrobeItems.filter((i) => i.type === 'hanging');
  const foldedItems = guestState.wardrobeItems.filter((i) => i.type === 'folded');

  const guestActivity = guestState.hostedGuest?.activity ?? null;

  return (
    <g className="pixel-crisp">
      {/* ============================================================
          1. BOUTIQUE LUXURY WALLPAPER, WAINSCOTING & CEILING MOLDING
         ============================================================ */}
      <defs>
        <pattern
          id="guestBoutiqueWallpaper"
          width="36"
          height="36"
          patternUnits="userSpaceOnUse"
        >
          <rect
            width="36"
            height="36"
            fill={isNight ? '#2B3052' : isEvening ? '#FBEAF2' : '#FFF6F9'}
          />
          <rect
            x="0"
            y="0"
            width="18"
            height="36"
            fill={isNight ? '#31375E' : isEvening ? '#F7E1EC' : '#FFF0F6'}
            opacity="0.72"
          />
          {/* Subtle diamond damask motif */}
          <polygon
            points="18,12 22,18 18,24 14,18"
            fill={isNight ? '#5C659A' : '#F3C7DA'}
            opacity="0.32"
          />
          <circle
            cx="18"
            cy="18"
            r="1.5"
            fill={isNight ? '#CDBBFF' : '#FFE4F0'}
            opacity="0.6"
          />
        </pattern>
        <radialGradient id="guestChandelierGlow" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#FFF5D6" stopOpacity={isNight ? '0.42' : '0.26'} />
          <stop offset="55%" stopColor="#FFD9EA" stopOpacity={isNight ? '0.18' : '0.1'} />
          <stop offset="100%" stopColor="#FFD9EA" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="guestLampGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE9BD" stopOpacity={isNight ? '0.68' : '0.35'} />
          <stop offset="65%" stopColor="#FFC7DF" stopOpacity={isNight ? '0.22' : '0.1'} />
          <stop offset="100%" stopColor="#FFC7DF" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Main Boutique Wall Fill */}
      <rect x="64" y="48" width="1312" height="568" fill="url(#guestBoutiqueWallpaper)" />
      {/* Crown Molding */}
      <rect x="64" y="48" width="1312" height="16" fill={isNight ? '#3E4670' : '#FFFBF7'} />
      <rect x="64" y="64" width="1312" height="4" fill={isNight ? '#5A6496' : '#EED5E0'} />
      {/* Luxury Cream Wainscoting Panels */}
      <rect x="64" y="446" width="1312" height="170" fill={isNight ? '#262C4B' : '#FFF9F5'} />
      <rect x="64" y="444" width="1312" height="6" fill={isNight ? '#555E90' : '#EAD4DF'} />
      {[104, 294, 484, 674, 864, 1054, 1220].map((px) => (
        <rect
          key={px}
          x={px}
          y={462}
          width={142}
          height={130}
          rx={4}
          fill="none"
          stroke={isNight ? '#3D4674' : '#F0DCE6'}
          strokeWidth="2.5"
        />
      ))}
      {/* Baseboard */}
      <rect x="64" y="606" width="1312" height="12" fill={isNight ? '#3B436E' : '#F3E3EC'} />

      {/* ============================================================
          2. DRAPED TWINKLING FAIRY LIGHTS
         ============================================================ */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onToggleFairyLights}
        onMouseEnter={() =>
          onHover({
            title: 'Boutique Fairy Lights',
            hint: `Currently ${guestState.fairyLightsOn ? 'ON ✨' : 'OFF'} — Click to toggle`,
            accent: 'lavender',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        <path
          d="M 110 74 Q 290 124 470 76 Q 720 132 970 76 Q 1150 124 1330 74"
          fill="none"
          stroke={isNight ? '#6E77AD' : '#D5BDD0'}
          strokeWidth="2"
        />
        {[
          [165, 92],
          [235, 102],
          [305, 102],
          [385, 92],
          [535, 96],
          [620, 108],
          [720, 112],
          [820, 108],
          [905, 96],
          [1040, 92],
          [1120, 102],
          [1200, 102],
          [1275, 92],
        ].map(([bx, by], idx) => (
          <g key={`fairy-${idx}`}>
            {guestState.fairyLightsOn && (
              <circle
                cx={bx}
                cy={by}
                r={isNight ? 13 : 9}
                fill={idx % 2 === 0 ? '#FFE8A3' : '#FFC5E1'}
                opacity={isNight ? 0.35 : 0.25}
              />
            )}
            <circle
              cx={bx}
              cy={by}
              r={3.5}
              fill={
                guestState.fairyLightsOn
                  ? idx % 3 === 0
                    ? '#FFF2B2'
                    : idx % 3 === 1
                    ? '#FFB8DA'
                    : '#C9E7FF'
                  : '#9DA4C4'
              }
            />
          </g>
        ))}
      </g>

      {/* ============================================================
          3. CEILING CRYSTAL CHANDELIER (CLICKABLE)
         ============================================================ */}
      {guestState.chandelierOn && (
        <ellipse cx="720" cy="240" rx="440" ry="200" fill="url(#guestChandelierGlow)" pointerEvents="none" />
      )}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onToggleChandelier}
        onMouseEnter={() =>
          onHover({
            title: 'Crystal Chandelier',
            hint: `Warm ambient glow ${guestState.chandelierOn ? 'ON ✨' : 'OFF'} — Click to toggle`,
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        <rect x="716" y="48" width="8" height="28" fill="#E9C79B" />
        <ellipse cx="720" cy="52" rx="18" ry="6" fill="#F4D8B0" />
        {/* Chandelier Arms */}
        <path d="M 656 100 Q 688 122 720 82 Q 752 122 784 100" fill="none" stroke="#E9C79B" strokeWidth="4" />
        <path d="M 684 104 Q 702 126 720 88 Q 738 126 756 104" fill="none" stroke="#F4D8B0" strokeWidth="3" />
        {/* Crystal Droplets */}
        {[662, 690, 720, 750, 778].map((cx, i) => (
          <g key={`crys-${i}`}>
            <rect x={cx - 4} y={i === 2 ? 96 : 86} width="8" height="14" rx="2" fill="#FFFDF9" />
            <circle
              cx={cx}
              cy={i === 2 ? 92 : 82}
              r={guestState.chandelierOn ? 6 : 4}
              fill={guestState.chandelierOn ? '#FFF3BD' : '#CBD3E6'}
            />
            <polygon
              points={`${cx},${i === 2 ? 128 : 118} ${cx - 5},${i === 2 ? 116 : 108} ${cx + 5},${i === 2 ? 116 : 108}`}
              fill={guestState.chandelierOn ? '#E3F4FF' : '#B9C4DF'}
              opacity="0.92"
            />
          </g>
        ))}
      </g>

      {/* ============================================================
          4. TWIN GRAND WINDOWS WITH SWAYING PASTEL CURTAINS
         ============================================================ */}
      {/* Left Grand Window (above Vanity & Left Bedside) */}
      <g>
        <SkyWindowSprite
          x={344}
          y={114}
          width={172}
          height={210}
          timeOfDay={timeOfDay}
          weather={weather}
          curtainsOpen={guestState.curtainsOpen}
          onToggleCurtains={onToggleCurtains}
          onHover={onHover}
          clipId="guestWindowLeftClip"
        />
        {/* Luxury Curtain Rod & Draped Sheer Panels */}
        <rect x="330" y="106" width="200" height="7" rx="3" fill="#E6C39A" />
        <circle cx="330" cy="109.5" r="6" fill="#F3D9B5" />
        <circle cx="530" cy="109.5" r="6" fill="#F3D9B5" />
        {guestState.curtainsOpen ? (
          <>
            <path d="M 336 112 L 372 112 L 364 334 L 334 334 Z" fill={curtain.main} opacity="0.92" />
            <path d="M 346 112 L 354 112 L 350 334 L 342 334 Z" fill={curtain.fold} opacity="0.7" />
            <path d="M 488 112 L 524 112 L 526 334 L 496 334 Z" fill={curtain.main} opacity="0.92" />
            <path d="M 504 112 L 512 112 L 514 334 L 506 334 Z" fill={curtain.fold} opacity="0.7" />
          </>
        ) : (
          <>
            <rect x="336" y="112" width="94" height="222" fill={curtain.main} opacity="0.94" />
            <rect x="430" y="112" width="94" height="222" fill={curtain.main} opacity="0.94" />
            {[354, 386, 414, 446, 476, 504].map((fx) => (
              <rect key={fx} x={fx} y={112} width="6" height="222" fill={curtain.fold} opacity="0.55" />
            ))}
          </>
        )}
      </g>

      {/* Right Grand Window (above Reading Corner & Console) */}
      <g>
        <SkyWindowSprite
          x={1084}
          y={114}
          width={204}
          height={210}
          timeOfDay={timeOfDay}
          weather={weather}
          curtainsOpen={guestState.curtainsOpen}
          onToggleCurtains={onToggleCurtains}
          onHover={onHover}
          clipId="guestWindowRightClip"
        />
        <rect x="1070" y="106" width="232" height="7" rx="3" fill="#E6C39A" />
        <circle cx="1070" cy="109.5" r="6" fill="#F3D9B5" />
        <circle cx="1302" cy="109.5" r="6" fill="#F3D9B5" />
        {guestState.curtainsOpen ? (
          <>
            <path d="M 1076 112 L 1114 112 L 1106 334 L 1074 334 Z" fill={curtain.main} opacity="0.92" />
            <path d="M 1086 112 L 1094 112 L 1090 334 L 1082 334 Z" fill={curtain.fold} opacity="0.7" />
            <path d="M 1258 112 L 1296 112 L 1298 334 L 1266 334 Z" fill={curtain.main} opacity="0.92" />
            <path d="M 1274 112 L 1282 112 L 1284 334 L 1276 334 Z" fill={curtain.fold} opacity="0.7" />
          </>
        ) : (
          <>
            <rect x="1076" y="112" width="110" height="222" fill={curtain.main} opacity="0.94" />
            <rect x="1186" y="112" width="110" height="222" fill={curtain.main} opacity="0.94" />
            {[1096, 1130, 1164, 1206, 1240, 1274].map((fx) => (
              <rect key={fx} x={fx} y={112} width="6" height="222" fill={curtain.fold} opacity="0.55" />
            ))}
          </>
        )}
      </g>

      {/* ============================================================
          5. DECORATIVE FRAMED BOUTIQUE WALL ART & LIVE WALL CLOCK
         ============================================================ */}
      {/* Framed Pastel Floral Triptych above King Bed */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onOpenHostingModal}
        onMouseEnter={() =>
          onHover({
            title: 'Boutique Gallery Art & Suite Controls',
            hint: 'Click to customize room ambience, decor & optional guest hosting ✨',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Left Canvas */}
        <rect x="572" y="156" width="82" height="106" rx="4" fill="#E8C6A0" />
        <rect x="578" y="162" width="70" height="94" fill="#FFF9F6" />
        <circle cx="613" cy="202" r="22" fill="#FFD3E7" opacity="0.8" />
        <circle cx="621" cy="218" r="14" fill="#CDBBFF" opacity="0.75" />
        <path d="M 606 238 Q 614 212 620 192" stroke="#7EBA9B" strokeWidth="3" fill="none" />
        {/* Center Statement Canvas */}
        <rect x="668" y="142" width="104" height="126" rx="4" fill="#E8C6A0" />
        <rect x="674" y="148" width="92" height="114" fill="#FFF8F5" />
        <rect x="682" y="156" width="76" height="58" fill="#D9EEFF" />
        <circle cx="720" cy="186" r="16" fill="#FFE6F2" />
        <path d="M 682 214 Q 720 194 758 214 L 758 254 L 682 254 Z" fill="#FFAED2" opacity="0.65" />
        <path d="M 682 232 Q 720 214 758 232 L 758 254 L 682 254 Z" fill="#CDBBFF" opacity="0.75" />
        {/* Right Canvas */}
        <rect x="786" y="156" width="82" height="106" rx="4" fill="#E8C6A0" />
        <rect x="792" y="162" width="70" height="94" fill="#FFF9F6" />
        <circle cx="827" cy="206" r="20" fill="#A8D8FF" opacity="0.7" />
        <circle cx="818" cy="196" r="13" fill="#FFAED2" opacity="0.75" />
        <path d="M 822 238 Q 828 212 834 190" stroke="#7EBA9B" strokeWidth="3" fill="none" />
      </g>

      {/* Decorative Wall Clock between Bed & Entertainment Wall */}
      <g>
        <circle cx="998" cy="192" r="28" fill="#E8C6A0" />
        <circle cx="998" cy="192" r="23" fill="#FFFDF9" />
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
          <circle
            key={deg}
            cx={998 + Math.sin((deg * Math.PI) / 180) * 18}
            cy={192 - Math.cos((deg * Math.PI) / 180) * 18}
            r={deg % 90 === 0 ? 2 : 1}
            fill="#8D7A9C"
          />
        ))}
        <line
          x1="998"
          y1="192"
          x2={998 + Math.sin((hourAngle * Math.PI) / 180) * 11}
          y2={192 - Math.cos((hourAngle * Math.PI) / 180) * 11}
          stroke="#4A4268"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line
          x1="998"
          y1="192"
          x2={998 + Math.sin((minAngle * Math.PI) / 180) * 15}
          y2={192 - Math.cos((minAngle * Math.PI) / 180) * 15}
          stroke="#FF6FAD"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="998" cy="192" r="2.6" fill="#FF6FAD" />
      </g>

      {/* ============================================================
          6. LARGE FLUFFY PASTEL FLOOR RUG (CUSTOMIZABLE)
         ============================================================ */}
      <g>
        <rect x="444" y="640" width="552" height="148" rx="22" fill="#303B60" opacity="0.08" />
        <rect
          x="448"
          y="636"
          width="544"
          height="144"
          rx="20"
          fill={rug.outer}
          stroke={rug.border}
          strokeWidth="3"
        />
        <rect x="468" y="652" width="504" height="112" rx="14" fill={rug.inner} opacity="0.92" />
        {/* Soft woven rug fringe */}
        {[650, 668, 686, 704, 722, 740, 758].map((ry) => (
          <g key={`fringe-${ry}`}>
            <rect x="438" y={ry} width="10" height="4" rx="2" fill={rug.border} />
            <rect x="992" y={ry} width="10" height="4" rx="2" fill={rug.border} />
          </g>
        ))}
      </g>

      {/* ============================================================
          7. LEFT WALL: GUEST WARDROBE, MIRROR, LUGGAGE & LAUNDRY HAMPER
         ============================================================ */}
      <g
        transform="translate(56, 0)"
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onOpenWardrobeModal}
        onMouseEnter={() =>
          onHover({
            title: 'Guest Wardrobe & Luggage Storage',
            hint: `${guestState.wardrobeOpen ? 'Doors Open' : 'Doors Closed'} · ${guestState.wardrobeItems.length} garments`,
            accent: 'lavender',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Floor Shadow */}
        <rect x="122" y="608" width="204" height="14" rx="6" fill="#2A3052" opacity="0.14" />
        {/* Wardrobe Outer Cabinet */}
        <rect x="128" y="256" width="188" height="356" rx="6" fill={isNight ? '#3E4670' : '#FFF8F4'} stroke="#DFC4D4" strokeWidth="3" />
        {/* Crown Top */}
        <rect x="122" y="246" width="200" height="14" rx="4" fill={isNight ? '#4F598B' : '#F8E3EE'} />

        {guestState.wardrobeOpen ? (
          /* OPEN WARDROBE INTERIOR: Hanging rod + folded shelves + drawers */
          <g>
            <rect x="138" y="268" width="168" height="252" fill={isNight ? '#282F50' : '#F4E8F0'} />
            {/* Hanging Rail */}
            <rect x="142" y="288" width="84" height="4" fill="#D9B48F" />
            {hangingItems.slice(0, 4).map((item, idx) => (
              <g key={item.id} transform={`translate(${148 + idx * 19}, 292)`}>
                <path d="M 8 0 L 2 8 L 14 8 Z" fill="none" stroke="#C5A383" strokeWidth="1.5" />
                <rect x="1" y="8" width="14" height="62" rx="3" fill={item.color} stroke="#D8C2CE" strokeWidth="1" />
              </g>
            ))}
            {/* Folded Shelves (Right Side Inside) */}
            <rect x="230" y="268" width="4" height="252" fill="#E3CBD8" />
            {[320, 376, 432, 486].map((sy) => (
              <rect key={sy} x="234" y={sy} width="72" height="5" fill="#E3CBD8" />
            ))}
            {foldedItems.slice(0, 3).map((item, idx) => (
              <g key={item.id} transform={`translate(242, ${298 + idx * 56})`}>
                <rect x="0" y="8" width="54" height="14" rx="3" fill={item.color} stroke="#D8C2CE" strokeWidth="1" />
                <rect x="4" y="0" width="46" height="10" rx="3" fill={item.color} opacity="0.88" />
              </g>
            ))}
            {/* Open Swung Side Doors */}
            <rect x="114" y="264" width="14" height="260" rx="2" fill="#FFE8F3" stroke="#DFC4D4" strokeWidth="2" />
            <rect x="316" y="264" width="14" height="260" rx="2" fill="#FFE8F3" stroke="#DFC4D4" strokeWidth="2" />
          </g>
        ) : (
          /* CLOSED DOUBLE DOORS WITH FULL-LENGTH MIRROR */
          <g>
            {/* Left Door */}
            <rect x="136" y="268" width="84" height="252" rx="4" fill={isNight ? '#495282' : '#FFEBF4'} stroke="#DFC4D4" strokeWidth="2" />
            <rect x="146" y="280" width="64" height="228" rx="3" fill="none" stroke="#ECCEE0" strokeWidth="2" />
            <circle cx="210" cy="396" r="4.5" fill="#E6C298" />
            {/* Right Door with Built-in Full-Length Mirror */}
            <rect x="224" y="268" width="84" height="252" rx="4" fill={isNight ? '#495282' : '#FFF4F9'} stroke="#DFC4D4" strokeWidth="2" />
            <rect x="236" y="282" width="60" height="224" rx="6" fill="#DCF0FF" stroke="#E6C298" strokeWidth="2.5" />
            <path d="M 244 306 L 284 288 L 288 302 L 244 322 Z" fill="#FFFFFF" opacity="0.55" />
            <path d="M 244 360 L 288 338 L 288 348 L 244 370 Z" fill="#FFFFFF" opacity="0.35" />
            <circle cx="231" cy="396" r="4.5" fill="#E6C298" />
          </g>
        )}

        {/* Bottom Storage Drawers + Shoe Rack */}
        <rect x="136" y="526" width="172" height="36" rx="3" fill={isNight ? '#464F7D' : '#FFF2F8'} stroke="#DFC4D4" strokeWidth="2" />
        <rect x="204" y="541" width="36" height="6" rx="3" fill="#E6C298" />
        {/* Open Lower Shoe Shelf */}
        <rect x="136" y="568" width="172" height="38" rx="3" fill={isNight ? '#31385D' : '#F6EAF2'} />
        {/* Neat Pastel Guest Slippers & Heels */}
        <rect x="148" y="586" width="22" height="12" rx="4" fill="#FF9FCB" />
        <rect x="174" y="586" width="22" height="12" rx="4" fill="#FF9FCB" />
        <rect x="208" y="586" width="22" height="12" rx="4" fill="#A8D8FF" />
        <rect x="234" y="586" width="22" height="12" rx="4" fill="#A8D8FF" />
        <rect x="268" y="586" width="28" height="12" rx="4" fill="#FFF8F5" />

        {/* Pastel Luggage Suitcase & Wicker Laundry Basket next to Wardrobe */}
        <g transform="translate(132, 198)">
          {/* Stored Top-of-Wardrobe Carry-on Suitcase */}
          <rect x="10" y="16" width="66" height="34" rx="6" fill="#FF9FCB" stroke="#DF84AF" strokeWidth="2" />
          <rect x="30" y="8" width="26" height="9" rx="3" fill="none" stroke="#E5C098" strokeWidth="2.5" />
          <rect x="22" y="16" width="6" height="34" fill="#FFD3E7" />
          <rect x="58" y="16" width="6" height="34" fill="#FFD3E7" />
          {/* Weekender Bag */}
          <rect x="86" y="22" width="56" height="28" rx="8" fill="#A8D8FF" stroke="#7FB4E2" strokeWidth="2" />
          <path d="M 102 22 Q 114 8 126 22" fill="none" stroke="#E5C098" strokeWidth="2.5" />
        </g>

        {/* Woven Guest Laundry Basket Badge */}
        {guestState.laundryHamperItems.length > 0 && (
          <g transform="translate(274, 542)">
            <rect x="0" y="22" width="38" height="44" rx="6" fill="#F4DFC8" stroke="#D5B69A" strokeWidth="2" />
            <ellipse cx="19" cy="24" rx="16" ry="7" fill="#FFE6F2" />
            <circle cx="14" cy="20" r="6" fill="#CDBBFF" />
            <circle cx="24" cy="21" r="5" fill="#FFF8F5" />
          </g>
        )}
      </g>

      {/* ============================================================
          8. GUEST DRESSING & BACKLIT VANITY CORNER
         ============================================================ */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onOpenVanity}
        onMouseEnter={() =>
          onHover({
            title: 'Guest Dressing & Vanity Corner',
            hint: 'Backlit mirror, perfumes, skincare & makeup organizer ✨',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Backlit Oval Vanity Mirror */}
        <ellipse cx="375" cy="408" rx="44" ry="54" fill="#FFE9F5" opacity="0.65" />
        <ellipse cx="375" cy="408" rx="38" ry="48" fill="#E8C6A0" />
        <ellipse cx="375" cy="408" rx="33" ry="43" fill="#DFF2FF" />
        <path d="M 354 388 L 386 368 L 392 378 L 356 400 Z" fill="#FFFFFF" opacity="0.6" />
        {/* Tiny Vanity Mirror Bulbs */}
        {[342, 355, 375, 395, 408].map((vx, i) => (
          <circle key={`vb-${i}`} cx={vx} cy={i === 2 ? 360 : i === 1 || i === 3 ? 368 : 386} r="3" fill="#FFF6C9" />
        ))}

        {/* Vanity Desk */}
        <rect x="326" y="486" width="98" height="12" rx="3" fill="#FFF9F6" stroke="#DFC4D4" strokeWidth="2" />
        <rect x="330" y="498" width="90" height="28" fill={isNight ? '#444C7A' : '#FFEBF4'} stroke="#DFC4D4" strokeWidth="1.5" />
        <circle cx="375" cy="512" r="3.5" fill="#E6C298" />
        {/* Vanity Legs */}
        <rect x="332" y="526" width="7" height="86" fill="#E8C6A0" />
        <rect x="411" y="526" width="7" height="86" fill="#E8C6A0" />

        {/* Perfume Bottles, Skincare, Hairbrush, Makeup Organizer & Jewelry Box */}
        {/* Pink Perfume Bottle */}
        <rect x="334" y="468" width="11" height="18" rx="3" fill="#FF9FCB" />
        <rect x="337" y="463" width="5" height="5" fill="#E6C298" />
        {/* Lavender Skincare Bottle */}
        <rect x="348" y="470" width="9" height="16" rx="2" fill="#CDBBFF" />
        <rect x="350" y="466" width="5" height="4" fill="#FFF8F5" />
        {/* Makeup Organizer with Brushes */}
        <rect x="362" y="474" width="22" height="12" rx="2" fill="#FFFFFF" stroke="#E7CFE0" strokeWidth="1" />
        <line x1="367" y1="474" x2="365" y2="462" stroke="#FF6FAD" strokeWidth="2" />
        <line x1="373" y1="474" x2="373" y2="460" stroke="#A8D8FF" strokeWidth="2" />
        <line x1="379" y1="474" x2="381" y2="463" stroke="#CDBBFF" strokeWidth="2" />
        {/* Velvet Jewelry Box */}
        <rect x="390" y="472" width="24" height="14" rx="2" fill="#FFD3E7" stroke="#E5A2C0" strokeWidth="1.5" />
        <rect x="399" y="477" width="6" height="4" fill="#E6C298" />

        {/* Plush Velvet Vanity Stool */}
        <ellipse cx="375" cy="574" rx="24" ry="12" fill="#FFAED2" stroke="#E28DB5" strokeWidth="2" />
        <rect x="355" y="574" width="40" height="16" rx="6" fill="#FFD3E7" />
        <rect x="360" y="590" width="5" height="24" fill="#E6C298" />
        <rect x="385" y="590" width="5" height="24" fill="#E6C298" />
      </g>

      {/* ============================================================
          9. LEFT & RIGHT MATCHING BEDSIDE TABLES + GLOWING LAMPS
         ============================================================ */}
      {[434, 926].map((tx, sideIdx) => (
        <g
          key={`bedside-${sideIdx}`}
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          onClick={onToggleBedsideLamps}
          onMouseEnter={() =>
            onHover({
              title: sideIdx === 0 ? 'Left Bedside Lamp & Table' : 'Right Bedside Lamp & Dock',
              hint: `Warm bedside lighting ${guestState.bedsideLampsOn ? 'ON 💡' : 'OFF'} — Click to toggle`,
              accent: 'pink',
            })
          }
          onMouseLeave={() => onHover(null)}
        >
          {/* Ambient Lamp Glow */}
          {guestState.bedsideLampsOn && (
            <circle cx={tx + 40} cy={436} r={66} fill="url(#guestLampGlow)" pointerEvents="none" />
          )}
          {/* Nightstand Body */}
          <rect x={tx} y="492" width="80" height="118" rx="5" fill={isNight ? '#3E4670' : '#FFF9F6'} stroke="#DFC4D4" strokeWidth="2.5" />
          <rect x={tx + 8} y="506" width="64" height="36" rx="3" fill={isNight ? '#4A5385' : '#FFEBF4'} />
          <circle cx={tx + 40} cy="524" r="3.5" fill="#E6C298" />
          <rect x={tx + 8} y="550" width="64" height="38" rx="3" fill={isNight ? '#4A5385' : '#F3EBFF'} />
          <circle cx={tx + 40} cy="569" r="3.5" fill="#E6C298" />
          {/* Nightstand Legs */}
          <rect x={tx + 6} y="608" width="7" height="8" fill="#E6C298" />
          <rect x={tx + 67} y="608" width="7" height="8" fill="#E6C298" />

          {/* Ceramic Pastel Bedside Lamp */}
          <ellipse cx={tx + 40} cy="484" rx="14" ry="10" fill={sideIdx === 0 ? '#FFAED2' : '#CDBBFF'} />
          <rect x={tx + 37} y="458" width="6" height="18" fill="#E6C298" />
          <polygon
            points={`${tx + 18},462 ${tx + 62},462 ${tx + 53},426 ${tx + 27},426`}
            fill={guestState.bedsideLampsOn ? '#FFF4D8' : '#E7DFE8'}
            stroke="#DFC4D4"
            strokeWidth="2"
          />

          {/* Left side: Fresh Rosebud Vase / Right side: Phone Charging Dock */}
          {sideIdx === 0 ? (
            <g transform={`translate(${tx + 6}, 464)`}>
              <rect x="4" y="14" width="12" height="14" rx="4" fill="#D9EEFF" />
              {guestState.flowersFresh && (
                <>
                  <line x1="10" y1="14" x2="8" y2="4" stroke="#6DB68E" strokeWidth="2" />
                  <circle cx="7" cy="4" r="4" fill="#FF7FB6" />
                  <circle cx="13" cy="6" r="3.5" fill="#FFB8DA" />
                </>
              )}
            </g>
          ) : (
            <g transform={`translate(${tx + 54}, 474)`}>
              <rect x="0" y="6" width="18" height="12" rx="2" fill="#DCEAFF" stroke="#99C2EA" strokeWidth="1.5" />
              <circle cx="9" cy="12" r="2" fill="#6FE2B3" />
            </g>
          )}
        </g>
      ))}

      {/* ============================================================
          10. MAIN FOCAL POINT: KING-SIZE UPHOLSTERED GUEST BED
         ============================================================ */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onOpenBedModal}
        onMouseEnter={() =>
          onHover({
            title: 'King-Size Boutique Guest Bed',
            hint: `${guestState.bedMade ? 'Freshly Made ✨' : 'Cozy & Unmade'} · Sit, Sleep, Make Bed or Customize Colors`,
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Floor Shadow */}
        <rect x="520" y="616" width="400" height="18" rx="9" fill="#2A3052" opacity="0.16" />

        {/* Upholstered Scalloped Velvet Headboard */}
        <rect x="528" y="346" width="384" height="132" rx="22" fill={isNight ? '#5C4F82' : '#F9D6E6'} stroke="#E2B2C9" strokeWidth="3" />
        {/* Vertical Tufted Channels */}
        {[576, 624, 672, 720, 768, 816, 864].map((hx) => (
          <line key={hx} x1={hx} y1="354" x2={hx} y2="470" stroke={isNight ? '#4A3E6D' : '#ECC0D5'} strokeWidth="2.5" />
        ))}
        {/* Brass Accent Trim */}
        <rect x="536" y="352" width="368" height="6" rx="3" fill="#E8C6A0" opacity="0.7" />

        {/* Crisp Bedsheets Base */}
        <rect x="532" y="454" width="376" height="148" rx="10" fill={sheet.hex} stroke={sheet.border} strokeWidth="2.5" />

        {/* 4 Layered Soft Pillows (Back Row + Front Row) */}
        <rect x="552" y="424" width="96" height="44" rx="14" fill={pillow.main} stroke={pillow.trim} strokeWidth="2" />
        <rect x="656" y="424" width="60" height="44" rx="14" fill={pillow.main} stroke={pillow.trim} strokeWidth="2" />
        <rect x="724" y="424" width="60" height="44" rx="14" fill={pillow.main} stroke={pillow.trim} strokeWidth="2" />
        <rect x="792" y="424" width="96" height="44" rx="14" fill={pillow.main} stroke={pillow.trim} strokeWidth="2" />

        {/* Decorative Accent Cushions */}
        {guestState.cushionsArranged ? (
          <>
            <rect x="614" y="446" width="48" height="32" rx="10" fill={comforter.main} stroke={comforter.shadow} strokeWidth="1.5" />
            <circle cx="720" cy="462" r="18" fill="#CDBBFF" stroke="#A690E4" strokeWidth="1.5" />
            <rect x="778" y="446" width="48" height="32" rx="10" fill={comforter.main} stroke={comforter.shadow} strokeWidth="1.5" />
          </>
        ) : (
          <>
            <rect x="582" y="454" width="46" height="30" rx="10" fill={comforter.main} transform="rotate(-12 605 469)" />
            <circle cx="754" cy="468" r="17" fill="#CDBBFF" />
          </>
        )}

        {/* Plush Comforter (Made vs Rumpled Visual) */}
        {guestState.bedMade ? (
          <g>
            {/* Fold-over top duvet cuff */}
            <rect x="532" y="484" width="376" height="24" rx="6" fill={comforter.fold} stroke={comforter.shadow} strokeWidth="1.5" />
            {/* Smooth main comforter */}
            <rect x="532" y="502" width="376" height="98" rx="8" fill={comforter.main} stroke={comforter.shadow} strokeWidth="2" />
            {/* Subtle quilting lines */}
            <line x1="538" y1="534" x2="902" y2="534" stroke={comforter.fold} strokeWidth="2" opacity="0.65" />
            <line x1="538" y1="564" x2="902" y2="564" stroke={comforter.fold} strokeWidth="2" opacity="0.65" />
          </g>
        ) : (
          <g>
            {/* Cozy Rumpled Comforter */}
            <path
              d="M 532 508 Q 610 478 692 504 Q 785 530 908 492 L 908 600 L 532 600 Z"
              fill={comforter.main}
              stroke={comforter.shadow}
              strokeWidth="2"
            />
            <path
              d="M 552 502 Q 628 486 704 512 Q 796 534 892 506"
              fill="none"
              stroke={comforter.fold}
              strokeWidth="8"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Optional Sleeping Hosted Guest tucked in bed! */}
        {activeGuestProfile && guestActivity === 'sleeping' && (
          <g transform="translate(692, 464)">
            <circle cx="28" cy="18" r="18" fill={activeGuestProfile.hairColor} />
            <circle cx="28" cy="21" r="14" fill="#FFE2D2" />
            <path d="M 20 22 Q 23 25 26 22 M 30 22 Q 33 25 36 22" stroke="#4A3E5C" strokeWidth="1.8" fill="none" />
            <circle cx="19" cy="25" r="2.5" fill="#FF9FCB" opacity="0.65" />
            <circle cx="37" cy="25" r="2.5" fill="#FF9FCB" opacity="0.65" />
            <text x="52" y="8" fill="#8B72C8" fontFamily="'Silkscreen', monospace" fontSize="12">
              Zzz
            </text>
          </g>
        )}

        {/* Folded Knitted Throw Blanket at Bed Foot */}
        {guestState.throwFolded && (
          <g>
            <rect x="540" y="556" width="360" height="32" rx="6" fill="#FFF7F0" stroke="#E5CFC2" strokeWidth="2" />
            <rect x="556" y="564" width="328" height="4" rx="2" fill="#F2C8DC" opacity="0.7" />
            <rect x="556" y="574" width="328" height="4" rx="2" fill="#CDBBFF" opacity="0.65" />
          </g>
        )}

        {/* Upholstered Bed Base & Under-Bed Storage Drawers */}
        <rect x="528" y="594" width="384" height="30" rx="5" fill={isNight ? '#3B426B' : '#F4E5EE'} stroke="#D7BBD0" strokeWidth="2" />
        {/* Left & Right Under-Bed Storage Drawers */}
        <rect x="546" y="600" width="164" height="18" rx="3" fill={isNight ? '#495280' : '#FFF9F6'} stroke="#DFC4D4" strokeWidth="1.5" />
        <rect x="614" y="607" width="28" height="4" rx="2" fill="#E6C298" />
        <rect x="730" y="600" width="164" height="18" rx="3" fill={isNight ? '#495280' : '#FFF9F6'} stroke="#DFC4D4" strokeWidth="1.5" />
        <rect x="798" y="607" width="28" height="4" rx="2" fill="#E6C298" />

        {/* Subtle Sriya Sleeping Zzz Indicator */}
        {isSriyaSleeping && (
          <text
            x="764"
            y="436"
            fill="#FF6FAD"
            fontFamily="'Silkscreen', monospace"
            fontSize="14"
          >
            Zzz 💤
          </text>
        )}
      </g>

      {/* ============================================================
          11. RIGHT WALL: SMART TV, BLUETOOTH SPEAKER, BOOKSHELF & READING CHAIR
         ============================================================ */}
      {/* Wall-Mounted Smart TV */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onOpenTv}
        onMouseEnter={() =>
          onHover({
            title: 'Wall-Mounted Smart TV & Remote',
            hint: 'Watch movies & YouTube in the Guest Suite 📺',
            accent: 'blue',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        <rect x="1026" y="346" width="142" height="92" rx="6" fill="#2A3154" stroke="#E8C6A0" strokeWidth="3" />
        <rect
          x="1032"
          y="352"
          width="130"
          height="80"
          rx="3"
          fill={guestState.tvOn ? '#434C8A' : '#1E233E'}
        />
        {guestState.tvOn ? (
          <>
            <rect x="1040" y="362" width="114" height="44" rx="4" fill="#FFAED2" opacity="0.72" />
            <circle cx="1097" cy="384" r="11" fill="#FFF8F5" />
            <polygon points="1094,378 1104,384 1094,390" fill="#FF6FAD" />
            <rect x="1044" y="414" width="64" height="6" rx="3" fill="#A8D8FF" />
          </>
        ) : (
          <text
            x="1097"
            y="396"
            textAnchor="middle"
            fill="#8D99C9"
            fontFamily="'Silkscreen', monospace"
            fontSize="9"
          >
            SMART TV
          </text>
        )}
        <circle cx="1156" cy="434" r="2.2" fill={guestState.tvOn ? '#6FE2B3' : '#FF8AB8'} />
      </g>

      {/* Media Console, Bluetooth Speaker, Charging Station & Small Bookshelf */}
      <g>
        <rect x="1024" y="488" width="150" height="124" rx="6" fill={isNight ? '#3E4670' : '#FFF8F4'} stroke="#DFC4D4" strokeWidth="2.5" />
        {/* TV Remote on Console */}
        <rect x="1036" y="481" width="24" height="7" rx="2" fill="#464E7A" />
        <circle cx="1042" cy="484.5" r="1.3" fill="#FF6FAD" />

        {/* Bluetooth Speaker (Clickable -> Apartment Music Player) */}
        <g
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          onClick={onOpenMusic}
          onMouseEnter={() =>
            onHover({
              title: 'Pastel Bluetooth Speaker',
              hint: 'Play soothing lo-fi & boutique music — Click to open Music Player 🎵',
              accent: 'lavender',
            })
          }
          onMouseLeave={() => onHover(null)}
        >
          <rect x="1074" y="464" width="44" height="24" rx="7" fill="#CDBBFF" stroke="#A790E8" strokeWidth="2" />
          <circle cx="1087" cy="476" r="6" fill="#5A5380" />
          <circle cx="1105" cy="476" r="6" fill="#5A5380" />
          <circle cx="1096" cy="469" r="2" fill="#6FE2B3" />
        </g>

        {/* Multi-Device Charging Station */}
        <rect x="1128" y="472" width="36" height="16" rx="3" fill="#D9EEFF" stroke="#9AC6EC" strokeWidth="1.5" />
        <rect x="1134" y="464" width="10" height="12" rx="2" fill="#A8D8FF" />
        <rect x="1148" y="466" width="10" height="10" rx="2" fill="#FF9FCB" />

        {/* Small Guest Bookshelf with Books & Magazines (Clickable -> Personal Library) */}
        <g
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          onClick={onOpenBooks}
          onMouseEnter={() =>
            onHover({
              title: 'Guest Bookshelf & Magazines',
              hint: 'Browse Sriya’s Personal Library & boutique magazines — Click 📚',
              accent: 'pink',
            })
          }
          onMouseLeave={() => onHover(null)}
        >
          <rect x="1034" y="504" width="130" height="44" rx="3" fill={isNight ? '#2C3256' : '#F6EAF2'} />
          <rect x="1034" y="556" width="130" height="44" rx="3" fill={isNight ? '#2C3256' : '#F6EAF2'} />
          {/* Top Shelf Colorful Books */}
          {[
            [1040, 12, '#FF9FCB'],
            [1054, 10, '#A8D8FF'],
            [1066, 13, '#CDBBFF'],
            [1081, 11, '#FFE0A3'],
            [1094, 12, '#A7E8C9'],
            [1108, 10, '#FF84B7'],
          ].map(([bx, bw, col], idx) => (
            <rect key={`gb-${idx}`} x={bx as number} y={512} width={bw as number} height={34} rx="2" fill={col as string} />
          ))}
          {/* Stacked Boutique Magazines */}
          <rect x="1126" y="534" width="32" height="6" rx="1" fill="#FFD3E7" />
          <rect x="1128" y="527" width="28" height="6" rx="1" fill="#D9EEFF" />
          {/* Bottom Shelf Books & Candle */}
          <rect x="1042" y="566" width="14" height="32" rx="2" fill="#CDBBFF" />
          <rect x="1058" y="568" width="12" height="30" rx="2" fill="#FFAED2" />
          <rect x="1072" y="564" width="14" height="34" rx="2" fill="#A8D8FF" />
          <rect x="1124" y="576" width="22" height="22" rx="4" fill="#FFF8F5" stroke="#E5C8D8" strokeWidth="1.5" />
          <circle cx="1135" cy="573" r="3" fill="#FFD584" />
        </g>
      </g>

      {/* Cozy Reading Chair, Side Table & Indoor Plant (Right Corner) */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onSitReadingChair}
        onMouseEnter={() =>
          onHover({
            title: 'Cozy Boutique Reading Chair',
            hint: 'Sit down and relax with a book 📖',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Tall Lush Indoor Botanical Plant */}
        <g transform="translate(1264, 414)">
          <rect x="12" y="142" width="32" height="34" rx="6" fill="#FFE6F2" stroke="#E6B2CC" strokeWidth="2" />
          <rect x="9" y="136" width="38" height="8" rx="3" fill="#FFF8F5" />
          <path d="M 28 136 Q 16 102 10 74" stroke="#6DB38D" strokeWidth="3.5" fill="none" />
          <path d="M 28 136 Q 34 96 42 66" stroke="#6DB38D" strokeWidth="3.5" fill="none" />
          <path d="M 28 136 Q 26 98 26 52" stroke="#5A9F7A" strokeWidth="3.5" fill="none" />
          <ellipse cx="10" cy="70" rx="14" ry="8" fill="#8CD4AD" transform="rotate(-25 10 70)" />
          <ellipse cx="42" cy="64" rx="14" ry="8" fill="#77C59B" transform="rotate(22 42 64)" />
          <ellipse cx="26" cy="48" rx="13" ry="9" fill="#9CE0BB" />
          <ellipse cx="18" cy="96" rx="11" ry="6" fill="#81CCA4" transform="rotate(-18 18 96)" />
          <ellipse cx="38" cy="98" rx="11" ry="6" fill="#8CD4AD" transform="rotate(18 38 98)" />
        </g>

        {/* Plush Scalloped Reading Armchair */}
        <ellipse cx="1230" cy="614" rx="44" ry="10" fill="#2A3052" opacity="0.14" />
        <rect x="1192" y="492" width="76" height="82" rx="22" fill="#FFBFD9" stroke="#E397BA" strokeWidth="2.5" />
        <rect x="1186" y="544" width="18" height="48" rx="8" fill="#FFD3E7" stroke="#E397BA" strokeWidth="2" />
        <rect x="1256" y="544" width="18" height="48" rx="8" fill="#FFD3E7" stroke="#E397BA" strokeWidth="2" />
        <rect x="1196" y="558" width="68" height="36" rx="10" fill="#FFF2F8" stroke="#E8B8CF" strokeWidth="2" />
        {/* Cushion */}
        <rect x="1212" y="528" width="36" height="28" rx="8" fill="#CDBBFF" stroke="#AC95E6" strokeWidth="1.5" />
        {/* Brass Chair Legs */}
        <rect x="1196" y="594" width="6" height="20" fill="#E6C298" />
        <rect x="1258" y="594" width="6" height="20" fill="#E6C298" />

        {/* Optional Hosted Guest Sitting in Reading Chair! */}
        {activeGuestProfile && guestActivity === 'sitting' && (
          <g transform="translate(1206, 488)">
            {/* Head & Hair */}
            <circle cx="24" cy="22" r="16" fill={activeGuestProfile.hairColor} />
            <circle cx="24" cy="25" r="12.5" fill="#FFE2D2" />
            <circle cx="20" cy="24" r="1.8" fill="#303B60" />
            <circle cx="28" cy="24" r="1.8" fill="#303B60" />
            <path d="M 21 29 Q 24 32 27 29" stroke="#D96E94" strokeWidth="1.6" fill="none" />
            {/* Cozy Outfit Torso */}
            <rect x="10" y="38" width="28" height="34" rx="10" fill={activeGuestProfile.outfitColor} />
            {/* Open Book in hands */}
            <rect x="12" y="50" width="24" height="14" rx="2" fill="#FFF9F5" stroke="#CDBBFF" strokeWidth="1.5" />
            <line x1="24" y1="50" x2="24" y2="64" stroke="#CDBBFF" strokeWidth="1.5" />
            {/* Name Tag */}
            <rect x="-4" y="-8" width="56" height="14" rx="7" fill="#FFF8F5" opacity="0.92" />
            <text x="24" y="2" textAnchor="middle" fill="#4A4268" fontFamily="'Silkscreen', monospace" fontSize="8">
              {activeGuestProfile.name}
            </text>
          </g>
        )}
      </g>

      {/* Hotspot Pulse Hints when Toggle is On */}
      {showHotspots && (
        <g pointerEvents="none">
          {[
            [222, 390],
            [375, 440],
            [720, 515],
            [1096, 400],
            [1230, 550],
          ].map(([hx, hy], idx) => (
            <circle
              key={`hs-${idx}`}
              cx={hx}
              cy={hy}
              r="11"
              fill="#FF6FAD"
              opacity="0.32"
              stroke="#FFF8F5"
              strokeWidth="2"
            />
          ))}
        </g>
      )}
    </g>
  );
};

/**
 * Foreground 360°-walkable Guest Hospitality Coffee Table & Mini Fridge Station!
 * Rendered in either behindCharacter or inFrontOfCharacter depending on Sriya's Y position
 * so Sriya naturally walks both in front of and behind the table.
 */
interface GuestHospitalityTableSpriteProps {
  onHover: (tip: TooltipPayload | null) => void;
  onOpenHospitalityModal: () => void;
}

export const GuestHospitalityTableSprite: React.FC<GuestHospitalityTableSpriteProps> = ({
  onHover,
  onOpenHospitalityModal,
}) => {
  const { guestState, activeGuestProfile } = useGuestBedroom();
  const drink =
    GUEST_DRINK_MENU.find((d) => d.id === guestState.preparedDrinkId) ?? GUEST_DRINK_MENU[0];
  const guestRelaxing = activeGuestProfile && guestState.hostedGuest?.activity === 'relaxing';

  return (
    <g className="pixel-crisp">
      {/* Optional Hosted Guest Relaxing beside Hospitality Table! */}
      {guestRelaxing && activeGuestProfile && (
        <g transform="translate(454, 654)">
          <ellipse cx="22" cy="110" rx="18" ry="6" fill="#2A3052" opacity="0.16" />
          {/* Legs */}
          <rect x="13" y="82" width="7" height="26" rx="3" fill="#4B5578" />
          <rect x="24" y="82" width="7" height="26" rx="3" fill="#4B5578" />
          {/* Outfit */}
          <rect x="8" y="44" width="28" height="42" rx="10" fill={activeGuestProfile.outfitColor} />
          {/* Head */}
          <circle cx="22" cy="24" r="16" fill={activeGuestProfile.hairColor} />
          <circle cx="22" cy="27" r="12.5" fill="#FFE2D2" />
          <circle cx="18" cy="26" r="1.8" fill="#303B60" />
          <circle cx="26" cy="26" r="1.8" fill="#303B60" />
          <path d="M 19 31 Q 22 34 25 31" stroke="#D96E94" strokeWidth="1.6" fill="none" />
          {/* Teacup in hand */}
          <rect x="-2" y="58" width="12" height="10" rx="3" fill={drink.cupColor} stroke="#DFC4D4" strokeWidth="1.5" />
          {/* Name Tag */}
          <rect x="-6" y="-8" width="56" height="14" rx="7" fill="#FFF8F5" opacity="0.95" />
          <text x="22" y="2" textAnchor="middle" fill="#4A4268" fontFamily="'Silkscreen', monospace" fontSize="8">
            {activeGuestProfile.name}
          </text>
        </g>
      )}

      {/* Hospitality Coffee Table & Compact Mini Fridge */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onOpenHospitalityModal}
        onMouseEnter={() =>
          onHover({
            title: 'Guest Hospitality Tea & Coffee Bar',
            hint: `Kettle, ${drink.name}, snacks & mini fridge ☕`,
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Floor Shadow */}
        <ellipse cx="350" cy="788" rx="108" ry="15" fill="#2A3052" opacity="0.16" />

        {/* Compact Pastel Mini Fridge tucked on left under table */}
        <rect x="252" y="726" width="52" height="58" rx="6" fill="#D9EEFF" stroke="#9AC6EC" strokeWidth="2.5" />
        <line x1="252" y1="744" x2="304" y2="744" stroke="#9AC6EC" strokeWidth="2" />
        <rect x="294" y="750" width="4" height="16" rx="2" fill="#E6C298" />

        {/* Cream & Marble Coffee Table Surface */}
        <rect x="308" y="730" width="142" height="52" rx="6" fill="#FFF9F6" stroke="#DFC4D4" strokeWidth="2.5" />
        <rect x="314" y="746" width="130" height="30" rx="3" fill="#FFEFF6" />
        {/* Table Legs */}
        <rect x="312" y="778" width="7" height="10" fill="#E6C298" />
        <rect x="439" y="778" width="7" height="10" fill="#E6C298" />

        {/* Electric Pastel Kettle (on top of mini fridge) */}
        <rect x="262" y="700" width="28" height="24" rx="6" fill="#FFF8F5" stroke="#DFC4D4" strokeWidth="2" />
        <path d="M 290 706 Q 298 712 290 718" fill="none" stroke="#E6C298" strokeWidth="2.5" />
        <rect x="266" y="718" width="20" height="4" rx="2" fill={guestState.kettleBoiled ? '#FF6FAD' : '#A8D8FF'} />
        {guestState.kettleBoiled && (
          <path d="M 272 696 Q 276 688 272 682 M 280 696 Q 284 688 280 682" stroke="#FFFFFF" strokeWidth="2" fill="none" opacity="0.85" />
        )}

        {/* Boutique Welcome Tray with Teacups, Saucers & Snack Basket */}
        <rect x="316" y="714" width="84" height="20" rx="5" fill="#F2D8C4" stroke="#D8B69B" strokeWidth="1.5" />
        {/* Cup & Saucer 1 */}
        <ellipse cx="334" cy="726" rx="10" ry="3.5" fill="#FFFDF9" />
        <rect x="327" y="714" width="14" height="11" rx="3" fill={drink.cupColor} stroke="#DFC4D4" strokeWidth="1.2" />
        <rect x="329" y="715" width="10" height="3" fill={drink.liquidColor} />
        {/* Cup & Saucer 2 */}
        <ellipse cx="360" cy="726" rx="10" ry="3.5" fill="#FFFDF9" />
        <rect x="353" y="714" width="14" height="11" rx="3" fill="#FFE6F2" stroke="#DFC4D4" strokeWidth="1.2" />
        {/* Macaron / Pastry Plate */}
        <ellipse cx="384" cy="725" rx="11" ry="4" fill="#FFF8F5" />
        <circle cx="381" cy="721" r="4" fill="#FF9FCB" />
        <circle cx="388" cy="721" r="4" fill="#CDBBFF" />

        {/* Fresh Welcome Flower Bouquet & Water Bottles */}
        <rect x="408" y="712" width="10" height="18" rx="3" fill="#C7E8FF" stroke="#8EC2EB" strokeWidth="1.2" />
        <rect x="424" y="710" width="18" height="20" rx="6" fill="#FFE6F2" stroke="#E4A9C5" strokeWidth="1.5" />
        {guestState.flowersFresh && (
          <g>
            <circle cx="428" cy="704" r="5" fill="#FF84B7" />
            <circle cx="436" cy="702" r="5.5" fill="#FFD3E7" />
            <circle cx="433" cy="709" r="4.5" fill="#CDBBFF" />
          </g>
        )}
      </g>
    </g>
  );
};
