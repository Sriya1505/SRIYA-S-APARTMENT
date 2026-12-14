import React from 'react';
import { useCharacterState } from '../../character/CharacterStateManager';
import { useApartment } from '../../context/ApartmentContext';
import { getLibraryBook } from '../../library/BookCatalog';
import { useLibrary } from '../../library/LibraryContext';
import { getRoomPalette } from '../engine/EnvironmentDefs';
import { RoomShell } from '../engine/RoomShell';
import { SkyWindowSprite } from '../engine/SkyWindowSprite';

export const Bedroom: React.FC = () => {
  const {
    state,
    toggleFurnitureFlag,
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
    carriedBookId,
    placedBooks,
    placeCarriedBookAt,
    pickUpPlacedBook,
    setActiveBookId,
    setReaderOpenForBookId,
  } = useLibrary();

  const carriedBook = carriedBookId ? getLibraryBook(carriedBookId) : null;
  const bedsideBook = placedBooks.bedroomBedside
    ? getLibraryBook(placedBooks.bedroomBedside)
    : null;

  const pal = getRoomPalette(state.timeOfDay);
  const { bedLampOn, bedroomCurtainsOpen, alarms } = state.furniture;
  const activeAlarmCount = alarms.filter((a) => a.enabled).length;
  const isSleeping = state.character.pose === 'sleeping';

  const handleBedClick = () => {
    if (isSleeping) {
      moveCharacterTo(700, 740, 'idle', 'Woke up refreshed! ☀️');
      pushToast('☀️', 'Good morning! Stretched and ready');
    } else {
      walkToAndInteract(
        720,
        720,
        () => {
          moveCharacterTo(720, 560, 'sleeping', 'Taking a dreamy nap 💤');
          pushToast('💤', 'Tucked into pastel blankets... Zzz');
          recordActivity('Took a cozy nap in Bedroom');
        },
        'Cloud Pastel Bed'
      );
    }
  };

  return (
    <RoomShell
      floorPattern="wood"
      ambientDim={!bedLampOn}
      behindCharacter={
        <g className="pixel-crisp">
          {/* Large Bedroom Window with Animated Curtains */}
          <SkyWindowSprite
            x={216}
            y={104}
            width={344}
            height={228}
            timeOfDay={state.timeOfDay}
            weather={state.weather}
            curtainsOpen={bedroomCurtainsOpen}
            onToggleCurtains={() =>
              toggleFurnitureFlag(
                'bedroomCurtainsOpen',
                ['🪟', 'Bedroom curtains opened'],
                ['🪟', 'Bedroom curtains drawn for cozy sleep']
              )
            }
            onHover={setTooltip}
            clipId="bedroomWindowClip"
          />

          {/* Framed Dreamy Wall Art above Bed */}
          <g>
            <rect x="646" y="138" width="148" height="106" fill={pal.isNight ? '#4A5587' : '#FFF8F5'} />
            <rect x="654" y="146" width="132" height="90" fill="#CDBBFF" />
            <rect x="688" y="164" width="32" height="32" fill="#FFF8F5" />
            <rect x="700" y="160" width="24" height="24" fill="#CDBBFF" />
            <rect x="668" y="210" width="104" height="18" fill="#FF9FCB" />
          </g>

          {/* Cozy Pastel Rug */}
          <rect x="468" y="668" width="504" height="136" fill="#CDBBFF" opacity="0.72" />
          <rect x="488" y="684" width="464" height="104" fill="#FFF8F5" opacity="0.88" />
          <rect x="506" y="698" width="428" height="76" fill="#FFE6F2" opacity="0.85" />

          {/* Left Bedside Table & Alarm Clock */}
          <g>
            <rect x="444" y="534" width="96" height="96" fill={pal.isNight ? '#3C4673' : '#FFF8F5'} />
            <rect x="454" y="548" width="76" height="32" fill="#FFE6F2" />
            <rect x="480" y="560" width="24" height="6" fill="#FF6FAD" />
            <rect x="454" y="588" width="76" height="32" fill="#D9EEFF" />
            <rect x="480" y="600" width="24" height="6" fill="#A8D8FF" />

            {/* Clickable Alarm Clock */}
            <g
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => setActivePanel('alarm')}
              onMouseEnter={() =>
                setTooltip({
                  title: 'Pastel Alarm Clock',
                  hint: `${activeAlarmCount} alarm(s) active — Click to manage alarms ⏰`,
                  accent: 'pink',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              <rect x="466" y="498" width="52" height="36" fill="#FF9FCB" />
              <rect x="470" y="490" width="12" height="8" fill="#A8D8FF" />
              <rect x="502" y="490" width="12" height="8" fill="#A8D8FF" />
              <rect x="472" y="505" width="40" height="22" fill="#303B60" />
              <text
                x="492"
                y="520"
                textAnchor="middle"
                fill="#FF9FCB"
                fontFamily="'Silkscreen', monospace"
                fontSize="8.5"
              >
                {alarms[0]?.time ?? '07:30'}
              </text>
            </g>
          </g>

          {/* Large Aesthetic Pink & Blue Bed (Clickable for sleep animation!) */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={handleBedClick}
            onMouseEnter={() =>
              setTooltip({
                title: 'Cloud Pastel Bed',
                hint: isSleeping ? 'Click to wake up ☀️' : 'Click to tuck in & sleep 💤',
                accent: 'lavender',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Headboard */}
            <rect x="560" y="424" width="320" height="114" fill="#FF9FCB" />
            <rect x="574" y="438" width="292" height="86" fill="#FFE6F2" />
            {/* Pillows */}
            <rect x="590" y="496" width="112" height="44" fill="#FFF8F5" />
            <rect x="738" y="496" width="112" height="44" fill="#D9EEFF" />
            {/* Cute Bunny Plushie on Pillow */}
            <rect x="614" y="470" width="28" height="28" fill="#FFF8F5" />
            <rect x="618" y="454" width="7" height="16" fill="#FF9FCB" />
            <rect x="631" y="454" width="7" height="16" fill="#FF9FCB" />
            <rect x="620" y="480" width="4" height="4" fill="#303B60" />
            <rect x="632" y="480" width="4" height="4" fill="#303B60" />
            {/* Mattress & Pink/Blue Layered Quilt */}
            <rect x="554" y="534" width="332" height="150" fill="#FFF8F5" />
            <rect x="554" y="566" width="332" height="118" fill="#A8D8FF" />
            <rect x="554" y="566" width="332" height="32" fill="#FF9FCB" />
            {/* Quilt stitch stripes */}
            <rect x="576" y="614" width="288" height="8" fill="#D9EEFF" opacity="0.7" />
            <rect x="576" y="644" width="288" height="8" fill="#CDBBFF" opacity="0.6" />
            {/* Footboard */}
            <rect x="548" y="674" width="344" height="24" fill="#FF9FCB" />
            {showHotspots && (
              <circle cx="720" cy="596" r="28" fill="none" stroke="#FF6FAD" strokeWidth="3" strokeDasharray="6 4" className="animate-hotspot-ring" />
            )}
          </g>

          {/* Right Bedside Table & Toggleable Bedside Lamp */}
          <g>
            <rect x="900" y="534" width="96" height="96" fill={pal.isNight ? '#3C4673' : '#FFF8F5'} />
            <rect x="910" y="548" width="76" height="32" fill="#D9EEFF" />
            <rect x="936" y="560" width="24" height="6" fill="#A8D8FF" />
            <rect x="910" y="588" width="76" height="32" fill="#FFE6F2" />

            <g
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() =>
                toggleFurnitureFlag(
                  'bedLampOn',
                  ['💡', 'Bedside lamp ON — cozy glow!'],
                  ['🌙', 'Bedside lamp OFF — sweet dreams!']
                )
              }
              onMouseEnter={() =>
                setTooltip({
                  title: 'Bedside Mushroom Lamp',
                  hint: bedLampOn ? 'Click to switch lamp OFF' : 'Click to switch lamp ON',
                  accent: 'pink',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              {bedLampOn && (
                <circle cx="948" cy="492" r="95" fill="url(#lampGlowGrad)" style={{ pointerEvents: 'none' }} />
              )}
              <rect x="940" y="502" width="16" height="32" fill="#FFF8F5" />
              <rect x="920" y="476" width="56" height="28" fill={bedLampOn ? '#FF9FCB' : '#6A739C'} />
              <rect x="932" y="484" width="12" height="10" fill="#FFF8F5" opacity="0.65" />
            </g>

            {/* Bedside Table Book Placement Spot (Carry & Place Book from Personal Library!) */}
            {(bedsideBook || carriedBook) && (
              <g
                className="interactive-hotspot"
                role="button"
                tabIndex={0}
                onClick={() => {
                  if (carriedBook) {
                    placeCarriedBookAt('bedroomBedside');
                    playTransientAnim('INTERACTING', 900);
                    pushToast('📖', `Placed "${carriedBook.title}" on Sriya's bedside table!`);
                  } else if (bedsideBook) {
                    setActiveBookId(bedsideBook.id);
                    setReaderOpenForBookId(bedsideBook.id);
                    setActivePanel('books');
                  }
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  if (bedsideBook) {
                    pickUpPlacedBook('bedroomBedside');
                    pushToast('✋', `Picked up "${bedsideBook.title}" from the bedside table!`);
                  }
                }}
                onMouseEnter={() =>
                  setTooltip({
                    title: bedsideBook ? `Bedside Book · ${bedsideBook.title}` : 'Place Book on Bedside Table',
                    hint: carriedBook
                      ? `Click to set "${carriedBook.title}" on your nightstand`
                      : 'Click to read in bed (Right-click to pick up)',
                    accent: 'lavender',
                  })
                }
                onMouseLeave={() => setTooltip(null)}
              >
                {bedsideBook ? (
                  <g>
                    <rect
                      x="906"
                      y="520"
                      width="32"
                      height="14"
                      rx="2"
                      fill={bedsideBook.coverPalette.bg}
                      stroke="#FFF8F5"
                      strokeWidth="1.3"
                    />
                    <rect x="910" y="525" width="22" height="3" fill={bedsideBook.coverPalette.accent} />
                  </g>
                ) : (
                  <rect
                    x="906"
                    y="518"
                    width="34"
                    height="14"
                    rx="4"
                    fill="#FF9FCB"
                    fillOpacity="0.45"
                    stroke="#FF6FAD"
                    strokeWidth="1.5"
                    strokeDasharray="4 2"
                  />
                )}
              </g>
            )}
          </g>

          {/* Bedroom Wardrobe Cabinet (Clickable -> Outfit Panel, clear of Right Door!) */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => setActivePanel('wardrobe')}
            onMouseEnter={() =>
              setTooltip({
                title: 'Bedroom Wardrobe',
                hint: 'Click to change character outfits & accessories 👗',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="1008" y="346" width="142" height="282" fill={pal.isNight ? '#443B6E' : '#FFE6F2'} />
            <rect x="1018" y="358" width="58" height="254" fill={pal.isNight ? '#574C87' : '#FFF8F5'} />
            <rect x="1082" y="358" width="58" height="254" fill={pal.isNight ? '#574C87' : '#FFF8F5'} />
            <rect x="1066" y="478" width="6" height="24" fill="#FF6FAD" />
            <rect x="1088" y="478" width="6" height="24" fill="#A8D8FF" />
          </g>

          {/* Full-Length Dressing Mirror (Clickable -> Appearance Preview, clear of Right Wardrobe Door!) */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => setActivePanel('mirror')}
            onMouseEnter={() =>
              setTooltip({
                title: 'Pastel Dressing Mirror',
                hint: 'Click to admire your current outfit & look ✨',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="1166" y="388" width="84" height="236" fill="#FF9FCB" />
            <rect x="1176" y="398" width="64" height="216" fill="#D9EEFF" />
            <polygon points="1180,404 1208,404 1180,496" fill="#FFF8F5" opacity="0.55" />
            <polygon points="1220,496 1238,496 1180,608 1180,580" fill="#FFF8F5" opacity="0.35" />
          </g>

          {/* Bedroom Corner Plant */}
          <g className="animate-leaf-sway">
            <rect x="278" y="556" width="52" height="58" fill="#A8D8FF" />
            <rect x="272" y="548" width="64" height="10" fill="#75BDF5" />
            <rect x="294" y="488" width="14" height="62" fill="#5CC99F" />
            <rect x="274" y="498" width="24" height="18" fill="#7CE0B8" />
            <rect x="304" y="492" width="26" height="18" fill="#8EEBC6" />
          </g>
        </g>
      }
    />
  );
};
