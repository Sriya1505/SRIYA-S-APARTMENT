import React, { useEffect, useState } from 'react';
import { useCharacterState } from '../../character/CharacterStateManager';
import { useApartment } from '../../context/ApartmentContext';
import { DiningBuffet } from '../../dining/DiningBuffet';
import { useDining } from '../../dining/DiningInteractionSystem';
import { DiningLighting } from '../../dining/DiningLighting';
import { DiningTable } from '../../dining/DiningTable';
import { useKitchen } from '../../kitchen/CookingController';
import { getRoomPalette } from '../engine/EnvironmentDefs';
import { RoomShell } from '../engine/RoomShell';
import { SkyWindowSprite } from '../engine/SkyWindowSprite';

/**
 * Sriya's Luxury Pinterest-Inspired Pastel Dining Room & Modern European Café Corner.
 * Connected live to Kitchen served dishes, ingredients, glassware, buffet tableware,
 * day/evening/night lighting, and free table customization.
 */
export const DiningRoom: React.FC = () => {
  const {
    state,
    toggleFurnitureFlag,
    moveCharacterTo,
    setActivePanel,
    setTooltip,
    pushToast,
    showHotspots,
  } = useApartment();
  const { playTransientAnim } = useCharacterState();
  const { servedDishes } = useKitchen();
  const {
    dining,
    setActiveTab,
    updateDiningStyle,
    pullOutChair,
    waterDiningWindowPlants,
  } = useDining();

  const pal = getRoomPalette(state.timeOfDay);
  const { diningLightOn } = state.furniture;
  const [clockText, setClockText] = useState('12:00');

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

  const openDiningHub = (tab: 'dine' | 'cafe' | 'buffet' | 'style') => {
    setActiveTab(tab);
    setActivePanel('dining');
  };

  return (
    <RoomShell
      floorPattern="wood"
      ambientDim={!diningLightOn && !dining.candlesLit}
      behindCharacter={
        <g className="pixel-crisp">
          {/* ELEGANT WAINSCOTING FEATURE WALL & EUROPEAN MOULDING PANELS */}
          <rect
            x="412"
            y="88"
            width="586"
            height="536"
            rx="18"
            fill={pal.isNight ? '#272C52' : '#FFF4F8'}
            opacity="0.82"
          />
          <rect
            x="426"
            y="102"
            width="558"
            height="508"
            rx="12"
            fill="none"
            stroke="#E8C58E"
            strokeWidth="2"
            opacity="0.7"
          />

          {/* ==================== FAR LEFT WALL DECOR (ARTWORK, MIRROR, CLOCK & PLANT) ==================== */}
          {/* Framed Pastel Floral Rose Painting */}
          <g>
            <rect x="112" y="150" width="114" height="142" rx="8" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="3" />
            <rect x="122" y="160" width="94" height="122" rx="4" fill="#FFEBF4" />
            {/* Botanical Vase & Pastel Roses */}
            <rect x="157" y="226" width="24" height="36" rx="6" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />
            <circle cx="156" cy="214" r="12" fill="#FF9FCB" />
            <circle cx="170" cy="204" r="13" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="1.5" />
            <circle cx="182" cy="216" r="11" fill="#FF6FAD" />
            <circle cx="164" cy="222" r="7" fill="#7CE0B8" />
          </g>

          {/* Statement Gold-Framed Statement Clock Above Left Wall */}
          <g>
            <circle cx="169" cy="356" r="36" fill="#E8C58E" stroke="#303B60" strokeWidth="1.8" />
            <circle cx="169" cy="356" r="30" fill="#FFFDF9" />
            <text
              x="169"
              y="361"
              textAnchor="middle"
              fill="#303B60"
              fontFamily="'Silkscreen', monospace"
              fontSize="10"
              fontWeight="bold"
            >
              {clockText}
            </text>
          </g>

          {/* Arched Gold Decorative Mirror Above Buffet + Minimalist Print */}
          <g>
            <path
              d="M 526 206 L 526 146 Q 586 98 646 146 L 646 206 Z"
              fill="#EBF6FF"
              stroke="#E8C58E"
              strokeWidth="4"
            />
            <polygon points="538,196 576,124 598,124 560,196" fill="#FFFFFF" opacity="0.55" />
          </g>

          {/* ==================== UPGRADED WINDOW WITH LONG CURTAINS, TIEBACKS & PLANTS ==================== */}
          <SkyWindowSprite
            x={746}
            y={128}
            width={220}
            height={224}
            timeOfDay={state.timeOfDay}
            weather={state.weather}
            curtainsOpen={dining.curtainsOpen}
            clipId="luxuryDiningWindowClip"
          />

          {/* Gold Curtain Rod & Long Flowing Pastel Pink / Cream Drapes with Tiebacks */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              updateDiningStyle({ curtainsOpen: !dining.curtainsOpen });
              pushToast('🪟', dining.curtainsOpen ? 'Drew pastel dining drapes closed' : 'Opened dining curtains to let sunlight in ☀️');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Pastel Dining Drapes & Tiebacks',
                hint: 'Click to open or close the dining room curtains 🪟',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="726" y="116" width="260" height="8" rx="4" fill="#E8C58E" stroke="#303B60" strokeWidth="1.2" />
            <circle cx="726" cy="120" r="6" fill="#D4A85E" />
            <circle cx="986" cy="120" r="6" fill="#D4A85E" />
            {/* Left Long Flowing Curtain */}
            <path
              d={
                dining.curtainsOpen
                  ? 'M 734 124 L 774 124 L 764 260 L 780 416 L 732 416 Z'
                  : 'M 734 124 L 856 124 L 856 416 L 732 416 Z'
              }
              fill="#FFE0EE"
              stroke="#FF9FCB"
              strokeWidth="1.8"
              opacity="0.95"
            />
            {/* Right Long Flowing Curtain */}
            <path
              d={
                dining.curtainsOpen
                  ? 'M 938 124 L 978 124 L 980 416 L 932 416 L 948 260 Z'
                  : 'M 856 124 L 978 124 L 980 416 L 856 416 Z'
              }
              fill="#FFE0EE"
              stroke="#FF9FCB"
              strokeWidth="1.8"
              opacity="0.95"
            />
            {dining.curtainsOpen && (
              <>
                <rect x="734" y="256" width="34" height="7" rx="3" fill="#E8C58E" />
                <rect x="944" y="256" width="34" height="7" rx="3" fill="#E8C58E" />
              </>
            )}
          </g>

          {/* Sunlit Window Sill Flower Pots (Interactive Watering!) */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              waterDiningWindowPlants();
              pushToast('🌸', `Watered dining window roses & ivy (${dining.windowPlantsWatered + 1}× cared for ♡)`);
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Window Sill Flower Pots',
                hint: 'Click to water Sriya’s dining window plants 💧',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="738" y="352" width="236" height="11" rx="4" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1.5" />
            <rect x="784" y="334" width="24" height="18" rx="4" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
            <circle cx="796" cy="326" r="8" fill="#6BD490" />
            <circle cx="796" cy="322" r="4" fill="#FF6FAD" />
            <rect x="844" y="336" width="24" height="16" rx="4" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />
            <circle cx="856" cy="328" r="8" fill="#7CE0B8" />
            <rect x="902" y="334" width="24" height="18" rx="4" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.2" />
            <circle cx="914" cy="326" r="8" fill="#5CC99F" />
            <circle cx="914" cy="322" r="4" fill="#FFF8F5" />
          </g>

          {/* ==================== LUXURY BUFFET CABINET & EUROPEAN CAFÉ CORNER ==================== */}
          <DiningBuffet
            isNight={pal.isNight}
            buffetOpen={dining.buffetOpen}
            onOpenBuffet={() => {
              moveCharacterTo(586, 656, 'idle', 'Selecting fine tableware from Buffet Cabinet 🏺');
              playTransientAnim('INTERACTING', 900);
              openDiningHub('buffet');
            }}
            onOpenCafe={() => {
              moveCharacterTo(1110, 656, 'idle', 'Brewing fresh coffee & tea at Café Corner ☕');
              playTransientAnim('SERVING', 1100);
              openDiningHub('cafe');
            }}
            onHover={setTooltip}
          />

          {/* ==================== GRAND CRYSTAL CHANDELIER, PENDANTS & WALL SCONCES ==================== */}
          <DiningLighting
            timeOfDay={state.timeOfDay}
            chandelierOn={diningLightOn}
            sconcesOn={dining.sconcesOn}
            candlesLit={dining.candlesLit}
            onToggleChandelier={() =>
              toggleFurnitureFlag(
                'diningLightOn',
                ['✨', 'Crystal dining chandelier ON!'],
                ['🕯️', 'Chandelier dimmed for cozy candlelight']
              )
            }
            onToggleSconces={() => {
              updateDiningStyle({ sconcesOn: !dining.sconcesOn });
              pushToast('🕯️', dining.sconcesOn ? 'Wall sconces dimmed' : 'Warm gold wall sconces ON ✨');
            }}
            onHover={setTooltip}
          />

          {/* ==================== MAIN LUXURY DINING TABLE, 6 CHAIRS & LIVE SERVED DISHES ==================== */}
          <DiningTable
            dining={dining}
            servedDishes={servedDishes}
            showHotspots={showHotspots}
            onOpenDiningModal={() => openDiningHub(servedDishes.length > 0 ? 'dine' : 'style')}
            onSitAtChair={(chairIdx, sitX, sitY) => {
              pullOutChair(chairIdx);
              moveCharacterTo(
                sitX,
                sitY,
                'sitting',
                servedDishes.length > 0
                  ? `Seated to enjoy ${servedDishes[0].name} 🍽️`
                  : 'Seated at the luxury pastel dining table ✨'
              );
              playTransientAnim(servedDishes.length > 0 ? 'EATING' : 'SITTING', 1600);
              pushToast('🪑', 'Pulled out chair & seated comfortably at the dining table!');
            }}
            onHover={setTooltip}
          />

          {/* Lush Indoor Corner Olive / Monstera Plants Framing the Dining Room (Clear of Left & Right Doors!) */}
          <g className="animate-leaf-sway">
            <rect x="184" y="554" width="44" height="62" rx="6" fill="#FFF8F5" stroke="#E8C58E" strokeWidth="1.6" />
            <circle cx="196" cy="532" r="16" fill="#7CE0B8" />
            <circle cx="216" cy="530" r="16" fill="#5CC99F" />
            <circle cx="206" cy="512" r="14" fill="#8EEBC6" />
          </g>
          <g className="animate-leaf-sway">
            <rect x="1208" y="554" width="44" height="62" rx="6" fill="#FFE6F2" stroke="#FF9FCB" strokeWidth="1.6" />
            <circle cx="1220" cy="532" r="16" fill="#6BD490" />
            <circle cx="1240" cy="530" r="16" fill="#7CE0B8" />
            <circle cx="1230" cy="512" r="14" fill="#FF9FCB" />
          </g>
        </g>
      }
    />
  );
};
