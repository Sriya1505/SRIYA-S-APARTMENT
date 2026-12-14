import React, { useState } from 'react';
import { useCharacterState } from '../../character/CharacterStateManager';
import { useApartment } from '../../context/ApartmentContext';
import { useCustomization } from '../../editor/CustomizationContext';
import { useOS } from '../../os/OSContext';
import { OSAppId } from '../../os/osTypes';
import { RoomShell } from '../engine/RoomShell';
import { CeilingLight } from '../room/CeilingLight';
import { DeskAccessories } from '../room/DeskAccessories';
import { DeskMonitors } from '../room/DeskMonitors';
import { FloatingShelves } from '../room/FloatingShelves';
import { WallDecor } from '../room/WallDecor';
import { WindowSkyline } from '../room/WindowSkyline';

export const DeveloperRoom: React.FC = () => {
  const {
    state,
    cycleTimeOfDay,
    setActivePanel,
    setTooltip,
    pushToast,
    showHotspots,
    isMusicPlaying,
    typingPulse,
    activeKeyIndex,
    triggerKeyboardPulse,
    toggleFurnitureFlag,
    moveCharacterTo,
    walkToAndInteract,
    recordActivity,
  } = useApartment();

  const { openApp } = useOS();
  const { devRoomConfig } = useCustomization();
  const { playTransientAnim } = useCharacterState();

  const theme = state.timeOfDay === 'night' ? 'night' : 'day';
  const [pcBootFlash, setPcBootFlash] = useState(false);

  const sitAndLaunchComputer = (appId: OSAppId, statusMsg: string) => {
    walkToAndInteract(
      720,
      740,
      () => {
        moveCharacterTo(720, 725, 'coding', statusMsg);
        openApp(appId);
        setActivePanel('computer');
      },
      'DreamOS Computer'
    );
  };

  const handlePcBoot = () => {
    walkToAndInteract(
      1050,
      755,
      () => {
        setPcBootFlash(true);
        toggleFurnitureFlag(
          'pcBooted',
          ['🖥️', 'Gaming PC RGB Startup Sequence Activated! ✨'],
          ['🖥️', 'Gaming PC put into Sleep Mode']
        );
        recordActivity('Booted RGB Gaming PC in Dev Studio');
        window.setTimeout(() => setPcBootFlash(false), 1400);
      },
      'RGB Gaming PC'
    );
  };

  return (
    <RoomShell
      floorPattern="wood"
      behindCharacter={
        <g>
          <WindowSkyline theme={theme} />

          <CeilingLight
            theme={theme}
            onToggleTheme={cycleTimeOfDay}
            onHover={setTooltip}
            showHotspots={showHotspots}
          />

          <FloatingShelves
            theme={theme}
            onOpenBooks={() => setActivePanel('books')}
            onTapCloudLamp={() => pushToast('☁️', 'Dream Cloud Lamp sparkles softly on the dev shelf ✨')}
            onHover={setTooltip}
            showHotspots={showHotspots}
          />

          <WallDecor
            theme={theme}
            onOpenCalendar={() => setActivePanel('calendar')}
            onOpenNotes={() => sitAndLaunchComputer('notes', 'Writing notes on DreamOS 📝')}
            onOpenGithub={() => sitAndLaunchComputer('github', 'Checking real GitHub account 🐙')}
            onToggleTheme={cycleTimeOfDay}
            onHover={setTooltip}
            showHotspots={showHotspots}
          />

          <DeskMonitors
            theme={theme}
            typingPulse={typingPulse}
            onOpenCode={() => sitAndLaunchComputer('code', 'Coding in DreamCode Studio 💻')}
            onOpenDashboard={() => sitAndLaunchComputer('github', 'Using Virtual Computer Desktop 🖥️')}
            onOpenProjects={() => sitAndLaunchComputer('browser', 'Opening Pastel Browser 🌐')}
            onHover={setTooltip}
            showHotspots={showHotspots}
          />

          <DeskAccessories
            theme={theme}
            isMusicPlaying={isMusicPlaying}
            activeKeyIndex={activeKeyIndex}
            onPlantClick={() => pushToast('🌿', 'Desk sprout bloomed with sparkles!')}
            onHeadphonesClick={() => setActivePanel('music')}
            onKeyboardPress={(idx) => {
              moveCharacterTo(720, 725, 'coding', 'Typing on pastel mechanical keyboard ⚡');
              triggerKeyboardPulse(idx);
            }}
            onCoffeeClick={() => {
              playTransientAnim('DRINKING', 2000);
              pushToast('☕', 'Sipping warm pastel coffee with a happy smile!');
            }}
            onHover={setTooltip}
            showHotspots={showHotspots}
          />

          {/* Interactive RGB PC Startup Hitbox Overlay */}
          <g
            className="interactive-hotspot pixel-crisp"
            role="button"
            tabIndex={0}
            aria-label="Trigger Gaming PC RGB Startup"
            onClick={handlePcBoot}
            onMouseEnter={() =>
              setTooltip({
                title: 'Pastel RGB Gaming PC',
                hint: state.furniture.pcBooted
                  ? 'RGB Active ✨ — Click to toggle power / reboot'
                  : 'Click to trigger RGB Startup Animation!',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="1108" y="644" width="128" height="152" fill="transparent" />
            {pcBootFlash && (
              <rect
                x="1104"
                y="640"
                width="136"
                height="160"
                fill="none"
                stroke={devRoomConfig.rgbColor}
                strokeWidth="5"
                className="animate-pulse"
              />
            )}
          </g>

          {/* Mini Pastel Refrigerator (Right Side beside PC Tower) */}
          <g
            className="interactive-hotspot pixel-crisp"
            role="button"
            tabIndex={0}
            aria-label="Open Dev Studio Mini Fridge"
            onClick={() =>
              toggleFurnitureFlag(
                'miniFridgeOpen',
                ['🧃', 'Opened mini fridge — chilled drinks ready!'],
                ['🧃', 'Closed mini fridge']
              )
            }
            onMouseEnter={() =>
              setTooltip({
                title: 'Mini Pastel Fridge',
                hint: state.furniture.miniFridgeOpen
                  ? 'Cold drinks inside! Click to close'
                  : 'Click to open mini fridge 🧃',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="1282" y="688" width="84" height="120" fill="#A8D8FF" />
            <rect x="1286" y="692" width="76" height="112" fill="#D9EEFF" />
            {state.furniture.miniFridgeOpen ? (
              <g>
                <rect x="1292" y="700" width="64" height="96" fill="#FFF8F5" />
                <rect x="1300" y="718" width="14" height="24" fill="#FF9FCB" />
                <rect x="1320" y="718" width="14" height="24" fill="#A8D8FF" />
                <rect x="1338" y="722" width="12" height="20" fill="#CDBBFF" />
                <rect x="1294" y="746" width="60" height="4" fill="#D9EEFF" />
                <rect x="1304" y="762" width="22" height="20" fill="#FF6FAD" />
                <rect x="1332" y="764" width="16" height="18" fill="#7CE0B8" />
              </g>
            ) : (
              <>
                <rect x="1294" y="726" width="6" height="28" fill="#FF6FAD" />
                <rect x="1312" y="708" width="20" height="14" fill="#FF9FCB" />
                <rect x="1336" y="708" width="10" height="10" fill="#CDBBFF" />
              </>
            )}
          </g>

          {/* Ergonomic Customizable Gaming Chair */}
          <g
            className="interactive-hotspot pixel-crisp"
            role="button"
            tabIndex={0}
            aria-label="Sit in gaming chair and open Virtual Computer"
            onClick={() => sitAndLaunchComputer('code', 'Sitting at DreamOS Virtual Computer 💻')}
            onMouseEnter={() =>
              setTooltip({
                title: 'Ergonomic Gaming Chair',
                hint: 'Click to sit & launch the Virtual Computer OS 💻',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="656" y="628" width="128" height="118" fill={devRoomConfig.chairColor} />
            <rect x="668" y="638" width="104" height="98" fill="#FFF8F5" />
            <rect x="708" y="638" width="24" height="98" fill="#A8D8FF" />
            <rect x="688" y="684" width="64" height="22" fill={devRoomConfig.rgbColor} />
            <rect x="712" y="746" width="16" height="44" fill="#6E5FA8" />
            <rect x="664" y="786" width="112" height="10" fill="#8B7DC4" />
          </g>
        </g>
      }
    />
  );
};
