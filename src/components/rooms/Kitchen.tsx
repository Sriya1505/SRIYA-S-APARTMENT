import React, { useState } from 'react';
import { useApartment } from '../../context/ApartmentContext';
import { getRoomPalette } from '../engine/EnvironmentDefs';
import { RoomShell } from '../engine/RoomShell';
import { SkyWindowSprite } from '../engine/SkyWindowSprite';

export const Kitchen: React.FC = () => {
  const {
    state,
    toggleFurnitureFlag,
    brewCoffee,
    startMicrowave,
    setActivePanel,
    setTooltip,
    pushToast,
    moveCharacterTo,
    showHotspots,
  } = useApartment();

  const pal = getRoomPalette(state.timeOfDay);
  const { fridgeOpen, stoveOn, coffeeBrewing, microwaveSeconds } = state.furniture;
  const [toastPopped, setToastPopped] = useState(false);

  const handleToaster = () => {
    setToastPopped(true);
    pushToast('🍞', 'Ding! Golden buttered pixel toast popped up!');
    window.setTimeout(() => setToastPopped(false), 1800);
  };

  return (
    <RoomShell
      floorPattern="tile"
      behindCharacter={
        <g className="pixel-crisp">
          {/* Upper Pastel Kitchen Cabinets */}
          <g>
            {[232, 376, 520, 998, 1142].map((cx, i) => (
              <g key={cx}>
                <rect x={cx} y="128" width="134" height="122" fill={pal.isNight ? '#3B4573' : '#FFF8F5'} />
                <rect x={cx + 8} y="136" width="118" height="106" fill={i % 2 === 0 ? '#FFE6F2' : '#D9EEFF'} />
                <rect x={cx + 54} y="222" width="26" height="6" fill="#FF6FAD" />
              </g>
            ))}
          </g>

          {/* Kitchen Window above Sink */}
          <SkyWindowSprite
            x={676}
            y={104}
            width={296}
            height={176}
            timeOfDay={state.timeOfDay}
            weather={state.weather}
            curtainsOpen={true}
            clipId="kitchenWindowClip"
          />

          {/* Hanging Kitchen Utensils Rack */}
          <g>
            <rect x="386" y="294" width="128" height="6" fill="#CDBBFF" />
            <rect x="404" y="300" width="6" height="36" fill="#FF9FCB" />
            <rect x="400" y="332" width="14" height="12" fill="#FF6FAD" />
            <rect x="442" y="300" width="6" height="38" fill="#A8D8FF" />
            <rect x="436" y="334" width="18" height="14" fill="#75BDF5" />
            <rect x="484" y="300" width="6" height="32" fill="#CDBBFF" />
            <rect x="478" y="330" width="18" height="10" fill="#FFF8F5" />
          </g>

          {/* Main Kitchen Countertop & Base Cabinets */}
          <rect x="220" y="454" width="1090" height="174" fill={pal.isNight ? '#37416E' : '#FFF8F5'} />
          <rect x="212" y="446" width="1106" height="16" fill="#FF9FCB" />
          {/* Sink Basin (Under Window) */}
          <rect x="756" y="448" width="136" height="14" fill="#A8D8FF" />
          <rect x="818" y="408" width="10" height="40" fill="#CDBBFF" />
          <rect x="802" y="408" width="26" height="8" fill="#CDBBFF" />
          <rect x="804" y="422" width="4" height="18" fill="#D9EEFF" className="animate-steam-1" />

          {/* CLICKABLE PASTEL REFRIGERATOR (Left of Counter) */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              moveCharacterTo(250, 675, 'cooking', 'Checking ingredients in fridge 🍓');
              toggleFurnitureFlag(
                'fridgeOpen',
                ['🧊', 'Fridge opened — fresh berries, milk, eggs & cake!'],
                ['🧊', 'Fridge closed']
              );
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Pastel Retro Refrigerator',
                hint: fridgeOpen ? 'Click to close fridge' : 'Click to open & inspect food items 🍓',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="192" y="276" width="164" height="352" fill="#A8D8FF" />
            <rect x="200" y="284" width="148" height="336" fill="#D9EEFF" />
            {fridgeOpen ? (
              <g>
                <rect x="210" y="294" width="128" height="316" fill="#FFF8F5" />
                {/* Food Shelves Inside */}
                <rect x="216" y="346" width="116" height="6" fill="#A8D8FF" />
                <rect x="216" y="426" width="116" height="6" fill="#A8D8FF" />
                <rect x="216" y="506" width="116" height="6" fill="#A8D8FF" />
                {/* Strawberries, Milk Carton, Cake, Eggs */}
                <rect x="228" y="314" width="22" height="30" fill="#FF6FAD" />
                <rect x="260" y="312" width="24" height="32" fill="#A8D8FF" />
                <rect x="294" y="318" width="26" height="26" fill="#FF9FCB" />
                <rect x="228" y="384" width="38" height="38" fill="#FFE6F2" />
                <rect x="236" y="392" width="22" height="12" fill="#FF6FAD" />
                <rect x="282" y="390" width="36" height="32" fill="#CDBBFF" />
                <rect x="234" y="466" width="32" height="34" fill="#7CE0B8" />
                <rect x="278" y="472" width="38" height="28" fill="#FFD1E3" />
              </g>
            ) : (
              <>
                <rect x="200" y="438" width="148" height="5" fill="#A8D8FF" />
                <rect x="328" y="348" width="8" height="54" fill="#FF6FAD" />
                <rect x="328" y="468" width="8" height="54" fill="#FF6FAD" />
                {/* Cute Fridge Magnets */}
                <rect x="226" y="322" width="18" height="18" fill="#FF9FCB" />
                <rect x="256" y="330" width="24" height="16" fill="#FFF8F5" />
                <rect x="234" y="356" width="14" height="14" fill="#CDBBFF" />
              </>
            )}
            {showHotspots && (
              <circle cx="274" cy="442" r="24" fill="none" stroke="#FF6FAD" strokeWidth="3" strokeDasharray="6 4" className="animate-hotspot-ring" />
            )}
          </g>

          {/* CLICKABLE STOVE & OVEN */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              moveCharacterTo(470, 675, 'cooking', stoveOn ? 'Turned stove OFF' : 'Simmering cozy soup on stove 🍳');
              toggleFurnitureFlag(
                'stoveOn',
                ['🔥', 'Stove burners ON — pot is simmering!'],
                ['🍳', 'Stove turned OFF']
              );
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Pastel Stove & Oven',
                hint: stoveOn ? 'Simmering! Click to turn OFF' : 'Click to turn stove ON 🔥',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="404" y="462" width="146" height="166" fill="#FFE6F2" />
            {/* Oven Window */}
            <rect x="424" y="502" width="106" height="84" fill="#303B60" />
            <rect x="434" y="512" width="86" height="64" fill={stoveOn ? '#FF9FCB' : '#232B4D'} opacity={stoveOn ? 0.55 : 1} />
            {/* Knobs */}
            {[424, 452, 480, 508].map((kx) => (
              <rect key={kx} x={kx} y="476" width="14" height="12" fill={stoveOn ? '#FF6FAD' : '#CDBBFF'} />
            ))}
            {/* Cute Pastel Pot & Skillet on Burners */}
            <rect x="418" y="408" width="52" height="38" fill="#FF9FCB" />
            <rect x="414" y="402" width="60" height="8" fill="#FF6FAD" />
            <rect x="484" y="426" width="54" height="20" fill="#303B60" />
            {stoveOn && (
              <g>
                {/* Animated Flames & Steam */}
                <rect x="426" y="442" width="36" height="6" fill="#75BDF5" className="animate-twinkle" />
                <rect x="492" y="442" width="38" height="6" fill="#FF6FAD" className="animate-twinkle" />
                <rect x="434" y="382" width="6" height="16" fill="#FFF8F5" className="animate-steam-1" />
                <rect x="450" y="376" width="6" height="18" fill="#FFD1E3" className="animate-steam-2" />
              </g>
            )}
          </g>

          {/* CLICKABLE COFFEE MACHINE */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={brewCoffee}
            onMouseEnter={() =>
              setTooltip({
                title: 'Pastel Espresso Machine',
                hint: 'Click to brew a fresh Sakura Latte ☕',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="590" y="370" width="76" height="76" fill="#FF9FCB" />
            <rect x="598" y="378" width="60" height="24" fill="#FFF8F5" />
            <rect x="610" y="384" width="10" height="10" fill="#7CE0B8" />
            <rect x="628" y="384" width="10" height="10" fill="#FF6FAD" />
            <rect x="606" y="408" width="44" height="36" fill="#303B60" />
            {/* Espresso Mug */}
            <rect x="618" y="422" width="20" height="22" fill="#FFF8F5" />
            {coffeeBrewing && (
              <g>
                <rect x="626" y="408" width="4" height="16" fill="#C97B59" />
                <rect x="620" y="352" width="5" height="14" fill="#FFF8F5" className="animate-steam-1" />
                <rect x="632" y="346" width="5" height="16" fill="#FFD1E3" className="animate-steam-2" />
              </g>
            )}
          </g>

          {/* CLICKABLE MICROWAVE WITH LIVE TIMER */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => startMicrowave(15)}
            onMouseEnter={() =>
              setTooltip({
                title: 'Pastel Microwave',
                hint:
                  microwaveSeconds > 0
                    ? `Heating... ${microwaveSeconds}s remaining`
                    : 'Click to start a 15-second warm-up timer ⏲️',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="942" y="376" width="118" height="70" fill="#A8D8FF" />
            <rect
              x="952"
              y="386"
              width="66"
              height="50"
              fill={microwaveSeconds > 0 ? '#FFE8A3' : '#303B60'}
            />
            <rect x="1024" y="386" width="28" height="20" fill="#303B60" />
            <text
              x="1038"
              y="400"
              textAnchor="middle"
              fill="#7CE0B8"
              fontFamily="'Silkscreen', monospace"
              fontSize="8"
            >
              {microwaveSeconds > 0 ? `0:${String(microwaveSeconds).padStart(2, '0')}` : '0:00'}
            </text>
            <rect x="1026" y="412" width="24" height="22" fill="#FF9FCB" />
          </g>

          {/* CLICKABLE INGREDIENTS & VIRTUAL RECIPE STATION */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              moveCharacterTo(1140, 680, 'cooking', 'Crafting a pastel recipe 🍰');
              setActivePanel('cooking');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Ingredients & Recipe Counter',
                hint: 'Click to open Virtual Recipe-Making System 🍰',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Fruit Basket */}
            <rect x="1086" y="418" width="66" height="28" fill="#CDBBFF" />
            <rect x="1094" y="404" width="16" height="16" fill="#FF6FAD" />
            <rect x="1114" y="400" width="16" height="20" fill="#FF9FCB" />
            <rect x="1132" y="406" width="14" height="14" fill="#7CE0B8" />
            {/* Mixing Bowl & Cutting Board */}
            <rect x="1168" y="426" width="52" height="20" fill="#FFF8F5" />
            <rect x="1174" y="416" width="40" height="12" fill="#FF9FCB" />
            {showHotspots && (
              <circle cx="1146" cy="422" r="24" fill="none" stroke="#FF6FAD" strokeWidth="3" strokeDasharray="6 4" className="animate-hotspot-ring" />
            )}
          </g>

          {/* Clickable Cute Toaster */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={handleToaster}
            onMouseEnter={() =>
              setTooltip({
                title: 'Pastel Pop-Up Toaster',
                hint: 'Click to pop crisp pixel toast! 🍞',
                accent: 'lavender',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {toastPopped && (
              <rect x="1244" y="392" width="30" height="24" fill="#F2C088" />
            )}
            <rect x="1234" y="410" width="52" height="36" fill="#CDBBFF" />
            <rect x="1276" y="422" width="6" height="12" fill="#FF6FAD" />
          </g>
        </g>
      }
    />
  );
};
