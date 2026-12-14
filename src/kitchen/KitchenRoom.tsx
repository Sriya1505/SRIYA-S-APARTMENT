import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useCharacterState } from '../character/CharacterStateManager';
import { useApartment } from '../context/ApartmentContext';
import { getRoomPalette } from '../components/engine/EnvironmentDefs';
import { RoomShell } from '../components/engine/RoomShell';
import { SkyWindowSprite } from '../components/engine/SkyWindowSprite';
import { KITCHEN_STATIONS } from './CookingAnimations';
import { STEP_STOOL_HOME_POS, useKitchen } from './CookingController';
import { FoodRenderer } from './FoodRenderer';
import { StepStool } from './StepStool';
import {
  UPPER_CUPBOARD_ANCHORS,
  UpperCupboardId,
  findNearestUpperCupboard,
  isStoolAtHome,
} from './StepStoolInteraction';

export const KitchenRoom: React.FC = () => {
  const {
    state,
    activePanel,
    moveCharacterTo,
    walkToAndInteract,
    setWalkTarget,
    setActivePanel,
    setTooltip,
    pushToast,
    showHotspots,
  } = useApartment();

  const { playTransientAnim, setLockedAnim } = useCharacterState();

  const {
    appliances,
    activeSession,
    activeRecipe,
    currentFoodStage,
    servedDishes,
    dirtyDishesCount,
    counterDirty,
    groceryList,
    brewKitchenCoffee,
    drinkKitchenWater,
    toggleToaster,
    toggleRiceCooker,
    stepStoolPos,
    stepStoolCupboard,
    stepStoolActionPhase,
    activeCupboardZone,
    setStepStoolPosition,
    setStepStoolActionPhase,
    setActiveCupboardZone,
  } = useKitchen();

  const [charLiftY, setCharLiftY] = useState(0);
  const [targetCupboard, setTargetCupboard] = useState<UpperCupboardId | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearChoreographyTimers = useCallback(() => {
    for (const t of timersRef.current) window.clearTimeout(t);
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearChoreographyTimers();
      setLockedAnim(null);
      setStepStoolActionPhase('idle');
    };
  }, [clearChoreographyTimers, setLockedAnim, setStepStoolActionPhase]);

  const scheduleStep = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(fn, delayMs);
    timersRef.current.push(id);
  }, []);

  const pal = getRoomPalette(state.timeOfDay);

  const goToStation = (stationKey: keyof typeof KITCHEN_STATIONS, onArrive?: () => void) => {
    const st = KITCHEN_STATIONS[stationKey];
    walkToAndInteract(
      st.standX,
      st.standY,
      () => {
        moveCharacterTo(st.standX, st.standY, 'idle', st.statusText);
        playTransientAnim(st.animState, 1100);
        onArrive?.();
      },
      stationKey
    );
  };

  // Smooth non-teleporting Step Stool climb sequence onto an Upper Cupboard!
  const startStepStoolSequence = useCallback(
    (cupboardId: UpperCupboardId) => {
      if (stepStoolActionPhase !== 'idle' && stepStoolActionPhase !== 'standing-on-stool') return;
      clearChoreographyTimers();
      const anchor = UPPER_CUPBOARD_ANCHORS[cupboardId];
      setTargetCupboard(cupboardId);
      setActiveCupboardZone(cupboardId);

      // If stool is ALREADY placed in front of this upper cupboard, walk to it & climb directly!
      if (stepStoolCupboard === cupboardId) {
        setWalkTarget({ x: anchor.standX, y: anchor.standY });
        setStepStoolActionPhase('climbing-up');
        setLockedAnim('CLIMBING_STOOL');
        setCharLiftY(-16);
        scheduleStep(() => {
          setCharLiftY(-34);
          setStepStoolActionPhase('reaching-cupboard');
          setLockedAnim('REACHING_CUPBOARD');
          setActivePanel('kitchen-cupboard');
        }, 420);
        return;
      }

      // Otherwise: walk physically to stool -> bend & pick up -> carry to cupboard -> place -> climb up!
      setStepStoolActionPhase('walking-to-stool');
      setWalkTarget({ x: stepStoolPos.x, y: 662 });
      pushToast('🪜', `Sriya is getting the step stool for ${anchor.label}...`);

      scheduleStep(() => {
        setStepStoolActionPhase('picking-up');
        setLockedAnim('BENDING_PICKUP');
      }, 650);

      scheduleStep(() => {
        setStepStoolActionPhase('carrying-stool');
        setLockedAnim('CARRYING_STOOL');
        setWalkTarget({ x: anchor.standX, y: anchor.standY });
      }, 1150);

      scheduleStep(() => {
        setStepStoolActionPhase('placing-stool');
        setLockedAnim('BENDING_PICKUP');
        setStepStoolPosition({ x: anchor.stoolX, y: anchor.stoolY }, cupboardId);
      }, 1950);

      scheduleStep(() => {
        setStepStoolActionPhase('climbing-up');
        setLockedAnim('CLIMBING_STOOL');
        setCharLiftY(-16);
      }, 2400);

      scheduleStep(() => {
        setCharLiftY(-34);
        setStepStoolActionPhase('reaching-cupboard');
        setLockedAnim('REACHING_CUPBOARD');
        setActivePanel('kitchen-cupboard');
      }, 2820);
    },
    [
      stepStoolActionPhase,
      stepStoolCupboard,
      stepStoolPos.x,
      clearChoreographyTimers,
      setActiveCupboardZone,
      setWalkTarget,
      setStepStoolActionPhase,
      setLockedAnim,
      scheduleStep,
      setActivePanel,
      pushToast,
      setStepStoolPosition,
    ]
  );

  // Smooth Climb-Down & optional Return Stool to Storage choreography!
  const handleReturnStoolToStorage = useCallback(() => {
    clearChoreographyTimers();
    setStepStoolActionPhase('climbing-down');
    setLockedAnim('CLIMBING_STOOL');
    setCharLiftY(-16);

    scheduleStep(() => {
      setCharLiftY(0);
      setStepStoolActionPhase('picking-up');
      setLockedAnim('BENDING_PICKUP');
    }, 360);

    scheduleStep(() => {
      setStepStoolActionPhase('returning-stool');
      setLockedAnim('CARRYING_STOOL');
      setWalkTarget({ x: STEP_STOOL_HOME_POS.x, y: 662 });
    }, 820);

    scheduleStep(() => {
      setStepStoolPosition({ ...STEP_STOOL_HOME_POS }, null);
      setLockedAnim('BENDING_PICKUP');
    }, 1550);

    scheduleStep(() => {
      setLockedAnim(null);
      setStepStoolActionPhase('idle');
      setTargetCupboard(null);
      pushToast('🪜', 'Returned the step stool neatly beside the cabinets!');
    }, 1950);
  }, [
    clearChoreographyTimers,
    setStepStoolActionPhase,
    setLockedAnim,
    scheduleStep,
    setWalkTarget,
    setStepStoolPosition,
    pushToast,
  ]);

  // Automatically climb down smoothly whenever the Upper Cupboard modal is closed!
  useEffect(() => {
    if (
      activePanel !== 'kitchen-cupboard' &&
      (stepStoolActionPhase === 'reaching-cupboard' || stepStoolActionPhase === 'standing-on-stool')
    ) {
      setStepStoolActionPhase('climbing-down');
      setLockedAnim('CLIMBING_STOOL');
      setCharLiftY(-16);
      scheduleStep(() => {
        setCharLiftY(0);
        setLockedAnim(null);
        setStepStoolActionPhase('idle');
      }, 360);
    }
  }, [activePanel, stepStoolActionPhase, setStepStoolActionPhase, setLockedAnim, scheduleStep]);

  // Listen for custom "return-step-stool" event from Cupboard modal & "E" near upper cupboard!
  const nearestUpper = findNearestUpperCupboard(state.character.x, state.character.y);
  useEffect(() => {
    const onReturnEvt = () => handleReturnStoolToStorage();
    const onRequestUpperEvt = (ev: Event) => {
      const z = (ev as CustomEvent<UpperCupboardId>).detail;
      if (z) startStepStoolSequence(z);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (activePanel !== null || stepStoolActionPhase !== 'idle') return;
      if (e.key.toLowerCase() === 'e' && !e.repeat && nearestUpper) {
        e.preventDefault();
        e.stopImmediatePropagation();
        startStepStoolSequence(nearestUpper.id);
      }
    };
    window.addEventListener('sriya-return-step-stool', onReturnEvt);
    window.addEventListener('sriya-request-upper-cupboard', onRequestUpperEvt);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('sriya-return-step-stool', onReturnEvt);
      window.removeEventListener('sriya-request-upper-cupboard', onRequestUpperEvt);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [
    activePanel,
    stepStoolActionPhase,
    nearestUpper,
    handleReturnStoolToStorage,
    startStepStoolSequence,
  ]);

  const openApronPicker = () => {
    goToStation('apron-hook');
    setActivePanel('kitchen-apron');
  };

  const stoolHiddenWhileCarried =
    stepStoolActionPhase === 'carrying-stool' || stepStoolActionPhase === 'returning-stool';
  const leftCupboardOpen =
    activePanel === 'kitchen-cupboard' && activeCupboardZone === 'upper-left-cupboard';
  const rightCupboardOpen =
    activePanel === 'kitchen-cupboard' && activeCupboardZone === 'upper-right-cupboard';

  const isStoveCooking =
    appliances.stoveBurnerOn ||
    (activeSession?.isCookingRunning && activeRecipe?.appliance === 'stove');

  const isBurnt = activeSession?.phase === 'burnt';

  return (
    <RoomShell
      floorPattern="tile"
      characterOffsetY={charLiftY}
      behindCharacter={
        <g className="pixel-crisp">
          {/* Pastel Backsplash Tile Pattern */}
          <rect
            x="160"
            y="340"
            width="1150"
            height="146"
            fill={pal.isNight ? '#2B335C' : '#FFF8F5'}
          />
          {Array.from({ length: 24 }).map((_, i) => (
            <rect
              key={`bt-${i}`}
              x={168 + i * 48}
              y={348 + (i % 2) * 32}
              width="40"
              height="24"
              fill={i % 2 === 0 ? '#FFE6F2' : '#D9EEFF'}
              opacity={pal.isNight ? 0.22 : 0.72}
            />
          ))}

          {/* Kitchen Ceiling Pendant Lights */}
          {[360, 720, 1080].map((lx) => (
            <g key={lx}>
              <rect x={lx - 2} y="44" width="4" height="58" fill="#CDBBFF" />
              <rect x={lx - 24} y="102" width="48" height="20" fill="#FF9FCB" />
              <rect x={lx - 14} y="122" width="28" height="8" fill="#FFF8F5" />
              <circle
                cx={lx}
                cy="128"
                r="76"
                fill="url(#lampGlowGrad)"
                style={{ pointerEvents: 'none' }}
              />
            </g>
          ))}

          {/* Kitchen Sky Window (Center Back Wall) */}
          <SkyWindowSprite
            x={556}
            y={128}
            width={236}
            height={176}
            timeOfDay={state.timeOfDay}
            weather={state.weather}
            curtainsOpen={true}
            clipId="kitchenWindowClip"
          />

          {/* Upper Pastel Wall Cabinets (Left — Reach with Step Stool!) */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => startStepStoolSequence('upper-left-cupboard')}
            onMouseEnter={() =>
              setTooltip({
                title: 'Upper Left Cupboard (Plates, Bowls, Cups & Containers)',
                hint: 'Click to bring Step Stool, climb up & open doors 🪜',
                accent: 'lavender',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="336" y="138" width="194" height="142" fill="#FFF8F5" />
            {leftCupboardOpen ? (
              <g>
                <rect x="344" y="146" width="178" height="126" fill="#FFFDF8" />
                <rect x="344" y="206" width="178" height="6" fill="#CDBBFF" />
                {/* Plates, bowls & cups visible inside open cupboard! */}
                <rect x="356" y="182" width="32" height="24" rx="4" fill="#FF9FCB" />
                <rect x="398" y="188" width="32" height="18" rx="4" fill="#A8D8FF" />
                <rect x="444" y="184" width="24" height="22" rx="4" fill="#FFE082" />
                <rect x="360" y="246" width="28" height="22" rx="4" fill="#D9EEFF" />
                <rect x="404" y="248" width="36" height="20" rx="4" fill="#FFC1DA" />
                {/* Swung Open Doors */}
                <rect x="318" y="146" width="24" height="126" fill="#FFE6F2" stroke="#FF9FCB" strokeWidth="2" />
                <rect x="524" y="146" width="24" height="126" fill="#D9EEFF" stroke="#75BDF5" strokeWidth="2" />
              </g>
            ) : (
              <>
                <rect x="344" y="146" width="84" height="126" fill="#FFE6F2" />
                <rect x="438" y="146" width="84" height="126" fill="#D9EEFF" />
                <rect x="416" y="198" width="6" height="22" fill="#FF6FAD" />
                <rect x="446" y="198" width="6" height="22" fill="#75BDF5" />
              </>
            )}
            {/* Open plate display shelf underneath */}
            <rect x="336" y="294" width="194" height="10" fill="#CDBBFF" />
            {[354, 392, 430, 474].map((px, i) => (
              <rect
                key={px}
                x={px}
                y="272"
                width="26"
                height="22"
                fill={i % 2 === 0 ? '#FFF8F5' : '#FF9FCB'}
              />
            ))}
          </g>

          {/* Upper Wall Spice Rack & Right Upper Cabinets (Reach with Step Stool!) */}
          <g>
            {/* Pastel Range Hood over Stove */}
            <rect x="798" y="128" width="108" height="72" fill="#E8EAF2" />
            <polygon points="752,248 952,248 914,198 790,198" fill="#D9EEFF" />
            <rect x="752" y="248" width="200" height="12" fill="#A8D8FF" />

            {/* Right Upper Cabinets (Cookware, Pots, Pans, Baking Trays & Spices) */}
            <g
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => startStepStoolSequence('upper-right-cupboard')}
              onMouseEnter={() =>
                setTooltip({
                  title: 'Upper Right Cupboard (Pans, Pots, Baking Trays & Spices)',
                  hint: 'Click to bring Step Stool, climb up & open doors 🪜',
                  accent: 'pink',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              <rect x="974" y="138" width="276" height="132" fill="#FFF8F5" />
              {rightCupboardOpen ? (
                <g>
                  <rect x="984" y="148" width="256" height="112" fill="#FFFDF8" />
                  <rect x="984" y="202" width="256" height="6" fill="#FF9FCB" />
                  <rect x="998" y="176" width="44" height="24" rx="4" fill="#303B60" />
                  <rect x="1056" y="174" width="42" height="26" rx="4" fill="#A8D8FF" />
                  <rect x="1114" y="182" width="52" height="18" rx="3" fill="#E8EAF2" />
                  <rect x="1002" y="232" width="30" height="24" rx="4" fill="#FF9FCB" />
                  <rect x="1046" y="230" width="30" height="26" rx="4" fill="#FFD166" />
                  <rect x="954" y="148" width="26" height="112" fill="#FFE6F2" stroke="#FF9FCB" strokeWidth="2" />
                  <rect x="1244" y="148" width="26" height="112" fill="#D9EEFF" stroke="#75BDF5" strokeWidth="2" />
                </g>
              ) : (
                <>
                  <rect x="984" y="148" width="122" height="112" fill="#FFE6F2" />
                  <rect x="1118" y="148" width="122" height="112" fill="#D9EEFF" />
                  <rect x="1094" y="196" width="6" height="22" fill="#FF6FAD" />
                  <rect x="1126" y="196" width="6" height="22" fill="#75BDF5" />
                </>
              )}
            </g>

            {/* Spice Rack Shelf (opens Kitchen Storage & Pantry) */}
            <g
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => {
                goToStation('pantry');
                setActivePanel('kitchen-storage');
              }}
              onMouseEnter={() =>
                setTooltip({
                  title: 'Spice Rack & Kitchen Storage',
                  hint: 'Click to organize drawers, utensils, plates, pans & spices 🌶️',
                  accent: 'pink',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              <rect x="978" y="302" width="268" height="10" fill="#CDBBFF" />
              {[
                '#FF6B7A',
                '#FFD166',
                '#6BD490',
                '#FF9FCB',
                '#A8D8FF',
                '#FF8552',
                '#CDBBFF',
                '#FFF0A8',
              ].map((sc, i) => (
                <g key={i}>
                  <rect x={990 + i * 31} y="280" width="18" height="22" fill={sc} />
                  <rect x={993 + i * 31} y="274" width="12" height="6" fill="#303B60" />
                </g>
              ))}
            </g>

            {/* Hanging Utensil Bar (Knives, Spatula, Spoon, Pan) */}
            <rect x="576" y="356" width="150" height="6" fill="#303B60" />
            {/* Chef Knife */}
            <rect x="594" y="362" width="6" height="14" fill="#FF6FAD" />
            <rect x="592" y="376" width="10" height="26" fill="#E8EAF2" />
            {/* Spatula */}
            <rect x="626" y="362" width="6" height="20" fill="#A8D8FF" />
            <rect x="620" y="382" width="18" height="16" fill="#FF9FCB" />
            {/* Wooden Spoon */}
            <rect x="658" y="362" width="6" height="22" fill="#E5B98A" />
            <rect x="654" y="384" width="14" height="14" fill="#D49A6A" />
            {/* Hanging Skillet */}
            <rect x="694" y="362" width="6" height="16" fill="#303B60" />
            <circle cx="697" cy="390" r="14" fill="#303B60" />
            <circle cx="697" cy="390" r="9" fill="#525B76" />
          </g>

          {/* CHEF APRON HOOK (Left Wall - Clear of Left Dining Door!) */}
          <g
            transform="translate(22, -46)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={openApronPicker}
            onMouseEnter={() =>
              setTooltip({
                title: 'Pastel Cooking Apron Hook',
                hint: 'Click to wear, customize or remove a cute layered apron over your clothes 👩‍🍳',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="140" y="364" width="44" height="12" fill="#CDBBFF" />
            <rect x="150" y="376" width="26" height="58" fill="#FF9FCB" />
            <rect x="156" y="394" width="14" height="16" fill="#FFF8F5" />
            <rect x="158" y="370" width="10" height="6" fill="#303B60" />
          </g>

          {/* ================= 1. REFRIGERATOR & FREEZER ================= */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => goToStation('refrigerator', () => setActivePanel('kitchen-fridge'))}
            onMouseEnter={() =>
              setTooltip({
                title: 'Pastel Refrigerator & Freezer',
                hint: 'Click to browse 6 ingredient categories & fill Cooking Basket 🧊',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="196" y="284" width="132" height="338" fill="#A8D8FF" />
            <rect x="204" y="292" width="116" height="96" fill="#D9EEFF" />
            <rect x="204" y="396" width="116" height="218" fill="#EBF6FF" />
            {/* Freezer & Fridge Handles */}
            <rect x="304" y="324" width="8" height="44" fill="#FF6FAD" />
            <rect x="304" y="438" width="8" height="72" fill="#FF6FAD" />
            {/* Cute Fridge Magnets */}
            <rect x="220" y="314" width="16" height="14" fill="#FF9FCB" />
            <rect x="248" y="322" width="14" height="14" fill="#FFD166" />
            <rect x="224" y="424" width="22" height="24" fill="#FFF8F5" />
            <rect x="228" y="430" width="14" height="4" fill="#FF6FAD" />
            {/* Animated Open Fridge Interior */}
            {appliances.fridgeDoorOpen && (
              <g>
                <rect x="206" y="398" width="112" height="214" fill="#FFF8F5" />
                <rect x="214" y="426" width="96" height="6" fill="#A8D8FF" />
                <rect x="218" y="410" width="18" height="16" fill="#FF6B7A" />
                <rect x="242" y="410" width="18" height="16" fill="#6BD490" />
                <rect x="268" y="408" width="16" height="18" fill="#FFF0A8" />
                <rect x="214" y="486" width="96" height="6" fill="#A8D8FF" />
                <rect x="222" y="466" width="22" height="20" fill="#FFE07D" />
                <rect x="252" y="464" width="20" height="22" fill="#FF9FCB" />
                {/* Swung Open Door */}
                <rect x="328" y="394" width="32" height="222" fill="#A8D8FF" />
              </g>
            )}
            {showHotspots && (
              <circle
                cx="262"
                cy="454"
                r="24"
                fill="none"
                stroke="#FF6FAD"
                strokeWidth="3"
                strokeDasharray="6 4"
                className="animate-hotspot-ring"
              />
            )}
          </g>

          {/* ================= CONTINUOUS KITCHEN COUNTER BASE ================= */}
          <rect x="334" y="484" width="956" height="138" fill="#FFE6F2" />
          <rect x="330" y="474" width="964" height="18" fill="#FFF8F5" />
          {/* Interactive Lower Cabinet Drawers & Doors (Open Kitchen Storage & Utensil Organizers) */}
          {[346, 466, 586, 898, 1020, 1146].map((cx, idx) => (
            <g
              key={cx}
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => {
                goToStation('pantry');
                setActivePanel('kitchen-storage');
              }}
              onMouseEnter={() =>
                setTooltip({
                  title: 'Lower Cabinets & Utensil Drawers',
                  hint: 'Click to open drawers, take utensils/plates/pans & organize storage 🥄',
                  accent: 'lavender',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              <rect
                x={cx}
                y="504"
                width="106"
                height="104"
                fill={idx % 2 === 0 ? '#FFF8F5' : '#D9EEFF'}
              />
              <rect x={cx + 38} y="518" width="30" height="6" fill="#FF9FCB" />
            </g>
          ))}

          {/* MOVABLE PASTEL TWO-STEP KITCHEN STOOL (Rendered behind Sriya when she climbs onto it!) */}
          {!stoolHiddenWhileCarried && (
            <StepStool
              x={stepStoolPos.x}
              y={stepStoolPos.y}
              isPlacedAtCupboard={stepStoolCupboard !== null}
              isHighlighted={Boolean(nearestUpper) || targetCupboard !== null}
              onClick={() => {
                if (stepStoolCupboard && !isStoolAtHome(stepStoolPos)) {
                  startStepStoolSequence(stepStoolCupboard);
                } else {
                  startStepStoolSequence(nearestUpper?.id ?? 'upper-left-cupboard');
                }
              }}
              onHover={setTooltip}
            />
          )}

          {/* ================= 2. PANTRY & FRUIT BASKET ================= */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              goToStation('pantry');
              setActivePanel('kitchen-pantry');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Pantry & Fresh Fruit Basket',
                hint: 'Click to open Pantry grains, flour, oils & spices 🍎',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Fruit Basket on left counter */}
            <rect x="356" y="452" width="66" height="22" fill="#E5B98A" />
            <rect x="364" y="438" width="16" height="16" fill="#FF6FAD" />
            <rect x="382" y="434" width="16" height="18" fill="#FFA94D" />
            <rect x="398" y="440" width="16" height="14" fill="#FFE066" />
            <rect x="374" y="442" width="14" height="12" fill="#B392F0" />
          </g>

          {/* ================= 3. KITCHEN SINK & DISHWASHING ================= */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              goToStation('sink');
              setActivePanel('kitchen-sink');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: `Kitchen Sink (${dirtyDishesCount} dirty dish${dirtyDishesCount === 1 ? '' : 'es'})`,
                hint: 'Click to wash vegetables, scrub dirty dishes & clean kitchen 💧',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Stainless Pastel Basin */}
            <rect x="454" y="476" width="104" height="18" fill="#A8D8FF" />
            <rect x="462" y="478" width="88" height="12" fill="#75BDF5" />
            {/* Faucet */}
            <rect x="502" y="434" width="8" height="44" fill="#E8EAF2" />
            <rect x="488" y="434" width="22" height="8" fill="#E8EAF2" />
            {/* Animated Running Water */}
            {appliances.sinkWaterOn && (
              <g className="animate-pulse">
                <rect x="490" y="442" width="6" height="38" fill="#75BDF5" />
                <rect x="482" y="472" width="24" height="6" fill="#FFFFFF" opacity="0.85" />
              </g>
            )}
            {/* Stacked Dirty Plates in Sink when dirtyDishesCount > 0 */}
            {dirtyDishesCount > 0 && (
              <g>
                {Array.from({ length: Math.min(4, dirtyDishesCount) }).map((_, i) => (
                  <g key={`dd-${i}`}>
                    <rect x="520" y={468 - i * 6} width="30" height="5" fill="#FFF8F5" />
                    <rect x="528" y={468 - i * 6} width="10" height="3" fill="#D49A6A" />
                  </g>
                ))}
                <circle cx="552" cy="448" r="10" fill="#FF6FAD" />
                <text
                  x="552"
                  y="452"
                  textAnchor="middle"
                  fill="#FFF"
                  fontSize="10"
                  fontWeight="bold"
                >
                  {dirtyDishesCount}
                </text>
              </g>
            )}
          </g>

          {/* ================= 4. PREP COUNTER, CUTTING BOARD & MIXING BOWL ================= */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              goToStation('cutting-board');
              setActivePanel('kitchen-cook');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: activeRecipe
                  ? `Prep Counter · ${activeRecipe.name}`
                  : 'Cutting Board & Mixing Station',
                hint: 'Click to chop, peel, mix & manage your active recipe 🔪',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Cutting Board */}
            <rect x="578" y="464" width="66" height="14" fill="#E5B98A" />
            <rect x="584" y="466" width="54" height="8" fill="#F2D0A9" />
            {/* Knife beside board */}
            <rect x="646" y="468" width="20" height="4" fill="#E8EAF2" />
            <rect x="666" y="467" width="10" height="6" fill="#FF6FAD" />
            {/* Pastel Mixing Bowl */}
            <rect x="682" y="454" width="38" height="22" fill="#FF9FCB" />
            <rect x="688" y="450" width="26" height="6" fill="#FFF8F5" />
            {/* Dirty Counter Smudges when counterDirty */}
            {counterDirty && (
              <g opacity="0.85">
                <circle cx="596" cy="482" r="5" fill="#D49A6A" />
                <circle cx="652" cy="480" r="4" fill="#FF9FCB" />
                <circle cx="708" cy="482" r="5" fill="#D49A6A" />
              </g>
            )}
            {/* Live Multi-Stage FoodRenderer on Prep Counter while prepping! */}
            {activeSession && activeRecipe && activeSession.phase !== 'cook' && (
              <g transform="translate(592, 408)">
                <FoodRenderer
                  stage={currentFoodStage}
                  dishShape={activeRecipe.dishShape}
                  foodColor={activeRecipe.foodColor}
                  accentColor={activeRecipe.accentColor}
                  size={56}
                />
              </g>
            )}
          </g>

          {/* ================= 5. STOVE & BAKING OVEN ================= */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              goToStation('stove');
              setActivePanel('kitchen-cook');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: `Pastel Stove & Oven (${appliances.stoveHeat.toUpperCase()} · ${appliances.ovenTemp}°C)`,
                hint: 'Click to control stove flames, oven temp & cook timer 🔥',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Range Frame */}
            <rect x="734" y="476" width="150" height="146" fill="#FFF8F5" />
            <rect x="742" y="484" width="134" height="24" fill="#FF9FCB" />
            {/* 4 Control Knobs */}
            {[760, 792, 824, 856].map((kx) => (
              <circle key={kx} cx={kx} cy="496" r="6" fill="#FFF8F5" />
            ))}
            {/* Oven Window & Animated Door */}
            <rect
              x="746"
              y="518"
              width="126"
              height="92"
              fill={appliances.ovenDoorOpen ? '#FFB84D' : '#303B60'}
            />
            <rect
              x="756"
              y="532"
              width="106"
              height="64"
              fill={appliances.ovenRunning ? '#FF9E64' : '#4A5587'}
              className={appliances.ovenRunning ? 'animate-pulse' : ''}
            />
            <rect x="774" y="522" width="70" height="6" fill="#FFF8F5" />

            {/* Stovetop Burners + Pan & Pot */}
            <rect x="744" y="472" width="130" height="6" fill="#303B60" />
            {/* Left Frying Pan */}
            <rect x="752" y="458" width="52" height="12" fill="#303B60" />
            <rect x="732" y="460" width="22" height="4" fill="#FF6FAD" />
            {/* Right Cooking Pot */}
            <rect x="818" y="446" width="48" height="24" fill="#A8D8FF" />
            <rect x="814" y="442" width="56" height="6" fill="#75BDF5" />
            <rect x="836" y="436" width="12" height="6" fill="#FF6FAD" />

            {/* Live Flames scaled by Heat Level */}
            {isStoveCooking && (
              <g className="animate-twinkle">
                <rect
                  x="762"
                  y="468"
                  width={appliances.stoveHeat === 'high' ? 32 : appliances.stoveHeat === 'medium' ? 24 : 16}
                  height="6"
                  fill={appliances.stoveHeat === 'high' ? '#FF5D5D' : '#FF9E64'}
                />
                <rect x="828" y="468" width="28" height="6" fill="#75BDF5" />
              </g>
            )}

            {/* Live FoodRenderer on Stove while cooking or burnt! */}
            {activeSession &&
              activeRecipe &&
              (activeSession.phase === 'cook' ||
                activeSession.phase === 'ready' ||
                activeSession.phase === 'burnt') && (
                <g transform="translate(752, 404)">
                  <FoodRenderer
                    stage={isBurnt ? 'burnt' : currentFoodStage}
                    dishShape={activeRecipe.dishShape}
                    foodColor={activeRecipe.foodColor}
                    accentColor={activeRecipe.accentColor}
                    size={56}
                  />
                </g>
              )}
          </g>

          {/* ================= 6. MICROWAVE ================= */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              goToStation('microwave');
              setActivePanel('kitchen-cook');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Pastel Microwave',
                hint: appliances.microwaveRunning
                  ? `Heating: ${appliances.microwaveTimer}s left`
                  : 'Click to set timer & heat snacks/popcorn ⏲️',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="896" y="424" width="90" height="52" fill="#D9EEFF" />
            <rect
              x="904"
              y="432"
              width="54"
              height="36"
              fill={appliances.microwaveRunning ? '#FFE082' : '#303B60'}
              className={appliances.microwaveRunning ? 'animate-pulse' : ''}
            />
            <rect x="962" y="432" width="18" height="14" fill="#303B60" />
            <text
              x="971"
              y="442"
              textAnchor="middle"
              fill="#75BDF5"
              fontFamily="monospace"
              fontSize="8"
            >
              {appliances.microwaveTimer}s
            </text>
            <rect x="964" y="452" width="14" height="14" fill="#FF9FCB" />
          </g>

          {/* ================= 7. SMOOTHIE BLENDER ================= */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              goToStation('blender');
              setActivePanel('kitchen-cook');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Pastel Smoothie Blender',
                hint: 'Click to add fruits, lock lid & blend smoothies or milkshakes 🍓',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="1008" y="454" width="38" height="22" fill="#FF9FCB" />
            <rect x="1012" y="416" width="30" height="38" fill="#EBF6FF" opacity="0.92" />
            <rect
              x="1016"
              y="428"
              width="22"
              height="24"
              fill={appliances.blenderRunning ? '#FF6FAD' : '#FFB3D9'}
              className={appliances.blenderRunning ? 'animate-pulse' : ''}
            />
            {/* Blender Lid */}
            <rect
              x={appliances.blenderLidClosed ? 1010 : 1026}
              y={appliances.blenderLidClosed ? 410 : 402}
              width="34"
              height="7"
              fill="#303B60"
            />
          </g>

          {/* ================= 8. RICE COOKER ================= */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              goToStation('rice-cooker');
              toggleRiceCooker();
              pushToast('🍚', appliances.riceCookerRunning ? 'Rice cooker set to Warm' : 'Rice cooker steaming!');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Pastel Rice Cooker',
                hint: 'Click to toggle rice & idli steaming 🍚',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="1072" y="438" width="58" height="38" fill="#FFF8F5" />
            <rect x="1076" y="432" width="50" height="8" fill="#A8D8FF" />
            <circle
              cx="1101"
              cy="458"
              r="5"
              fill={appliances.riceCookerRunning ? '#FF6FAD' : '#6BD490'}
            />
            {appliances.riceCookerRunning && (
              <g className="animate-steam">
                <rect x="1096" y="414" width="4" height="14" fill="#FFFFFF" opacity="0.85" />
                <rect x="1106" y="410" width="4" height="14" fill="#D9EEFF" opacity="0.85" />
              </g>
            )}
          </g>

          {/* ================= 9. TOASTER ================= */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              goToStation('toaster');
              toggleToaster();
              pushToast('🍞', appliances.toasterDown ? 'Toast popped up golden!' : 'Toasting bread...');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Pastel Toaster',
                hint: 'Click to toast crisp sandwiches & bread 🍞',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Toast slices popping up */}
            {!appliances.toasterDown && (
              <g>
                <rect x="1156" y="436" width="14" height="14" fill="#F2C088" />
                <rect x="1174" y="436" width="14" height="14" fill="#F2C088" />
              </g>
            )}
            <rect x="1148" y="446" width="50" height="30" fill="#FF9FCB" />
            <rect x="1198" y={appliances.toasterDown ? 464 : 454} width="6" height="6" fill="#303B60" />
          </g>

          {/* ================= 10. COFFEE MACHINE ================= */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              goToStation('coffee-machine');
              brewKitchenCoffee();
              pushToast('☕', 'Brewing fresh pastel espresso!');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Pastel Coffee Machine',
                hint: 'Click to brew fresh pastel coffee ☕',
                accent: 'lavender',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="1216" y="424" width="60" height="52" fill="#CDBBFF" />
            <rect x="1224" y="432" width="44" height="14" fill="#303B60" />
            <rect x="1236" y="458" width="20" height="16" fill="#FFF8F5" />
            {appliances.coffeeBrewing && (
              <g>
                <rect x="1244" y="446" width="4" height="14" fill="#7C4D3A" />
                <rect x="1240" y="410" width="4" height="12" fill="#FFFFFF" className="animate-steam" />
              </g>
            )}
          </g>

          {/* ================= 11. WATER DISPENSER (Right Side) ================= */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              goToStation('water-dispenser');
              drinkKitchenWater();
              pushToast('💧', 'Drank a refreshing glass of chilled water!');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Chilled Water Dispenser',
                hint: 'Click to drink water 💧',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="1312" y="618" width="46" height="44" fill="#A8D8FF" opacity="0.88" />
            <rect x="1308" y="662" width="54" height="92" fill="#FFF8F5" />
            <rect x="1322" y="684" width="26" height="22" fill="#D9EEFF" />
            <rect x="1326" y="680" width="6" height="8" fill="#FF6FAD" />
            <rect x="1338" y="680" width="6" height="8" fill="#5BA4E6" />
          </g>

          {/* ================= 12. KITCHEN DINING TABLE (Foreground Left) ================= */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              goToStation('dining-table');
              setActivePanel('kitchen-dining');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: `Kitchen Dining Table (${servedDishes.length} dish${servedDishes.length === 1 ? '' : 'es'} served)`,
                hint: 'Click to sit, eat freshly cooked food & drink water 🍽️',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Pastel Rug beneath table */}
            <rect x="294" y="742" width="292" height="94" fill="#FFE6F2" opacity="0.85" />
            {/* Chairs */}
            <rect x="304" y="756" width="32" height="52" fill="#A8D8FF" />
            <rect x="546" y="756" width="32" height="52" fill="#A8D8FF" />
            {/* Table Legs */}
            <rect x="346" y="794" width="14" height="36" fill="#CDBBFF" />
            <rect x="520" y="794" width="14" height="36" fill="#CDBBFF" />
            {/* Table Top + Checkered Pastel Cloth */}
            <rect x="334" y="742" width="212" height="56" fill="#FFF8F5" />
            <rect x="342" y="748" width="196" height="40" fill="#FFD1E3" opacity="0.7" />
            <rect x="334" y="790" width="212" height="10" fill="#FF9FCB" />

            {/* Live Plated Cooked Dishes on the Kitchen Table! */}
            {servedDishes.length === 0 ? (
              <text
                x="440"
                y="772"
                textAnchor="middle"
                fill="#54608C"
                fontFamily="'Silkscreen', monospace"
                fontSize="9"
              >
                SERVE MEALS HERE
              </text>
            ) : (
              servedDishes.slice(0, 3).map((dish, idx) => (
                <g key={dish.id} transform={`translate(${352 + idx * 62}, 732)`}>
                  <FoodRenderer
                    stage="plated"
                    dishShape={dish.dishShape}
                    foodColor={dish.foodColor}
                    accentColor={dish.accentColor}
                    size={54}
                  />
                </g>
              ))
            )}
          </g>

          {/* ================= 13. RECIPE BOOK & GROCERY TABLET ISLAND (Foreground Right) ================= */}
          <g>
            {/* Pastel Kitchen Island Counter */}
            <rect x="916" y="742" width="294" height="74" fill="#FFF8F5" />
            <rect x="922" y="766" width="282" height="44" fill="#D9EEFF" />
            <rect x="916" y="736" width="294" height="14" fill="#FF9FCB" />

            {/* Open Recipe Book Hotspot */}
            <g
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => {
                goToStation('recipe-book');
                setActivePanel('kitchen-recipes');
              }}
              onMouseEnter={() =>
                setTooltip({
                  title: 'Interactive Recipe Book (31+ Recipes)',
                  hint: 'Click to browse Breakfast, Indian, Lunch, Snacks & Desserts 📖',
                  accent: 'pink',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              <rect x="942" y="718" width="46" height="32" fill="#FFF8F5" />
              <rect x="988" y="718" width="46" height="32" fill="#FFE6F2" />
              <rect x="986" y="718" width="4" height="32" fill="#FF6FAD" />
              <rect x="950" y="726" width="30" height="4" fill="#CDBBFF" />
              <rect x="950" y="734" width="24" height="4" fill="#A8D8FF" />
              <rect x="996" y="726" width="28" height="4" fill="#FF9FCB" />
              <text
                x="988"
                y="792"
                textAnchor="middle"
                fill="#303B60"
                fontFamily="'Silkscreen', monospace"
                fontSize="9"
              >
                RECIPES
              </text>
            </g>

            {/* Grocery Delivery Tablet Hotspot */}
            <g
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => {
                goToStation('grocery-kiosk');
                setActivePanel('kitchen-grocery');
              }}
              onMouseEnter={() =>
                setTooltip({
                  title: `Grocery Store Tablet (${groceryList.length} on list)`,
                  hint: 'Click to restock fresh ingredients for free 🛒',
                  accent: 'blue',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              <rect x="1096" y="714" width="76" height="40" fill="#303B60" />
              <rect x="1102" y="720" width="64" height="28" fill="#A8D8FF" />
              <rect x="1110" y="726" width="22" height="16" fill="#FF9FCB" />
              <rect x="1138" y="728" width="20" height="6" fill="#FFF8F5" />
              <text
                x="1134"
                y="792"
                textAnchor="middle"
                fill="#303B60"
                fontFamily="'Silkscreen', monospace"
                fontSize="9"
              >
                GROCERY
              </text>
            </g>
          </g>
        </g>
      }
      inFrontOfCharacter={
        <>
          {/* Clean Contextual Upper Cupboard Prompt: "E – Get Step Stool" */}
          {activePanel === null && stepStoolActionPhase === 'idle' && nearestUpper && (
            <g
              transform={`translate(${nearestUpper.stoolX}, 296)`}
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => startStepStoolSequence(nearestUpper.id)}
            >
              <rect
                x="-98"
                y="-18"
                width="196"
                height="30"
                rx="15"
                fill="#FFF8F5"
                fillOpacity="0.96"
                stroke="#FF6FAD"
                strokeWidth="2.5"
              />
              <text
                x="0"
                y="1"
                textAnchor="middle"
                fill="#303B60"
                fontFamily="'Silkscreen', monospace"
                fontSize="9"
                fontWeight="bold"
              >
                {stepStoolCupboard === nearestUpper.id
                  ? 'E – Climb Stool · Cupboard'
                  : 'E – Get Step Stool'}
              </text>
            </g>
          )}
        </>
      }
    />
  );
};
