import React, { useEffect, useState } from 'react';
import { useCharacterState } from '../character/CharacterStateManager';
import { useApartment } from '../context/ApartmentContext';
import { getRoomPalette } from '../components/engine/EnvironmentDefs';
import { RoomShell } from '../components/engine/RoomShell';
import { SkyWindowSprite } from '../components/engine/SkyWindowSprite';
import { LAUNDRY_BASKET_CATEGORIES } from './LaundryInventory';
import { LaundryModalTab, useLaundry } from './LaundryWorkflow';

/**
 * Sriya's Luxury Pastel Laundry Boutique & Professional Fabric-Care Studio ("FRESH & FABULOUS ♡").
 * Features 6 interactive zones + live Wall Digital Laundry Board + 2.5D depth-sorted Central Marble Folding Island.
 */
export const LuxuryLaundryRoom: React.FC = () => {
  const { state, moveCharacterTo, setActivePanel, setTooltip, pushToast, showHotspots } =
    useApartment();
  const { playTransientAnim } = useCharacterState();
  const { laundry, setActiveTab } = useLaundry();

  const pal = getRoomPalette(state.timeOfDay);
  const [clockText, setClockText] = useState('12:00');
  const [pendantLightsOn, setPendantLightsOn] = useState(true);
  const [blindsOpen, setBlindsOpen] = useState(true);

  useEffect(() => {
    const updateClock = () => {
      const d = new Date();
      setClockText(
        `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
      );
    };
    updateClock();
    const id = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(id);
  }, []);

  const openLaundryHub = (
    tab: LaundryModalTab,
    walkX?: number,
    walkY?: number,
    statusText?: string,
    anim?: 'FOLDING_LAUNDRY' | 'IRONING' | 'SEWING' | 'INTERACTING'
  ) => {
    if (walkX !== undefined && walkY !== undefined) {
      moveCharacterTo(walkX, walkY, 'idle', statusText ?? 'At the Luxury Laundry Boutique ✨');
    }
    if (anim) playTransientAnim(anim, 1400);
    setActiveTab(tab);
    setActivePanel('laundry-studio');
  };

  // Real live counts for Digital Board & visual sprites (zero fake stats!)
  const dirtyCount = laundry.garments.filter(
    (g) => g.stage === 'dirty-hamper' || g.stage === 'sorted-basket'
  ).length;
  const washingCount = laundry.garments.filter((g) => g.stage === 'in-washer').length;
  const dryingCount = laundry.garments.filter(
    (g) => g.stage === 'wet-clean' || g.stage === 'in-dryer' || g.stage === 'air-drying'
  ).length;
  const foldCount = laundry.garments.filter((g) => g.stage === 'dry-unfolded').length;
  const foldedOrIroned = laundry.garments.filter(
    (g) => g.stage === 'folded' || g.stage === 'ironed'
  );
  const airDryingItems = laundry.garments.filter(
    (g) => g.stage === 'air-drying' || g.stage === 'ironed'
  );

  // Dynamic 2.5D depth sorting for the Central Marble Folding Island
  const characterInFrontOfIsland = state.character.y >= 774;

  const foldingIslandNode = (
    <g
      className="interactive-hotspot"
      role="button"
      tabIndex={0}
      onClick={() =>
        openLaundryHub(
          'fold',
          662,
          720,
          'Folding warm clean clothes on the marble island ✨',
          'FOLDING_LAUNDRY'
        )
      }
      onMouseEnter={() =>
        setTooltip({
          title: `Central Marble Folding Island (${foldCount} to fold · ${foldedOrIroned.length} folded)`,
          hint: 'Click to fold clothes & store in Wardrobe ✨',
          accent: 'pink',
        })
      }
      onMouseLeave={() => setTooltip(null)}
    >
      {/* Subtle Ground Contact Shadow */}
      <ellipse cx="662" cy="806" rx="172" ry="16" fill="#303B60" opacity="0.14" />

      {/* Pastel Blush Cabinetry Body of the Folding Island */}
      <rect
        x="506"
        y="746"
        width="312"
        height="54"
        rx="8"
        fill="#FFE6F2"
        stroke="#303B60"
        strokeWidth="2.5"
      />
      {/* 3 Boutique Drawers with Soft Gold Pulls */}
      {[518, 618, 718].map((dx, i) => (
        <g key={i}>
          <rect
            x={dx}
            y="756"
            width="88"
            height="18"
            rx="4"
            fill="#FFF8F5"
            stroke="#FF9FCB"
            strokeWidth="1.5"
          />
          <rect x={dx + 32} y="763" width="24" height="4" rx="2" fill="#E8C58E" />
          <rect
            x={dx}
            y="778"
            width="88"
            height="16"
            rx="4"
            fill="#FFF0F7"
            stroke="#FF9FCB"
            strokeWidth="1.5"
          />
          <rect x={dx + 32} y="784" width="24" height="4" rx="2" fill="#E8C58E" />
        </g>
      ))}

      {/* Thick Cream Marble Countertop Slab with Subtle Gold Veining */}
      <rect
        x="496"
        y="724"
        width="332"
        height="26"
        rx="8"
        fill="#FFFDF9"
        stroke="#E8C58E"
        strokeWidth="2.5"
      />
      <path
        d="M 520 732 Q 565 742 612 730 M 676 742 Q 730 728 796 738"
        fill="none"
        stroke="#EED9E5"
        strokeWidth="1.8"
        opacity="0.75"
      />

      {/* Fresh Pastel Peony Flower Vase on Left Corner */}
      <g transform="translate(514, 694)">
        <rect x="8" y="16" width="18" height="22" rx="6" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.5" />
        <circle cx="10" cy="12" r="7" fill="#FF9FCB" />
        <circle cx="19" cy="8" r="7" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="1.2" />
        <circle cx="25" cy="14" r="6" fill="#FF6FAD" />
        <circle cx="14" cy="16" r="4" fill="#7CE0B8" />
      </g>

      {/* Live Folded Pastel Sweaters & Towel Stacks on Island */}
      <g transform="translate(566, 690)">
        {(foldedOrIroned.length > 0
          ? foldedOrIroned.slice(0, 4)
          : [
              { id: 'def-1', color: '#FF9FCB' },
              { id: 'def-2', color: '#A8D8FF' },
              { id: 'def-3', color: '#CDBBFF' },
            ]
        ).map((item, idx) => (
          <g key={item.id} transform={`translate(0, ${28 - idx * 9})`}>
            <rect
              x="0"
              y="0"
              width="66"
              height="10"
              rx="4"
              fill={item.color}
              stroke="#303B60"
              strokeWidth="1.5"
            />
            <line x1="10" y1="5" x2="56" y2="5" stroke="#FFFFFF" strokeWidth="1" opacity="0.6" />
          </g>
        ))}
      </g>

      {/* Second Stack — Fresh Cream & Lavender Towels */}
      <g transform="translate(652, 696)">
        <rect x="0" y="22" width="58" height="10" rx="4" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.5" />
        <rect x="2" y="12" width="54" height="10" rx="4" fill="#FFE6F2" stroke="#303B60" strokeWidth="1.5" />
        <rect x="4" y="2" width="50" height="10" rx="4" fill="#D9EEFF" stroke="#303B60" strokeWidth="1.5" />
      </g>

      {/* Wicker Folding Basket on Right End of Island */}
      <g transform="translate(734, 696)">
        <rect x="0" y="8" width="66" height="26" rx="7" fill="#F4DFC8" stroke="#303B60" strokeWidth="1.6" />
        <line x1="8" y1="16" x2="58" y2="16" stroke="#D9B694" strokeWidth="2" />
        <line x1="8" y1="24" x2="58" y2="24" stroke="#D9B694" strokeWidth="2" />
        {foldCount > 0 && (
          <>
            <ellipse cx="22" cy="8" rx="14" ry="7" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
            <ellipse cx="44" cy="7" rx="14" ry="7" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />
          </>
        )}
      </g>

      {showHotspots && (
        <rect
          x="494"
          y="720"
          width="336"
          height="82"
          rx="10"
          fill="none"
          stroke="#FF6FAD"
          strokeWidth="2.5"
          strokeDasharray="6 4"
        />
      )}
    </g>
  );

  return (
    <RoomShell
      floorPattern="tile"
      ambientDim={!pendantLightsOn && pal.isNight}
      behindCharacter={
        <g className="pixel-crisp">
          {/* ================= DECORATIVE PASTEL WALL PANELING & MOULDING ================= */}
          <rect
            x="96"
            y="84"
            width="1156"
            height="536"
            rx="16"
            fill={pal.isNight ? '#242A4C' : '#FFF4F8'}
            opacity="0.72"
          />
          {/* Subtle Wainscoting Panels */}
          {[112, 398, 684, 970].map((px, i) => (
            <rect
              key={i}
              x={px}
              y="100"
              width="264"
              height="506"
              rx="10"
              fill="none"
              stroke={pal.isNight ? '#5C6AA8' : '#F3D6E6'}
              strokeWidth="2"
              opacity="0.7"
            />
          ))}

          {/* ================= TWINKLING FAIRY LIGHTS GARLAND ================= */}
          <path
            d="M 110 88 Q 280 124 460 92 Q 660 126 860 90 Q 1050 124 1234 90"
            fill="none"
            stroke="#E8C58E"
            strokeWidth="2"
            opacity="0.85"
          />
          {[156, 224, 292, 368, 444, 524, 606, 688, 766, 846, 926, 1004, 1084, 1164].map(
            (fx, idx) => (
              <g key={fx}>
                <circle
                  cx={fx}
                  cy={idx % 2 === 0 ? 102 : 112}
                  r="6"
                  fill="#FFE699"
                  opacity={pal.isNight ? 0.45 : 0.25}
                />
                <circle
                  cx={fx}
                  cy={idx % 2 === 0 ? 102 : 112}
                  r="3"
                  fill={idx % 3 === 0 ? '#FFF6CC' : idx % 3 === 1 ? '#FFD1E6' : '#D9EEFF'}
                />
              </g>
            )
          )}

          {/* ================= 3 WARM PASTEL PENDANT LIGHTS (CLICK TO TOGGLE) ================= */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              setPendantLightsOn((prev) => !prev);
              pushToast(
                '💡',
                pendantLightsOn
                  ? 'Dimmed boutique pendant lights for cozy glow'
                  : 'Warm pastel laundry boutique lights ON ✨'
              );
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Boutique Pendant Lights',
                hint: 'Click to toggle warm overhead lighting 💡',
                accent: 'lavender',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {[290, 662, 1030].map((lx) => (
              <g key={lx}>
                <line x1={lx} y1="0" x2={lx} y2="62" stroke="#E8C58E" strokeWidth="3" />
                {pendantLightsOn && (
                  <polygon
                    points={`${lx - 18},88 ${lx + 18},88 ${lx + 68},248 ${lx - 68},248`}
                    fill="#FFF2CC"
                    opacity={pal.isNight ? 0.22 : 0.14}
                  />
                )}
                <path
                  d={`M ${lx - 24} 84 Q ${lx} 56 ${lx + 24} 84 Z`}
                  fill="#FFE6F2"
                  stroke="#E8C58E"
                  strokeWidth="2.5"
                />
                <circle
                  cx={lx}
                  cy="86"
                  r="7"
                  fill={pendantLightsOn ? '#FFF4B8' : '#CBD5E1'}
                />
              </g>
            ))}
          </g>

          {/* ================= "FRESH & FABULOUS ♡" STATEMENT SIGN PLAQUE ================= */}
          <g transform="translate(342, 54)">
            <rect
              x="0"
              y="0"
              width="284"
              height="48"
              rx="14"
              fill="#FFFDF9"
              stroke="#E8C58E"
              strokeWidth="3"
            />
            <rect
              x="6"
              y="6"
              width="272"
              height="36"
              rx="10"
              fill="#FFEBF4"
              stroke="#FF9FCB"
              strokeWidth="1.5"
            />
            <text
              x="142"
              y="29"
              textAnchor="middle"
              fill="#303B60"
              fontFamily="'Silkscreen', monospace"
              fontSize="12"
              fontWeight="bold"
              letterSpacing="1"
            >
              FRESH &amp; FABULOUS ♡
            </text>
          </g>

          {/* ================= FRAMED LAUNDRY ART & HANGING PLANTS (LEFT) ================= */}
          <g transform="translate(118, 126)">
            <rect x="0" y="0" width="72" height="92" rx="8" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="2.5" />
            <rect x="7" y="7" width="58" height="78" rx="4" fill="#EBF6FF" />
            <circle cx="28" cy="34" r="11" fill="#A8D8FF" opacity="0.7" />
            <circle cx="44" cy="48" r="14" fill="#FF9FCB" opacity="0.7" />
            <circle cx="30" cy="60" r="8" fill="#CDBBFF" opacity="0.8" />
          </g>
          {/* Hanging Potted Ivy Next to Art */}
          <g transform="translate(216, 118)" className="animate-leaf-sway">
            <line x1="22" y1="-30" x2="22" y2="10" stroke="#E8C58E" strokeWidth="2" />
            <rect x="6" y="10" width="32" height="24" rx="8" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.5" />
            <circle cx="14" cy="8" r="9" fill="#7CE0B8" />
            <circle cx="28" cy="6" r="10" fill="#5CC99F" />
            <circle cx="34" cy="24" r="6" fill="#7CE0B8" />
            <circle cx="38" cy="36" r="5" fill="#5CC99F" />
            <circle cx="10" cy="26" r="5" fill="#8EEBC6" />
          </g>

          {/* ================= SUNLIT WINDOW WITH PASTEL CURTAINS & BLINDS ================= */}
          <SkyWindowSprite
            x={724}
            y={122}
            width={168}
            height={146}
            timeOfDay={state.timeOfDay}
            weather={state.weather}
            curtainsOpen={blindsOpen}
            clipId="luxuryLaundryWindowClip"
          />
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              setBlindsOpen((v) => !v);
              pushToast('🪟', blindsOpen ? 'Lowered pastel laundry blinds' : 'Opened curtains for sunny fresh air ☀️');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Sunlit Laundry Window & Pastel Curtains',
                hint: 'Click to open or close the pastel drapes 🪟',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="708" y="112" width="200" height="8" rx="4" fill="#E8C58E" stroke="#303B60" strokeWidth="1.2" />
            <rect
              x="710"
              y="120"
              width={blindsOpen ? 24 : 84}
              height="156"
              rx="5"
              fill="#FFE6F2"
              stroke="#FF9FCB"
              strokeWidth="1.6"
            />
            <rect
              x={blindsOpen ? 882 : 822}
              y="120"
              width={blindsOpen ? 24 : 84}
              height="156"
              rx="5"
              fill="#FFE6F2"
              stroke="#FF9FCB"
              strokeWidth="1.6"
            />
            {/* Windowsill with Cute Lavender & Succulents */}
            <rect x="716" y="268" width="184" height="10" rx="4" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1.4" />
            <rect x="752" y="252" width="20" height="16" rx="4" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.2" />
            <circle cx="762" cy="246" r="7" fill="#7CE0B8" />
            <circle cx="762" cy="242" r="3" fill="#B598F7" />
            <rect x="838" y="252" width="20" height="16" rx="4" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />
            <circle cx="848" cy="246" r="7" fill="#5CC99F" />
          </g>

          {/* ================= LIVE WALL CLOCK ================= */}
          <g transform="translate(956, 178)">
            <circle cx="0" cy="0" r="34" fill="#E8C58E" stroke="#303B60" strokeWidth="2" />
            <circle cx="0" cy="0" r="28" fill="#FFFDF9" />
            <text
              x="0"
              y="4"
              textAnchor="middle"
              fill="#303B60"
              fontFamily="'Silkscreen', monospace"
              fontSize="10"
              fontWeight="bold"
            >
              {clockText}
            </text>
          </g>

          {/* ================= LIVE DIGITAL WALL LAUNDRY MANAGEMENT BOARD ================= */}
          <g
            transform="translate(1012, 118)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() =>
              openLaundryHub('board', 1080, 650, 'Checking the Laundry Management Board 📋', 'INTERACTING')
            }
            onMouseEnter={() =>
              setTooltip({
                title: 'Digital Laundry Management Board',
                hint: 'Click to view real live laundry status & loads completed 📋',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="0" y="0" width="224" height="136" rx="14" fill="#303B60" stroke="#E8C58E" strokeWidth="3" />
            <rect x="8" y="8" width="208" height="120" rx="9" fill="#1E2642" />
            <text
              x="112"
              y="26"
              textAnchor="middle"
              fill="#FF9FCB"
              fontFamily="'Silkscreen', monospace"
              fontSize="9"
              fontWeight="bold"
            >
              LAUNDRY BOARD ♡
            </text>
            <line x1="18" y1="34" x2="206" y2="34" stroke="#475580" strokeWidth="1.5" />
            <text x="20" y="54" fill="#FFE6F2" fontFamily="monospace" fontSize="10">
              DIRTY/SORT: {dirtyCount}
            </text>
            <text x="122" y="54" fill="#A8D8FF" fontFamily="monospace" fontSize="10">
              WASH: {washingCount}
            </text>
            <text x="20" y="76" fill="#FFD1A8" fontFamily="monospace" fontSize="10">
              DRYING: {dryingCount}
            </text>
            <text x="122" y="76" fill="#CDBBFF" fontFamily="monospace" fontSize="10">
              FOLD: {foldCount}
            </text>
            <rect x="18" y="92" width="188" height="24" rx="6" fill="#2A365E" />
            <text x="112" y="108" textAnchor="middle" fill="#7CE0B8" fontFamily="monospace" fontSize="10">
              LOADS DONE: {laundry.completedLoadsCount} · {laundry.simulationMode.toUpperCase()}
            </text>
          </g>

          {/* ================= SOFT PASTEL LAUNDRY RUG UNDER CENTRAL ISLAND ================= */}
          <g>
            <rect
              x="442"
              y="704"
              width="440"
              height="122"
              rx="28"
              fill="#FFF4F8"
              stroke="#FF9FCB"
              strokeWidth="3"
              opacity="0.92"
            />
            <rect
              x="458"
              y="718"
              width="408"
              height="94"
              rx="20"
              fill="none"
              stroke="#A8D8FF"
              strokeWidth="2"
              strokeDasharray="8 6"
            />
          </g>

          {/* ================= ZONE 1: LINEN & TOWEL STORAGE CABINET (x: 114..274) ================= */}
          <g
            transform="translate(114, 256)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() =>
              openLaundryHub('linens', 194, 650, 'Organizing fresh towels & bedsheets 🗄️', 'INTERACTING')
            }
            onMouseEnter={() =>
              setTooltip({
                title: `Linen & Towel Storage Cabinet (${laundry.linenCabinetOpen ? 'Open' : 'Closed'})`,
                hint: 'Click to organize towels, bedsheets & blankets 🗄️',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Tall Cream & Blush Linen Cupboard */}
            <rect x="0" y="0" width="160" height="360" rx="12" fill="#FFFDF9" stroke="#303B60" strokeWidth="3" />
            <rect x="-6" y="-8" width="172" height="16" rx="6" fill="#FFE6F2" stroke="#303B60" strokeWidth="2" />
            {/* Shelves visible through Glass Upper Doors (or Full Interior when Open) */}
            <rect
              x="12"
              y="18"
              width="136"
              height="208"
              rx="6"
              fill={laundry.linenCabinetOpen ? '#FFF0F7' : '#EBF6FF'}
              stroke="#A8D8FF"
              strokeWidth="2"
            />
            {[64, 114, 164].map((sy) => (
              <line key={sy} x1="14" y1={sy} x2="146" y2={sy} stroke="#E8C58E" strokeWidth="4" />
            ))}
            {/* Folded Bath Towels, Hand Towels, Bedsheets & Blankets Stacks */}
            <rect x="22" y="34" width="52" height="12" rx="4" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
            <rect x="24" y="48" width="48" height="12" rx="4" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.2" />
            <rect x="84" y="36" width="52" height="24" rx="5" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />

            <rect x="22" y="84" width="54" height="12" rx="4" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.2" />
            <rect x="22" y="98" width="54" height="12" rx="4" fill="#FFE6F2" stroke="#303B60" strokeWidth="1.2" />
            <rect x="84" y="86" width="52" height="24" rx="5" fill="#7CE0B8" stroke="#303B60" strokeWidth="1.2" />

            <rect x="22" y="132" width="114" height="14" rx="4" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.2" />
            <rect x="22" y="148" width="114" height="12" rx="4" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />

            <rect x="22" y="182" width="54" height="32" rx="6" fill="#FFD1A8" stroke="#303B60" strokeWidth="1.2" />
            <rect x="84" y="184" width="52" height="30" rx="6" fill="#D9EEFF" stroke="#303B60" strokeWidth="1.2" />

            {/* Lower Paneled Cabinet Doors */}
            <rect x="12" y="238" width="64" height="106" rx="6" fill="#FFE6F2" stroke="#FF9FCB" strokeWidth="2" />
            <rect x="84" y="238" width="64" height="106" rx="6" fill="#FFE6F2" stroke="#FF9FCB" strokeWidth="2" />
            <circle cx="68" cy="288" r="4" fill="#E8C58E" />
            <circle cx="92" cy="288" r="4" fill="#E8C58E" />
          </g>

          {/* ================= ZONE 2: UPPER CABINETS + RECOGNIZABLE DETERGENT SHELF + WASHER & DRYER ================= */}
          {/* Upper Pastel Cabinetry */}
          <g transform="translate(292, 118)">
            <rect x="0" y="0" width="382" height="122" rx="12" fill="#FFFDF9" stroke="#303B60" strokeWidth="3" />
            <rect x="14" y="14" width="112" height="94" rx="8" fill="#D9EEFF" stroke="#A8D8FF" strokeWidth="2" />
            <rect x="135" y="14" width="112" height="94" rx="8" fill="#FFE6F2" stroke="#FF9FCB" strokeWidth="2" />
            <rect x="256" y="14" width="112" height="94" rx="8" fill="#EFE6FF" stroke="#CDBBFF" strokeWidth="2" />
            <circle cx="114" cy="64" r="4" fill="#E8C58E" />
            <circle cx="147" cy="64" r="4" fill="#E8C58E" />
            <circle cx="268" cy="64" r="4" fill="#E8C58E" />
            {/* Warm Under-Cabinet LED Glow Strip */}
            <rect x="12" y="122" width="358" height="6" rx="3" fill="#FFF2B2" opacity="0.9" />
            <rect x="12" y="128" width="358" height="22" fill="#FFF6CC" opacity={pal.isNight ? 0.25 : 0.12} />
          </g>

          {/* Recognizable Real-World Detergent & Fabric-Care Display Shelf */}
          <g
            transform="translate(292, 258)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() =>
              openLaundryHub('washer', 388, 650, 'Selecting Ariel, Tide, Comfort or Downy 🧴', 'INTERACTING')
            }
            onMouseEnter={() =>
              setTooltip({
                title: 'Detergent & Fabric-Care Shelf (Ariel · Tide · Surf Excel · Comfort · Downy · Vanish)',
                hint: 'Click to select & dispense detergents, softeners & stain removers 🧴',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Floating Cream & Gold Shelf */}
            <rect x="0" y="76" width="382" height="12" rx="4" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="2" />
            {/* 1. Ariel (Emerald Green) */}
            <g transform="translate(14, 24)">
              <rect x="0" y="8" width="34" height="44" rx="7" fill="#18A56B" stroke="#303B60" strokeWidth="1.6" />
              <rect x="9" y="0" width="16" height="9" rx="3" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.2" />
              <circle cx="17" cy="30" r="10" fill="#FFF8F5" />
              <text x="17" y="33" textAnchor="middle" fill="#18A56B" fontSize="6" fontWeight="bold">ARL</text>
            </g>
            {/* 2. Tide (Vibrant Orange Bullseye) */}
            <g transform="translate(56, 22)">
              <rect x="0" y="8" width="36" height="46" rx="8" fill="#FF6B1A" stroke="#303B60" strokeWidth="1.6" />
              <rect x="10" y="0" width="16" height="9" rx="3" fill="#2563EB" stroke="#303B60" strokeWidth="1.2" />
              <circle cx="18" cy="31" r="10" fill="#FFE047" />
              <circle cx="18" cy="31" r="6" fill="#FF6B1A" />
              <circle cx="18" cy="31" r="3" fill="#2563EB" />
            </g>
            {/* 3. Surf Excel (Cobalt Blue) */}
            <g transform="translate(100, 26)">
              <rect x="0" y="6" width="34" height="44" rx="6" fill="#2B6DE8" stroke="#303B60" strokeWidth="1.6" />
              <rect x="8" y="0" width="18" height="7" rx="3" fill="#FF5A8A" stroke="#303B60" strokeWidth="1.2" />
              <rect x="5" y="18" width="24" height="16" rx="4" fill="#FFFFFF" />
              <text x="17" y="29" textAnchor="middle" fill="#2B6DE8" fontSize="6" fontWeight="bold">SRF</text>
            </g>
            {/* 4. Comfort Fabric Conditioner (Sky Blue) */}
            <g transform="translate(142, 24)">
              <rect x="0" y="8" width="34" height="44" rx="10" fill="#5CB6FF" stroke="#303B60" strokeWidth="1.6" />
              <rect x="10" y="0" width="14" height="9" rx="3" fill="#FF6FAD" stroke="#303B60" strokeWidth="1.2" />
              <ellipse cx="17" cy="32" rx="10" ry="8" fill="#FFFFFF" />
              <text x="17" y="34" textAnchor="middle" fill="#2B6DE8" fontSize="6" fontWeight="bold">CMF</text>
            </g>
            {/* 5. Downy (Blush Pink) */}
            <g transform="translate(184, 24)">
              <rect x="0" y="8" width="34" height="44" rx="10" fill="#FF89C0" stroke="#303B60" strokeWidth="1.6" />
              <rect x="10" y="0" width="14" height="9" rx="3" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.2" />
              <circle cx="17" cy="32" r="9" fill="#FFF8F5" />
              <text x="17" y="34" textAnchor="middle" fill="#E64A93" fontSize="6" fontWeight="bold">DNY</text>
            </g>
            {/* 6. Vanish Stain Remover (Magenta Tub) */}
            <g transform="translate(226, 36)">
              <rect x="0" y="6" width="34" height="34" rx="7" fill="#E83E8C" stroke="#303B60" strokeWidth="1.6" />
              <rect x="-2" y="0" width="38" height="8" rx="3" fill="#FF79B8" stroke="#303B60" strokeWidth="1.2" />
              <text x="17" y="27" textAnchor="middle" fill="#FFF8F5" fontSize="6" fontWeight="bold">VNSH</text>
            </g>
            {/* 7. Laundry Pods Glass Jar */}
            <g transform="translate(268, 30)">
              <rect x="0" y="6" width="34" height="40" rx="8" fill="#EBF6FF" stroke="#303B60" strokeWidth="1.6" />
              <rect x="4" y="0" width="26" height="7" rx="3" fill="#E8C58E" stroke="#303B60" strokeWidth="1.2" />
              <circle cx="11" cy="34" r="5" fill="#FF9FCB" />
              <circle cx="22" cy="34" r="5" fill="#5CB6FF" />
              <circle cx="16" cy="24" r="5" fill="#7CE0B8" />
            </g>
            {/* 8. Delicate Silk Wash (Lavender) */}
            <g transform="translate(310, 26)">
              <rect x="0" y="6" width="26" height="44" rx="8" fill="#B598F7" stroke="#303B60" strokeWidth="1.5" />
              <rect x="7" y="0" width="12" height="7" rx="2" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.2" />
            </g>
            {/* 9. Fragrance Booster Beads */}
            <g transform="translate(342, 32)">
              <rect x="0" y="6" width="26" height="38" rx="8" fill="#FFB8DC" stroke="#303B60" strokeWidth="1.5" />
              <rect x="5" y="0" width="16" height="7" rx="3" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.2" />
              <circle cx="13" cy="24" r="4" fill="#FFF8F5" />
            </g>
          </g>

          {/* Cream & Pink Countertop Over Washer & Dryer */}
          <rect x="290" y="376" width="386" height="18" rx="6" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="2.5" />

          {/* PREMIUM FRONT-LOAD WASHING MACHINE (x: 296..480) */}
          <g
            transform="translate(296, 394)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() =>
              openLaundryHub('washer', 388, 650, 'Operating Sriya’s Front-Load Washing Machine 🫧', 'INTERACTING')
            }
            onMouseEnter={() =>
              setTooltip({
                title: `Front-Load Washing Machine (${
                  laundry.washerRunning
                    ? `Washing ${Math.round(laundry.washerProgress)}%`
                    : washingCount > 0
                    ? `${washingCount} loaded`
                    : 'Ready'
                })`,
                hint: 'Click to select cycles, add detergent & wash 🫧',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="0" y="0" width="184" height="222" rx="14" fill="#FFFDF9" stroke="#75BDF5" strokeWidth="3.5" />
            <rect x="0" y="0" width="184" height="42" rx="10" fill="#D9EEFF" />
            {/* Detergent Dispenser Drawer */}
            <rect
              x="12"
              y="10"
              width="48"
              height="22"
              rx="5"
              fill={laundry.washerDetergentAdded ? '#7CE0B8' : '#FFF8F5'}
              stroke="#303B60"
              strokeWidth="1.5"
            />
            {/* Program Dial */}
            <circle cx="92" cy="21" r="11" fill="#FFF8F5" stroke="#303B60" strokeWidth="2" />
            <line x1="92" y1="21" x2="98" y2="14" stroke="#FF6FAD" strokeWidth="2.5" />
            {/* Digital LED Status */}
            <rect x="116" y="11" width="56" height="20" rx="5" fill="#1E2642" />
            <text x="144" y="24" textAnchor="middle" fill="#A8D8FF" fontFamily="monospace" fontSize="9">
              {laundry.washerRunning ? `${Math.round(laundry.washerProgress)}%` : 'WASH'}
            </text>
            {/* Front-Load Porthole Drum */}
            <circle cx="92" cy="130" r="62" fill="#A8D8FF" stroke="#303B60" strokeWidth="3.5" />
            <circle
              cx="92"
              cy="130"
              r="48"
              fill={laundry.washerDoorOpen ? '#303B60' : laundry.washerRunning ? '#6CB8F5' : '#EBF6FF'}
            />
            {laundry.washerRunning ? (
              <g className="animate-fan-spin" style={{ transformOrigin: '92px 130px' }}>
                <rect x="64" y="112" width="26" height="20" rx="6" fill="#FF9FCB" />
                <rect x="94" y="130" width="24" height="20" rx="6" fill="#FFF8F5" />
                <circle cx="80" cy="146" r="6" fill="#FFFFFF" opacity="0.85" />
                <circle cx="108" cy="112" r="5" fill="#FFFFFF" opacity="0.8" />
              </g>
            ) : washingCount > 0 ? (
              <g>
                <ellipse cx="82" cy="150" rx="22" ry="12" fill="#FF9FCB" />
                <ellipse cx="104" cy="148" rx="18" ry="11" fill="#CDBBFF" />
              </g>
            ) : null}
            {/* Glass Sheen */}
            <path d="M 64 102 Q 82 88 106 96" fill="none" stroke="#FFFFFF" strokeWidth="4" opacity="0.65" />
          </g>

          {/* MATCHING TUMBLE DRYER (x: 486..670) */}
          <g
            transform="translate(486, 394)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() =>
              openLaundryHub('dryer', 578, 650, 'Using Sriya’s Warm Tumble Dryer 🌀', 'INTERACTING')
            }
            onMouseEnter={() =>
              setTooltip({
                title: `Pastel Tumble Dryer (${
                  laundry.dryerRunning
                    ? `Drying ${Math.round(laundry.dryerProgress)}%`
                    : dryingCount > 0
                    ? `${dryingCount} drying/wet`
                    : 'Ready'
                })`,
                hint: 'Click to tumble-dry or hang clothes to air-dry 🌀',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="0" y="0" width="184" height="222" rx="14" fill="#FFFDF9" stroke="#FF9FCB" strokeWidth="3.5" />
            <rect x="0" y="0" width="184" height="42" rx="10" fill="#FFE6F2" />
            <circle cx="92" cy="21" r="11" fill="#FFF8F5" stroke="#303B60" strokeWidth="2" />
            <line x1="92" y1="21" x2="86" y2="14" stroke="#75BDF5" strokeWidth="2.5" />
            <rect x="116" y="11" width="56" height="20" rx="5" fill="#1E2642" />
            <text x="144" y="24" textAnchor="middle" fill="#FF9FCB" fontFamily="monospace" fontSize="9">
              {laundry.dryerRunning ? `${Math.round(laundry.dryerProgress)}%` : 'DRY'}
            </text>
            <circle cx="92" cy="130" r="62" fill="#FF9FCB" stroke="#303B60" strokeWidth="3.5" />
            <circle
              cx="92"
              cy="130"
              r="48"
              fill={laundry.dryerDoorOpen ? '#303B60' : laundry.dryerRunning ? '#FFE099' : '#FFF4F8'}
            />
            {laundry.dryerRunning && (
              <g className="animate-fan-spin" style={{ transformOrigin: '92px 130px' }}>
                <rect x="66" y="112" width="26" height="20" rx="6" fill="#A8D8FF" />
                <rect x="94" y="130" width="24" height="20" rx="6" fill="#CDBBFF" />
              </g>
            )}
            <path d="M 64 102 Q 82 88 106 96" fill="none" stroke="#FFFFFF" strokeWidth="4" opacity="0.65" />
          </g>

          {/* ================= ZONE 3: 7-BASKET CLOTHES SORTING STATION (x: 694..910) ================= */}
          <g
            transform="translate(694, 394)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() =>
              openLaundryHub('sort', 802, 650, 'Sorting laundry into 7 labeled pastel baskets 🧺', 'FOLDING_LAUNDRY')
            }
            onMouseEnter={() =>
              setTooltip({
                title: `7-Basket Sorting Station (${dirtyCount} dirty/sorted items)`,
                hint: 'Click to sort Whites, Darks, Colors, Delicates, Towels, Bedsheets & Gym 🧺',
                accent: 'lavender',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Boutique Sorting Counter Frame */}
            <rect x="0" y="0" width="216" height="222" rx="12" fill="#FFFDF9" stroke="#303B60" strokeWidth="3" />
            <rect x="-4" y="-8" width="224" height="16" rx="6" fill="#FFE6F2" stroke="#E8C58E" strokeWidth="2" />
            {/* Wicker Dirty Hamper Sitting on Top */}
            <g transform="translate(16, -54)">
              <rect x="0" y="10" width="54" height="38" rx="7" fill="#F4DFC8" stroke="#303B60" strokeWidth="1.8" />
              <rect x="6" y="4" width="42" height="8" rx="4" fill="#FF9FCB" />
            </g>
            <text x="142" y="-18" textAnchor="middle" fill="#303B60" fontFamily="'Silkscreen', monospace" fontSize="9">
              SORT BASKETS
            </text>

            {/* 7 Miniature Color-Coded Labeled Pastel Baskets (4 on top row, 3 on bottom row) */}
            {LAUNDRY_BASKET_CATEGORIES.map((cat, idx) => {
              const row = idx < 4 ? 0 : 1;
              const col = idx < 4 ? idx : idx - 4;
              const bx = row === 0 ? 12 + col * 49 : 24 + col * 58;
              const by = row === 0 ? 32 : 124;
              const bw = row === 0 ? 44 : 52;
              const count = laundry.garments.filter(
                (g) => g.stage === 'sorted-basket' && g.category === cat.id
              ).length;
              return (
                <g key={cat.id} transform={`translate(${bx}, ${by})`}>
                  {count > 0 && (
                    <ellipse cx={bw / 2} cy="4" rx={bw * 0.36} ry="7" fill={cat.color} stroke="#303B60" strokeWidth="1" />
                  )}
                  <rect
                    x="0"
                    y="6"
                    width={bw}
                    height="62"
                    rx="7"
                    fill={cat.color}
                    stroke="#303B60"
                    strokeWidth="1.6"
                  />
                  <rect x="4" y="22" width={bw - 8} height="16" rx="3" fill="#FFFFFF" opacity="0.9" />
                  <text
                    x={bw / 2}
                    y="33"
                    textAnchor="middle"
                    fill="#303B60"
                    fontFamily="monospace"
                    fontSize="7"
                    fontWeight="bold"
                  >
                    {cat.label.slice(0, 5).toUpperCase()}
                  </text>
                  {count > 0 && (
                    <circle cx={bw - 8} cy="12" r="7" fill="#FF6FAD" />
                  )}
                  {count > 0 && (
                    <text x={bw - 8} y="15" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="bold">
                      {count}
                    </text>
                  )}
                </g>
              );
            })}
          </g>

          {/* ================= ZONE 4: IRONING, STEAMING & HANGING GARMENT RACK (x: 928..1116) ================= */}
          <g
            transform="translate(928, 304)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() =>
              openLaundryHub('iron', 1022, 650, 'Ironing & steaming Sriya’s outfits 💨', 'IRONING')
            }
            onMouseEnter={() =>
              setTooltip({
                title: 'Ironing Board, Garment Steamer & Hanging Rack',
                hint: 'Click to iron, steam & hang delicate clothes 💨',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Hanging Wooden & Gold Clothes Rack Behind Ironing Board */}
            <rect x="10" y="10" width="168" height="8" rx="4" fill="#E8C58E" stroke="#303B60" strokeWidth="1.5" />
            <rect x="16" y="18" width="8" height="292" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.4" />
            <rect x="164" y="18" width="8" height="292" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.4" />
            {/* Hung Pastel Garments (reacts to live air-dried/ironed items + boutique defaults) */}
            {(airDryingItems.length > 0
              ? airDryingItems.slice(0, 3)
              : [
                  { id: 'h-1', color: '#FF9FCB' },
                  { id: 'h-2', color: '#A8D8FF' },
                  { id: 'h-3', color: '#CDBBFF' },
                ]
            ).map((h, i) => {
              const hx = 36 + i * 42;
              return (
                <g key={h.id}>
                  <polygon
                    points={`${hx + 16},18 ${hx + 2},34 ${hx + 30},34`}
                    fill="none"
                    stroke="#E8C58E"
                    strokeWidth="2.5"
                  />
                  <rect
                    x={hx}
                    y="34"
                    width="32"
                    height="78"
                    rx="6"
                    fill={h.color}
                    stroke="#303B60"
                    strokeWidth="1.6"
                  />
                </g>
              );
            })}

            {/* Upright Pastel Garment Steamer */}
            <g transform="translate(128, 170)">
              <rect x="6" y="88" width="38" height="52" rx="10" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.8" />
              <line x1="25" y1="88" x2="25" y2="12" stroke="#303B60" strokeWidth="3" />
              <rect x="14" y="4" width="22" height="12" rx="4" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.5" />
            </g>

            {/* Pastel Ironing Board & Steam Iron */}
            <g transform="translate(0, 198)">
              <line x1="22" y1="30" x2="108" y2="112" stroke="#E8C58E" strokeWidth="5" />
              <line x1="108" y1="30" x2="22" y2="112" stroke="#E8C58E" strokeWidth="5" />
              <path
                d="M 4 22 Q 4 12 22 12 L 122 12 Q 134 12 134 22 Q 134 32 122 32 L 22 32 Q 4 32 4 22 Z"
                fill="#FFE6F2"
                stroke="#303B60"
                strokeWidth="2.2"
              />
              {/* Cute Pastel Steam Iron */}
              <polygon
                points="22,12 64,12 56,-6 32,-6"
                fill={
                  laundry.ironHeat === 'high'
                    ? '#FF6FAD'
                    : laundry.ironHeat === 'medium'
                    ? '#A8D8FF'
                    : '#7CE0B8'
                }
                stroke="#303B60"
                strokeWidth="1.8"
              />
              {/* Water Spray Bottle */}
              <rect x="86" y="-12" width="14" height="24" rx="4" fill="#D9EEFF" stroke="#303B60" strokeWidth="1.3" />
              <rect x="89" y="-18" width="12" height="6" rx="2" fill="#FF9FCB" />
            </g>
          </g>

          {/* ================= ZONE 5: CLOTHING CARE & REPAIR CORNER (x: 1132..1238) ================= */}
          <g
            transform="translate(1132, 378)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() =>
              openLaundryHub('care', 1184, 650, 'Mending & caring for clothes at the Sewing Corner 🧵', 'SEWING')
            }
            onMouseEnter={() =>
              setTooltip({
                title: 'Clothing Care & Repair Corner (Sewing Machine · Lint Roller · Shoe Kit)',
                hint: 'Click to sew buttons, add patches, de-lint & clean shoes 🧵',
                accent: 'lavender',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Rainbow Thread Spools Pegboard */}
            <rect x="6" y="-66" width="94" height="50" rx="8" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="2" />
            {['#FF6FAD', '#A8D8FF', '#CDBBFF', '#7CE0B8', '#FFD1A8'].map((tc, i) => (
              <rect
                key={tc}
                x={14 + i * 16}
                y="-52"
                width="10"
                height="22"
                rx="3"
                fill={tc}
                stroke="#303B60"
                strokeWidth="1.2"
              />
            ))}

            {/* Pastel Sewing & Care Desk */}
            <rect x="0" y="64" width="106" height="174" rx="10" fill="#FFFDF9" stroke="#303B60" strokeWidth="2.8" />
            <rect x="10" y="78" width="86" height="44" rx="6" fill="#EFE6FF" stroke="#CDBBFF" strokeWidth="1.6" />
            <rect x="10" y="132" width="86" height="92" rx="6" fill="#FFE6F2" stroke="#FF9FCB" strokeWidth="1.6" />
            <circle cx="53" cy="100" r="3.5" fill="#E8C58E" />
            <circle cx="53" cy="176" r="3.5" fill="#E8C58E" />

            {/* Cute Pastel Pink Sewing Machine Sitting on Top of Desk */}
            <g transform="translate(12, 16)">
              <rect x="0" y="38" width="68" height="10" rx="4" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.8" />
              <rect x="44" y="6" width="22" height="34" rx="5" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.8" />
              <rect x="8" y="6" width="56" height="14" rx="5" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.8" />
              <rect x="12" y="20" width="8" height="14" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.2" />
              <circle cx="55" cy="14" r="4" fill="#FFF8F5" />
            </g>
            {/* Mini Lint Roller */}
            <rect x="86" y="42" width="10" height="22" rx="3" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.3" />
          </g>

          {/* Render Folding Island in behindCharacter when Sriya stands IN FRONT of it */}
          {characterInFrontOfIsland && foldingIslandNode}
        </g>
      }
      inFrontOfCharacter={
        <g className="pixel-crisp">
          {/* Render Folding Island in front of Sriya when she walks BEHIND it! */}
          {!characterInFrontOfIsland && foldingIslandNode}
        </g>
      }
    />
  );
};
