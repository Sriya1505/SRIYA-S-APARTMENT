import React from 'react';
import { DEFAULT_GYM_APPEARANCE_PATCH } from '../character/characterTypes';
import { useCharacterState } from '../character/CharacterStateManager';
import { PlayerCharacter } from '../character/PlayerCharacter';
import { useApartment } from '../context/ApartmentContext';
import { RoomShell } from '../components/engine/RoomShell';
import { SkyWindowSprite } from '../components/engine/SkyWindowSprite';
import { GYM_STATIONS, GymEquipmentId } from './FitnessCharacterAnimations';
import { GymEquipmentLayer } from './GymEquipment';
import { useGym } from './GymInteractionManager';

export const GymRoom: React.FC = () => {
  const {
    state,
    moveCharacterTo,
    setActivePanel,
    setTooltip,
    pushToast,
    isMusicPlaying,
    showHotspots,
  } = useApartment();

  const { appearance, applyAppearance, playTransientAnim } = useCharacterState();
  const {
    todayExercises,
    activeSession,
    gymLedOn,
    toggleGymLed,
    startEquipmentWorkout,
  } = useGym();

  const isNight = state.timeOfDay === 'night';
  const completedToday = todayExercises.filter((e) => e.completed).length;

  const handleActivateStation = (id: GymEquipmentId) => {
    const station = GYM_STATIONS[id];
    if (id === 'water-station') {
      moveCharacterTo(station.standX, station.standY, 'idle', 'Hydrating at the water station 💧');
      playTransientAnim('DRINKING', 2000);
      pushToast('💧', 'Refreshing water break! Stay hydrated');
      return;
    }
    if (id === 'digital-display') {
      moveCharacterTo(station.standX, station.standY, 'idle', 'Checking workout dashboard 📊');
      playTransientAnim('CHECKING_STATS', 1400);
      setActivePanel('gym-tracker');
      return;
    }
    if (id === 'speaker') {
      setActivePanel('music');
      return;
    }

    // Move protagonist directly to equipment position and begin animated workout!
    moveCharacterTo(station.standX, station.standY, 'idle', `Training: ${station.defaultExercise}`);
    startEquipmentWorkout(id);
    pushToast('💪', `Started ${station.defaultExercise} — use controls above to pause/rest/log!`);
  };

  const handleQuickGymOutfit = () => {
    applyAppearance({ ...appearance, ...DEFAULT_GYM_APPEARANCE_PATCH });
    playTransientAnim('CELEBRATING', 1200);
    pushToast('👟', 'Changed into Pastel Pink Gym Outfit & Ponytail!');
  };

  return (
    <RoomShell
      floorPattern="tile"
      ambientDim={!gymLedOn}
      behindCharacter={
        <g className="pixel-crisp">
          {/* Glowing Pink & Baby-Blue LED Ceiling Light Strips */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              toggleGymLed();
              pushToast('💡', gymLedOn ? 'Gym LED strips dimmed' : 'Gym LED strips ON ✨');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Studio LED Ceiling Strips',
                hint: 'Click to toggle pink & baby-blue gym lighting 💡',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect
              x="220"
              y="62"
              width="380"
              height="10"
              fill={gymLedOn ? '#FF91BD' : '#58628A'}
            />
            <rect
              x="840"
              y="62"
              width="380"
              height="10"
              fill={gymLedOn ? '#A8D8FF' : '#58628A'}
            />
            {gymLedOn && (
              <>
                <rect x="200" y="72" width="420" height="22" fill="#FF91BD" opacity="0.22" />
                <rect x="820" y="72" width="420" height="22" fill="#A8D8FF" opacity="0.22" />
              </>
            )}
          </g>

          {/* Floor-to-Ceiling Studio Window (Left Wall) */}
          <SkyWindowSprite
            x={136}
            y={94}
            width={260}
            height={386}
            timeOfDay={state.timeOfDay}
            weather={state.weather}
            curtainsOpen={true}
            clipId="gymTallWindowClip"
          />

          {/* LARGE WALL MIRROR LEFT (Live Protagonist Reflection!) */}
          <g>
            <rect x="424" y="122" width="198" height="358" fill="#FFFFFF" />
            <rect x="434" y="132" width="178" height="338" fill="#D9EEFF" />
            <g opacity="0.72">
              <PlayerCharacter
                x={522}
                y={438}
                facing="front"
                pose={state.character.pose}
                scale={3}
                showShadow={false}
              />
            </g>
            <polygon points="438,136 502,136 438,296" fill="#FFFFFF" opacity="0.34" />
          </g>

          {/* CENTER DIGITAL WORKOUT DISPLAY (REAL USER STATS ONLY — NO FAKE NUMBERS!) */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => handleActivateStation('digital-display')}
            onMouseEnter={() =>
              setTooltip({
                title: 'Digital Workout Tracker Display',
                hint: 'Click to open Workout Tracker & 11-Category Exercise Library 📊',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="644" y="122" width="156" height="128" fill="#FAF6EE" stroke="#C9A66B" strokeWidth="2.5" />
            <rect x="652" y="130" width="140" height="112" fill="#1D222B" />
            <rect x="652" y="130" width="140" height="16" fill="#C9A66B" />
            <text
              x="722"
              y="141"
              textAnchor="middle"
              fill="#1D222B"
              fontFamily="'Silkscreen', monospace"
              fontSize="7.4"
            >
              CAMEL CREW GYM
            </text>
            <text
              x="722"
              y="174"
              textAnchor="middle"
              fill="#A8D8FF"
              fontFamily="'Silkscreen', monospace"
              fontSize="16"
            >
              {activeSession
                ? `${String(Math.floor(activeSession.elapsedSeconds / 60)).padStart(2, '0')}:${String(activeSession.elapsedSeconds % 60).padStart(2, '0')}`
                : `${completedToday}/${todayExercises.length}`}
            </text>
            <text
              x="722"
              y="196"
              textAnchor="middle"
              fill="#FFC1DA"
              fontFamily="'Nunito', sans-serif"
              fontSize="9.5"
              fontWeight="700"
            >
              {activeSession
                ? activeSession.exerciseName.slice(0, 18)
                : todayExercises.length === 0
                ? 'No workouts logged'
                : 'Exercises completed'}
            </text>
            <rect x="676" y="212" width="92" height="18" rx="5" fill="#FF91BD" />
            <text
              x="722"
              y="224"
              textAnchor="middle"
              fill="#303B60"
              fontFamily="'Silkscreen', monospace"
              fontSize="8"
            >
              OPEN TRACKER
            </text>
            {showHotspots && (
              <circle cx="722" cy="186" r="24" fill="none" stroke="#FF91BD" strokeWidth="3" strokeDasharray="6 4" className="animate-hotspot-ring" />
            )}
          </g>

          {/* Motivational Fitness Posters below Display */}
          <g>
            <rect x="646" y="268" width="70" height="92" fill="#FFFFFF" />
            <rect x="652" y="274" width="58" height="80" fill="#FF91BD" />
            <text x="681" y="318" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="8">
              STRONG
            </text>
            <rect x="728" y="268" width="70" height="92" fill="#FFFFFF" />
            <rect x="734" y="274" width="58" height="80" fill="#A8D8FF" />
            <text x="763" y="318" textAnchor="middle" fill="#303B60" fontFamily="'Silkscreen', monospace" fontSize="8">
              GLOW
            </text>
          </g>

          {/* LARGE WALL MIRROR RIGHT */}
          <g>
            <rect x="822" y="122" width="198" height="358" fill="#FFFFFF" />
            <rect x="832" y="132" width="178" height="338" fill="#E8EAF2" />
            <polygon points="836,136 900,136 836,296" fill="#FFFFFF" opacity="0.45" />
          </g>

          {/* Wall-Mounted Shelves (Gloves, Water Bottles, Bands), Towel Rack & Quick Gym Outfit Locker */}
          <g>
            <rect x="1044" y="168" width="234" height="12" fill="#FFFFFF" />
            {/* Water bottles & gym gloves on shelf */}
            <rect x="1062" y="136" width="16" height="32" fill="#FF91BD" />
            <rect x="1086" y="140" width="16" height="28" fill="#A8D8FF" />
            <rect x="1116" y="148" width="24" height="20" fill="#CDBBFF" />
            <rect x="1152" y="148" width="24" height="20" fill="#FF91BD" />
            {/* Potted shelf plant */}
            <g className="animate-leaf-sway">
              <rect x="1216" y="142" width="32" height="26" fill="#A8D8FF" />
              <rect x="1222" y="122" width="10" height="20" fill="#5CC99F" />
              <rect x="1234" y="126" width="10" height="16" fill="#7CE0B8" />
            </g>

            {/* Towel Rack + Quick Gym Outfit Locker */}
            <g
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={handleQuickGymOutfit}
              onMouseEnter={() =>
                setTooltip({
                  title: 'Gym Locker & Towel Rack',
                  hint: 'Click to quick-change into Pastel Pink Gym Outfit & Ponytail 👟',
                  accent: 'pink',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              <rect x="1048" y="214" width="110" height="128" fill={isNight ? '#303B60' : '#FFFFFF'} />
              <rect x="1058" y="224" width="90" height="108" fill="#FFE6F2" />
              <text x="1103" y="268" textAnchor="middle" fill="#303B60" fontFamily="'Silkscreen', monospace" fontSize="8">
                GYM
              </text>
              <text x="1103" y="284" textAnchor="middle" fill="#FF6FAD" fontFamily="'Silkscreen', monospace" fontSize="8">
                OUTFIT
              </text>
              {/* Pastel Towels */}
              <rect x="1180" y="232" width="84" height="8" fill="#CDBBFF" />
              <rect x="1188" y="240" width="28" height="62" fill="#FF91BD" />
              <rect x="1226" y="240" width="28" height="54" fill="#A8D8FF" />
            </g>
          </g>

          {/* All Interactive Cardio, Strength & Accessory Equipment */}
          <GymEquipmentLayer
            activeEquipmentId={activeSession?.equipmentId ?? null}
            isActiveRunning={activeSession?.status === 'active'}
            isMusicPlaying={isMusicPlaying}
            showHotspots={showHotspots}
            onActivateStation={handleActivateStation}
            onHover={setTooltip}
          />
        </g>
      }
    />
  );
};
