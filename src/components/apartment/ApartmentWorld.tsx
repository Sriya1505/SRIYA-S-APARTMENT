import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  NormalizedMoveKey,
  WALK_SPEED_WORLD,
  computeCharacterMovement,
  normalizeMovementKey,
  releaseTrappedFocus,
} from '../../character/CharacterMovement';
import { useApartment } from '../../context/ApartmentContext';
import { APARTMENT_ROOMS } from '../../data/apartmentData';
import { useCustomization } from '../../editor/CustomizationContext';
import { EditModeOverlay } from '../../editor/EditModeOverlay';
import { FurnitureShopModal } from '../../editor/FurnitureShopModal';
import { WorkoutTimer } from '../../gym/WorkoutTimer';
import { WorkoutTracker } from '../../gym/WorkoutTracker';
import { useGym } from '../../gym/GymInteractionManager';
import { IsometricDollhouseView } from '../../isometric/IsometricDollhouseView';
import { ApronSystem } from '../../kitchen/ApronSystem';
import { useKitchen } from '../../kitchen/CookingController';
import { CookingHUD, CookingStation } from '../../kitchen/CookingStation';
import { Cupboard } from '../../kitchen/Cupboard';
import { DiningInteraction } from '../../kitchen/DiningInteraction';
import { DishwashingSystem } from '../../kitchen/DishwashingSystem';
import { GroceryStore } from '../../kitchen/GroceryStore';
import { KitchenStorage } from '../../kitchen/KitchenStorage';
import { Pantry } from '../../kitchen/Pantry';
import { RecipeBook } from '../../kitchen/RecipeBook';
import { Refrigerator } from '../../kitchen/Refrigerator';
import { useOS } from '../../os/OSContext';
import { VirtualComputer } from '../../os/VirtualComputer';
import { useMobile } from '../../mobile/MobileContext';
import { MobileInstallAndSyncModal } from '../../mobile/MobileInstallAndSyncModal';
import { IPhoneModal } from '../../personal/IPhoneModal';
import { usePersonal } from '../../personal/PersonalContext';
import { ShoeRackModal } from '../../personal/ShoeRackModal';
import { WelcomeScreen } from '../../personal/WelcomeScreen';
import { useWorld } from '../../world/WorldContext';
import { BeautyStudioModal } from '../../world/modals/BeautyStudioModal';
import { SmartHomeModal } from '../../world/modals/SmartHomeModal';
import { DevEvent } from '../../types/workspace';
import { EnvironmentCanvas } from '../engine/EnvironmentCanvas';
import { PersonalLibrary } from '../../library/PersonalLibrary';
import { DiningStudioModal } from '../../dining/DiningStudioModal';
import { BotanicalGardenModal } from '../../garden/BotanicalGardenModal';
import { LaundryStudioModal } from '../../laundry/LaundryStudioModal';
import { LuxuryBathroomModal } from '../../bathroom/LuxuryBathroomModal';
import { RooftopResortModal } from '../../rooftop/RooftopResortModal';
import { CinemaScreen } from '../../theatre/CinemaScreen';
import { ArtStudio } from '../../studio/ArtStudio';
import { InspirationWall } from '../../studio/InspirationWall';
import { JournalingCorner } from '../../studio/JournalingCorner';
import { StudyHub } from '../../studio/StudyHub';
import { CalendarModal } from '../modals/CalendarModal';
import { MusicPlayerModal } from '../modals/MusicPlayerModal';
import { Tooltip } from '../ui/Tooltip';
import { ApartmentHUD } from './ApartmentHUD';
import { ApartmentMapModal } from './ApartmentMapModal';
import {
  AlarmPanel,
  CookingPanel,
  MirrorPanel,
  WardrobePanel,
} from './ApartmentPanels';

// Lazy-loaded 10 room scenes
const ExteriorEntrance = lazy(() =>
  import('../../personal/ExteriorEntrance').then((m) => ({ default: m.ExteriorEntrance }))
);
const LivingRoom = lazy(() =>
  import('../rooms/LivingRoom').then((m) => ({ default: m.LivingRoom }))
);
const DeveloperRoom = lazy(() =>
  import('../rooms/DeveloperRoom').then((m) => ({ default: m.DeveloperRoom }))
);
const Bedroom = lazy(() =>
  import('../rooms/Bedroom').then((m) => ({ default: m.Bedroom }))
);
const Kitchen = lazy(() =>
  import('../../kitchen/KitchenRoom').then((m) => ({ default: m.KitchenRoom }))
);
const DiningRoom = lazy(() =>
  import('../rooms/DiningRoom').then((m) => ({ default: m.DiningRoom }))
);
const Bathroom = lazy(() =>
  import('../rooms/Bathroom').then((m) => ({ default: m.Bathroom }))
);
const Wardrobe = lazy(() =>
  import('../rooms/Wardrobe').then((m) => ({ default: m.Wardrobe }))
);
const Balcony = lazy(() =>
  import('../rooms/Balcony').then((m) => ({ default: m.Balcony }))
);
const StudyRoom = lazy(() =>
  import('../rooms/StudyRoom').then((m) => ({ default: m.StudyRoom }))
);
const IndoorGarden = lazy(() =>
  import('../rooms/IndoorGarden').then((m) => ({ default: m.IndoorGarden }))
);
const GymRoom = lazy(() =>
  import('../../gym/GymRoom').then((m) => ({ default: m.GymRoom }))
);
const BeautyRoom = lazy(() =>
  import('../../world/rooms/BeautyRoom').then((m) => ({ default: m.BeautyRoom }))
);
const LaundryRoom = lazy(() =>
  import('../../world/rooms/LaundryRoom').then((m) => ({ default: m.LaundryRoom }))
);
const HomeTheatre = lazy(() =>
  import('../../world/rooms/HomeTheatre').then((m) => ({ default: m.HomeTheatre }))
);
const RelaxationLounge = lazy(() =>
  import('../../world/rooms/RelaxationLounge').then((m) => ({ default: m.RelaxationLounge }))
);
const RooftopGarden = lazy(() =>
  import('../../world/rooms/RooftopGarden').then((m) => ({ default: m.RooftopGarden }))
);
const SwimmingPoolRoom = lazy(() =>
  import('../../world/rooms/SwimmingPoolRoom').then((m) => ({ default: m.SwimmingPoolRoom }))
);
const GuestBedroom = lazy(() =>
  import('../rooms/GuestBedroom').then((m) => ({ default: m.GuestBedroom }))
);
const CityStreet = lazy(() =>
  import('../../city/CityWorld').then((m) => ({ default: m.CityWorld }))
);

const EVENTS_STORAGE_KEY = 'my-dream-apartment-events-v1';

export const ApartmentWorld: React.FC = () => {
  const {
    state,
    activePanel,
    setActivePanel,
    tooltip,
    isTransitioning,
    transitionDirection,
    roomBanner,
    walkTarget,
    setWalkTarget,
    stepMovement,
    stopWalking,
    setIsSprinting,
    useDoor,
    navigateToRoom,
    activeSeat,
    standUpFromSeat,
    triggerProximityInteract,
    triggerRoomAction,
    setCharacterPose,
    isMusicPlaying,
    currentTrack,
    volume,
    togglePlayMusic,
    selectTrack,
    changeVolume,
    pushToast,
    triggerKeyboardPulse,
  } = useApartment();

  const { editMode, setEditMode, shopOpen, setShopOpen, placedByRoom, roomStyles, devRoomConfig } =
    useCustomization();
  const { osStats } = useOS();
  const {
    welcomeOpen,
    dismissWelcome,
    arrivalPhase,
    showEntryShoePrompt,
    setShowEntryShoePrompt,
    switchToIndoorFootwear,
  } = usePersonal();
  const { latestAchievementBanner, unlockAchievement } = useWorld();
  const { cookingHistory, activeCupboardZone } = useKitchen();
  const { workoutHistory } = useGym();
  const { mobileHubOpen, setMobileHubOpen, fingerDragDirRef, setFingerDragDir } = useMobile();

  // Real achievement triggers (ONLY unlock when the player actually completes each real activity!)
  useEffect(() => {
    if (activePanel === 'computer') unlockAchievement('first-computer-session');
  }, [activePanel, unlockAchievement]);

  useEffect(() => {
    if (osStats.filesSaved >= 1) unlockAchievement('first-saved-file');
    if (osStats.projectsRun >= 1) unlockAchievement('first-code-project');
    if (osStats.filesSaved >= 3 || osStats.projectsRun >= 2) unlockAchievement('code-queen');
  }, [osStats.filesSaved, osStats.projectsRun, unlockAchievement]);

  useEffect(() => {
    const totalPlaced = Object.values(placedByRoom).reduce(
      (sum, arr) => sum + (arr?.length ?? 0),
      0
    );
    const styledRooms = Object.keys(roomStyles).length;
    if (totalPlaced > 0 || styledRooms > 0) unlockAchievement('interior-designer');

    if ((placedByRoom.bedroom?.length ?? 0) >= 2 || Boolean(roomStyles.bedroom)) {
      unlockAchievement('dream-bedroom');
    }
    const devCustomized =
      (placedByRoom.developer?.length ?? 0) >= 2 ||
      Boolean(roomStyles.developer) ||
      devRoomConfig.deskColor !== '#FFE4EF' ||
      devRoomConfig.chairColor !== '#FF9FCB';
    if (devCustomized) unlockAchievement('gaming-room-makeover');

    const customizedRoomSet = new Set([
      ...Object.entries(placedByRoom)
        .filter(([, list]) => (list?.length ?? 0) > 0)
        .map(([k]) => k),
      ...Object.keys(roomStyles),
    ]);
    if (customizedRoomSet.size >= 3) unlockAchievement('apartment-perfectionist');
  }, [placedByRoom, roomStyles, devRoomConfig, unlockAchievement]);

  useEffect(() => {
    if (cookingHistory.some((h) => h.quality !== 'burnt')) unlockAchievement('first-recipe');
  }, [cookingHistory, unlockAchievement]);

  useEffect(() => {
    if (workoutHistory.length > 0) unlockAchievement('fitness-girl');
  }, [workoutHistory, unlockAchievement]);

  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [viewMode, setViewMode] = useState<'2d' | 'isometric'>('2d');
  const [showWelcomeHomeBanner, setShowWelcomeHomeBanner] = useState(false);

  // Show gentle fade-in / fade-out "WELCOME HOME, SRIYA! ♡" only when arriving or returning to exterior
  useEffect(() => {
    if (welcomeOpen || state.currentRoom !== 'exterior') {
      setShowWelcomeHomeBanner(false);
      return;
    }
    setShowWelcomeHomeBanner(true);
    const hideTimer = window.setTimeout(() => setShowWelcomeHomeBanner(false), 3400);
    return () => window.clearTimeout(hideTimer);
  }, [welcomeOpen, state.currentRoom]);
  // Real persisted user calendar events (starts empty — zero preloaded fake events!)
  const [events, setEvents] = useState<DevEvent[]>(() => {
    try {
      const raw = window.localStorage.getItem(EVENTS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as DevEvent[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events));
    } catch {
      // ignore
    }
  }, [events]);

  const heldKeysRef = useRef<Set<NormalizedMoveKey>>(new Set());
  const touchDirRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const touchRunRef = useRef(false);
  const charPosRef = useRef({ x: state.character.x, y: state.character.y });
  const walkTargetRef = useRef(walkTarget);
  const movementLocked =
    state.currentRoom === 'city' ||
    viewMode === 'isometric' ||
    welcomeOpen ||
    activePanel !== null ||
    mobileHubOpen ||
    isTransitioning ||
    editMode ||
    shopOpen;
  const pausedRef = useRef(movementLocked);

  const handleContextualAction = () => {
    if (activeSeat) {
      standUpFromSeat();
      return;
    }
    if (state.currentRoom === 'developer') {
      triggerKeyboardPulse(Math.floor(Math.random() * 38));
      setCharacterPose('coding', 'Typing on pastel keyboard ⚡');
    } else if (state.character.pose !== 'idle' && state.character.pose !== 'walking') {
      setCharacterPose('idle', `Standing in ${APARTMENT_ROOMS[state.currentRoom].shortName}`);
    } else {
      setCharacterPose('relaxing', 'Relaxing in My Dream Apartment ✨');
      pushToast('✨', 'Cozy emote!');
    }
  };

  charPosRef.current = { x: state.character.x, y: state.character.y };
  walkTargetRef.current = walkTarget;
  pausedRef.current = movementLocked;

  // Clear stuck inputs when locked AND restore clean focus when any modal/menu closes!
  useEffect(() => {
    heldKeysRef.current.clear();
    touchDirRef.current = { dx: 0, dy: 0 };
    touchRunRef.current = false;
    setIsSprinting(false);
    if (!movementLocked) {
      releaseTrappedFocus();
    }
  }, [movementLocked, setIsSprinting]);

  // Global keyboard listener (isolated from Virtual Computer & form inputs!)
  useEffect(() => {
    const isTypingInField = (el: EventTarget | null) => {
      const node = el as HTMLElement | null;
      return (
        !!node &&
        (node.tagName === 'INPUT' ||
          node.tagName === 'TEXTAREA' ||
          node.tagName === 'SELECT' ||
          node.isContentEditable)
      );
    };

    const clearAllInputs = () => {
      heldKeysRef.current.clear();
      touchDirRef.current = { dx: 0, dy: 0 };
      touchRunRef.current = false;
      setIsSprinting(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mobileHubOpen) {
          setMobileHubOpen(false);
          return;
        }
        if (shopOpen) {
          setShopOpen(false);
          return;
        }
        if (activePanel !== null) {
          if (activePanel === 'computer') {
            setCharacterPose('idle', 'Stood up from Virtual Computer');
          }
          setActivePanel(null);
          return;
        }
        if (editMode) {
          setEditMode(false);
          return;
        }
        if (viewMode === 'isometric') {
          setViewMode('2d');
        }
        return;
      }

      // Completely block apartment shortcuts while Welcome Screen, Virtual Computer, Shop, Edit Mode, or text inputs are active
      if (
        state.currentRoom === 'city' ||
        welcomeOpen ||
        activePanel !== null ||
        mobileHubOpen ||
        shopOpen ||
        editMode ||
        isTransitioning
      ) {
        return;
      }
      if (isTypingInField(e.target)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();

      if (key === 'i' && !e.repeat) {
        e.preventDefault();
        setViewMode((v) => (v === '2d' ? 'isometric' : '2d'));
        return;
      }

      if (viewMode === 'isometric') return;

      if (key === 'm') {
        e.preventDefault();
        setActivePanel('map');
        return;
      }

      const moveKey = normalizeMovementKey(e);
      if (moveKey) {
        if (e.key.startsWith('Arrow')) e.preventDefault();
        if (moveKey !== 'shift') setWalkTarget(null);
        heldKeysRef.current.add(moveKey);
        if (moveKey === 'shift') setIsSprinting(true);
        return;
      }

      if (key === 'e' && !e.repeat) {
        e.preventDefault();
        triggerProximityInteract();
        return;
      }

      if (e.key === ' ' && !e.repeat) {
        e.preventDefault();
        if (activeSeat) {
          standUpFromSeat();
        } else if (state.currentRoom === 'developer') {
          triggerKeyboardPulse(Math.floor(Math.random() * 38));
          setCharacterPose('coding', 'Typing on pastel keyboard ⚡');
        } else if (state.character.pose !== 'idle' && state.character.pose !== 'walking') {
          setCharacterPose('idle', `Standing in ${APARTMENT_ROOMS[state.currentRoom].shortName}`);
        } else {
          setCharacterPose('relaxing', 'Relaxing in My Dream Apartment ✨');
          pushToast('✨', 'Cozy emote!');
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const moveKey = normalizeMovementKey(e);
      if (moveKey) {
        heldKeysRef.current.delete(moveKey);
        if (moveKey === 'shift') setIsSprinting(false);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) clearAllInputs();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearAllInputs);
    window.addEventListener('contextmenu', clearAllInputs);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearAllInputs);
      window.removeEventListener('contextmenu', clearAllInputs);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [
    viewMode,
    welcomeOpen,
    activePanel,
    mobileHubOpen,
    setMobileHubOpen,
    shopOpen,
    editMode,
    isTransitioning,
    setActivePanel,
    setShopOpen,
    setEditMode,
    setWalkTarget,
    setIsSprinting,
    triggerProximityInteract,
    state.currentRoom,
    state.character.pose,
    triggerKeyboardPulse,
    setCharacterPose,
    pushToast,
  ]);

  // Single Centralized requestAnimationFrame Movement Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let wasMoving = false;
    let blockedWalkFrames = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!pausedRef.current) {
        const keys = heldKeysRef.current;
        let vx = touchDirRef.current.dx + fingerDragDirRef.current.dx;
        let vy = touchDirRef.current.dy + fingerDragDirRef.current.dy;
        const mag = Math.hypot(vx, vy);
        if (mag > 1) {
          vx /= mag;
          vy /= mag;
        }

        if (keys.has('left')) vx -= 1;
        if (keys.has('right')) vx += 1;
        if (keys.has('up')) vy -= 1;
        if (keys.has('down')) vy += 1;

        const sprinting = keys.has('shift') || touchRunRef.current;

        if (Math.abs(vx) > 0.01 || Math.abs(vy) > 0.01) {
          const move = computeCharacterMovement({ vx, vy, running: sprinting }, dt);
          stepMovement(move.dx, move.dy, sprinting);
          wasMoving = true;
          blockedWalkFrames = 0;
        } else if (walkTargetRef.current) {
          const target = walkTargetRef.current;
          const cur = charPosRef.current;
          const diffX = target.x - cur.x;
          const diffY = target.y - cur.y;
          const dist = Math.hypot(diffX, diffY);

          const finishArrival = () => {
            const doorToEnter = target.doorToEnter;
            const actionToTrigger = target.actionToTrigger;
            const callbackToTrigger = target.callbackToTrigger;
            setWalkTarget(null);
            stopWalking();
            wasMoving = false;
            blockedWalkFrames = 0;
            if (doorToEnter) useDoor(doorToEnter);
            else if (actionToTrigger) triggerRoomAction(actionToTrigger);
            else if (callbackToTrigger) callbackToTrigger();
          };

          if (dist < 18) {
            if (target.waypoints && target.waypoints.length > 1) {
              const rest = target.waypoints.slice(1);
              setWalkTarget({
                ...target,
                x: rest[0].x,
                y: rest[0].y,
                waypoints: rest,
              });
              blockedWalkFrames = 0;
            } else {
              finishArrival();
            }
          } else {
            const stepDist = Math.min(dist, WALK_SPEED_WORLD * 1.15 * dt);
            const moved = stepMovement(
              (diffX / dist) * stepDist,
              (diffY / dist) * stepDist,
              false
            );
            wasMoving = true;
            if (!moved) {
              blockedWalkFrames += 1;
              if (blockedWalkFrames >= 6) {
                if (target.waypoints && target.waypoints.length > 1) {
                  const rest = target.waypoints.slice(1);
                  setWalkTarget({
                    ...target,
                    x: rest[0].x,
                    y: rest[0].y,
                    waypoints: rest,
                  });
                  blockedWalkFrames = 0;
                } else {
                  const canTrigger =
                    (target.doorToEnter && dist < 155) ||
                    ((target.actionToTrigger || target.callbackToTrigger) && dist < 155);
                  if (canTrigger) {
                    finishArrival();
                  } else {
                    setWalkTarget(null);
                    stopWalking();
                    wasMoving = false;
                    blockedWalkFrames = 0;
                  }
                }
              }
            } else {
              blockedWalkFrames = 0;
            }
          }
        } else if (wasMoving) {
          stopWalking();
          wasMoving = false;
          blockedWalkFrames = 0;
        }
      } else {
        // Always reset active drag vector when paused/modal is open
        if (fingerDragDirRef.current.dx !== 0 || fingerDragDirRef.current.dy !== 0) {
          setFingerDragDir(0, 0);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [stepMovement, stopWalking, setWalkTarget, useDoor, triggerRoomAction]);

  const isNight = state.timeOfDay === 'night';
  const isEvening = state.timeOfDay === 'evening';
  const modalTheme = isNight ? 'night' : 'day';

  const slideOffset =
    transitionDirection === 'right'
      ? { enterX: 54, exitX: -54, enterY: 0, exitY: 0 }
      : transitionDirection === 'left'
      ? { enterX: -54, exitX: 54, enterY: 0, exitY: 0 }
      : transitionDirection === 'up'
      ? { enterX: 0, exitX: 0, enterY: -36, exitY: 36 }
      : transitionDirection === 'down'
      ? { enterX: 0, exitX: 0, enterY: 36, exitY: -36 }
      : { enterX: 0, exitX: 0, enterY: 0, exitY: 0 };

  const renderRoom = () => {
    switch (state.currentRoom) {
      case 'exterior':
        return <ExteriorEntrance />;
      case 'living':
        return <LivingRoom />;
      case 'developer':
        return <DeveloperRoom />;
      case 'bedroom':
        return <Bedroom />;
      case 'kitchen':
        return <Kitchen />;
      case 'dining':
        return <DiningRoom />;
      case 'bathroom':
        return <Bathroom />;
      case 'wardrobe':
        return <Wardrobe />;
      case 'balcony':
        return <Balcony />;
      case 'study':
        return <StudyRoom />;
      case 'garden':
        return <IndoorGarden />;
      case 'gym':
        return <GymRoom />;
      case 'beauty':
        return <BeautyRoom />;
      case 'laundry':
        return <LaundryRoom />;
      case 'theatre':
        return <HomeTheatre />;
      case 'lounge':
        return <RelaxationLounge />;
      case 'rooftop':
        return <RooftopGarden />;
      case 'pool':
        return <SwimmingPoolRoom />;
      case 'guest-bedroom':
        return <GuestBedroom />;
      case 'city':
        return <CityStreet />;
    }
  };

  return (
    <div
      onMouseMove={(e) => setCursorPos({ x: e.clientX, y: e.clientY })}
      className={`relative w-screen h-[100dvh] overflow-hidden transition-colors duration-700 ${
        isNight
          ? 'bg-gradient-to-br from-[#131830] via-[#22284A] to-[#1A2242]'
          : isEvening
          ? 'bg-gradient-to-br from-[#FFE0EE] via-[#E9D9FF] to-[#D6E6FF]'
          : 'bg-gradient-to-br from-[#FFF8F5] via-[#F7EFFF] to-[#D9EEFF]'
      }`}
    >
      <div
        className="pointer-events-none fixed -top-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-40"
        style={{ backgroundColor: isNight ? '#FF6FAD' : '#FF9FCB' }}
      />
      <div
        className="pointer-events-none fixed -bottom-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-40"
        style={{ backgroundColor: '#A8D8FF' }}
      />

      {/* Minimal Floating HUD & Route Minimap */}
      <ApartmentHUD
        onInteractKey={triggerProximityInteract}
        onActionKey={handleContextualAction}
        onSetTouchDir={(dx, dy) => {
          if (dx !== 0 || dy !== 0) setWalkTarget(null);
          touchDirRef.current = { dx, dy };
        }}
        onSetTouchRun={(running) => {
          touchRunRef.current = running;
          setIsSprinting(running);
        }}
        viewMode={viewMode}
        onToggleViewMode={() => setViewMode((v) => (v === '2d' ? 'isometric' : '2d'))}
      />

      {/* Interactive Isometric Dollhouse Overview Mode (All 19 Connected Rooms) */}
      <AnimatePresence>
        {viewMode === 'isometric' && !welcomeOpen && (
          <IsometricDollhouseView onExitTo2D={() => setViewMode('2d')} />
        )}
      </AnimatePresence>

      {/* Edit Mode Sidebar Drawer */}
      <EditModeOverlay />

      {/* Active Home Gym Workout Timer Bar */}
      <WorkoutTimer />

      {/* Active Cooking Session Floating HUD */}
      <CookingHUD onOpenStation={() => setActivePanel('kitchen-cook')} />

      {/* Timed Fade-In / Fade-Out "WELCOME HOME, SRIYA! ♡" Banner (Never permanently covers screen!) */}
      <AnimatePresence>
        {!welcomeOpen &&
          state.currentRoom === 'exterior' &&
          activePanel === null &&
          (showWelcomeHomeBanner || arrivalPhase === 'walking-up') && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45 }}
              className="fixed top-16 left-1/2 -translate-x-1/2 z-30 flex items-center px-5 py-2 rounded-full bg-[#FFF9F7]/90 backdrop-blur-md shadow-[0_6px_24px_rgba(148,132,190,0.2)]"
            >
              <span className="font-pixel text-[11px] sm:text-xs text-[#303B60] tracking-wide">
                WELCOME HOME, SRIYA! <span className="text-[#FF6FAD]">♡</span>
              </span>
            </motion.div>
          )}
      </AnimatePresence>

      {/* Cozy Indoor Entry Shoe-Change Routine Prompt */}
      <AnimatePresence>
        {showEntryShoePrompt && state.currentRoom === 'living' && activePanel === null && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            className="fixed bottom-16 left-1/2 -translate-x-1/2 z-40 px-4 py-3 rounded-3xl glass-pastel border-2 border-[#FF9FCB] shadow-xl flex flex-wrap items-center justify-center gap-2.5 max-w-[92vw]"
          >
            <span className="text-xs font-bold text-[#303B60]">
              👟 Welcome inside, Sriya! Place your outdoor shoes on the rack?
            </span>
            <button
              type="button"
              onClick={() => {
                switchToIndoorFootwear('cute-slippers');
                pushToast('🐰', 'Placed outdoor shoes on rack & slipped into Cute Slippers!');
              }}
              className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white text-xs font-bold shadow-sm"
            >
              Wear Cute Slippers
            </button>
            <button
              type="button"
              onClick={() => {
                switchToIndoorFootwear('barefoot');
                pushToast('🦶', 'Placed outdoor shoes on rack — walking barefoot indoors!');
              }}
              className="px-3 py-1.5 rounded-xl bg-[#D9EEFF] text-[#303B60] text-xs font-bold"
            >
              Barefoot
            </button>
            <button
              type="button"
              onClick={() => {
                setShowEntryShoePrompt(false);
                setActivePanel('shoe-rack');
              }}
              className="px-3 py-1.5 rounded-xl bg-white text-[#303B60] text-xs font-bold border border-[#CDBBFF]"
            >
              Open Shoe Rack
            </button>
            <button
              type="button"
              onClick={() => setShowEntryShoePrompt(false)}
              className="text-xs text-[#6A739C] hover:text-[#303B60] px-1 font-bold"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Room Entry Banner (suppressed on exterior so Welcome Home never duplicates!) */}
      <AnimatePresence>
        {roomBanner && state.currentRoom !== 'exterior' && (
          <motion.div
            key={roomBanner.name}
            initial={{ opacity: 0, y: -16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.95 }}
            transition={{ duration: 0.28 }}
            className="pointer-events-none fixed top-16 left-1/2 -translate-x-1/2 z-40"
          >
            <div
              className={`px-5 py-2.5 rounded-2xl shadow-glass-soft flex items-center gap-2.5 ${
                isNight ? 'glass-pastel-night text-[#FFF8F5]' : 'glass-pastel text-[#303B60]'
              }`}
            >
              <span className="text-xl">{roomBanner.icon}</span>
              <span className="font-pixel text-xs sm:text-sm tracking-wide">
                {roomBanner.name}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Interactive Apartment Viewport (Full-Bleed 100vw×100dvh on Mobile, Framed Card on Desktop) */}
      <main className="w-full h-full p-0 md:pt-14 md:pb-4 md:px-6 flex items-center justify-center">
        <div
          className={`relative w-full h-full max-w-none md:max-w-[1540px] rounded-none md:rounded-3xl overflow-hidden transition-all duration-700 flex items-center justify-center ${
            isNight
              ? 'bg-[#181D38]/85 ring-0 md:ring-1 md:ring-[#CDBBFF]/30 md:shadow-[0_24px_80px_rgba(12,15,35,0.65)]'
              : 'bg-white/55 ring-0 md:ring-2 md:ring-white/85 md:shadow-[0_24px_80px_rgba(170,145,220,0.22)]'
          }`}
        >
          <div
            className="pointer-events-none absolute inset-0 z-10 animate-ambient-shift"
            style={{ mixBlendMode: isNight ? 'screen' : 'multiply' }}
          />

          <EnvironmentCanvas
            timeOfDay={state.timeOfDay}
            weather={state.weather}
            roomId={state.currentRoom}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={state.currentRoom}
              initial={{ opacity: 0.25, x: slideOffset.enterX, y: slideOffset.enterY }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              exit={{ opacity: 0.2, x: slideOffset.exitX, y: slideOffset.exitY }}
              transition={{ duration: 0.26, ease: 'easeOut' }}
              className="w-full h-full flex items-center justify-center"
            >
              <Suspense
                fallback={
                  <div className="font-pixel text-xs text-[#FF6FAD] animate-pulse">
                    Entering Room...
                  </div>
                }
              >
                {renderRoom()}
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Cursor Tooltip */}
      <Tooltip
        info={activePanel || editMode || shopOpen ? null : tooltip}
        pos={cursorPos}
        theme={modalTheme}
      />

      {/* Animated Opening Welcome Screen — "WELCOME TO SRIYA'S APARTMENT ♡" */}
      <AnimatePresence>
        {welcomeOpen && (
          <WelcomeScreen
            onEnterApartment={(startMusic) => {
              dismissWelcome();
              if (startMusic && !isMusicPlaying) {
                togglePlayMusic();
              }
            }}
          />
        )}
      </AnimatePresence>

      {/* Live Achievement Unlock Banner */}
      <AnimatePresence>
        {latestAchievementBanner && (
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-3xl bg-gradient-to-r from-[#FF6FAD] via-[#CDBBFF] to-[#75BDF5] text-white shadow-2xl border-2 border-white flex items-center gap-3"
          >
            <span className="text-2xl">{latestAchievementBanner.icon}</span>
            <div>
              <p className="font-pixel text-[10px] tracking-wider opacity-90">ACHIEVEMENT UNLOCKED!</p>
              <p className="font-bold text-sm">
                {latestAchievementBanner.title} · {latestAchievementBanner.rewardLabel}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full Virtual Computer Desktop OS, Furniture Shop & Room Interaction Panels */}
      <AnimatePresence>
        {activePanel === 'computer' && (
          <VirtualComputer
            onExitComputer={() => {
              setActivePanel(null);
              setCharacterPose('idle', 'Stood up from Virtual Computer');
            }}
          />
        )}
        {shopOpen && <FurnitureShopModal onClose={() => setShopOpen(false)} />}
        {activePanel === 'map' && <ApartmentMapModal onClose={() => setActivePanel(null)} />}
        {activePanel === 'books' && (
          <PersonalLibrary onClose={() => setActivePanel(null)} />
        )}
        {activePanel === 'calendar' && (
          <CalendarModal
            theme={modalTheme}
            events={events}
            onAddEvent={(title, dayOffset, time) => {
              setEvents((prev) => [
                ...prev,
                { id: `ev-${Date.now()}`, title, dayOffset, time, category: 'Sprint', accent: 'pink' },
              ]);
              pushToast('📅', `Added "${title}"`);
            }}
            onClose={() => setActivePanel(null)}
          />
        )}
        {activePanel === 'music' && (
          <MusicPlayerModal
            theme={modalTheme}
            isPlaying={isMusicPlaying}
            currentTrack={currentTrack}
            volume={volume}
            onTogglePlay={togglePlayMusic}
            onSelectTrack={selectTrack}
            onChangeVolume={changeVolume}
            onClose={() => setActivePanel(null)}
          />
        )}
        {activePanel === 'wardrobe' && <WardrobePanel onClose={() => setActivePanel(null)} />}
        {activePanel === 'cooking' && <CookingPanel onClose={() => setActivePanel(null)} />}
        {activePanel === 'dining' && (
          <DiningStudioModal
            onClose={() => setActivePanel(null)}
            onGoToKitchenCook={() => {
              setActivePanel(null);
              navigateToRoom('kitchen', { x: 642, y: 668 });
              setActivePanel('kitchen-recipes');
            }}
            onGoToKitchenSink={() => {
              setActivePanel(null);
              navigateToRoom('kitchen', { x: 505, y: 668 });
              setActivePanel('kitchen-sink');
            }}
          />
        )}
        {activePanel === 'alarm' && <AlarmPanel onClose={() => setActivePanel(null)} />}
        {activePanel === 'mirror' && <MirrorPanel onClose={() => setActivePanel(null)} />}
        {activePanel === 'study-hub' && (
          <StudyHub
            onClose={() => setActivePanel(null)}
            onOpenComputer={() => setActivePanel('computer')}
            onOpenLibrary={() => setActivePanel('books')}
          />
        )}
        {activePanel === 'studio-art' && (
          <ArtStudio onClose={() => setActivePanel(null)} />
        )}
        {activePanel === 'studio-inspiration' && (
          <InspirationWall onClose={() => setActivePanel(null)} />
        )}
        {activePanel === 'studio-journal' && (
          <JournalingCorner onClose={() => setActivePanel(null)} />
        )}
        {activePanel === 'garden-hub' && (
          <BotanicalGardenModal
            onClose={() => setActivePanel(null)}
            onFeedback={(msg) => pushToast('🌸', msg)}
          />
        )}
        {activePanel === 'bathroom-spa' && (
          <LuxuryBathroomModal
            onClose={() => setActivePanel(null)}
            onOpenMirror={() => setActivePanel('mirror')}
            onOpenBeautyStudio={() => {
              setActivePanel(null);
              navigateToRoom('beauty', { x: 660, y: 710 });
              setActivePanel('beauty-studio');
            }}
            onFeedback={(msg) => pushToast('🛁', msg)}
          />
        )}
        {activePanel === 'rooftop-resort' && (
          <RooftopResortModal
            onClose={() => setActivePanel(null)}
            onOpenCinema={() => setActivePanel('cinema-studio')}
            onOpenYoga={() => setActivePanel('gym-tracker')}
            onOpenMusic={() => setActivePanel('music')}
            onFeedback={(msg) => pushToast('🌴', msg)}
          />
        )}
        {activePanel === 'gym-tracker' && <WorkoutTracker onClose={() => setActivePanel(null)} />}
        {activePanel === 'kitchen-fridge' && (
          <Refrigerator
            onClose={() => setActivePanel(null)}
            onOpenCookingStation={() => setActivePanel('kitchen-cook')}
            onOpenGroceryStore={() => setActivePanel('kitchen-grocery')}
          />
        )}
        {activePanel === 'kitchen-pantry' && (
          <Pantry
            onClose={() => setActivePanel(null)}
            onOpenCookingStation={() => setActivePanel('kitchen-cook')}
            onOpenGroceryStore={() => setActivePanel('kitchen-grocery')}
          />
        )}
        {activePanel === 'kitchen-recipes' && (
          <RecipeBook
            onClose={() => setActivePanel(null)}
            onStartCooking={() => setActivePanel('kitchen-cook')}
            onOpenGroceryStore={() => setActivePanel('kitchen-grocery')}
          />
        )}
        {activePanel === 'kitchen-cook' && (
          <CookingStation
            onClose={() => setActivePanel(null)}
            onOpenRecipeBook={() => setActivePanel('kitchen-recipes')}
            onOpenFridge={() => setActivePanel('kitchen-fridge')}
            onOpenPantry={() => setActivePanel('kitchen-pantry')}
            onOpenDining={() => setActivePanel('kitchen-dining')}
            onOpenGroceryStore={() => setActivePanel('kitchen-grocery')}
            onOpenApronModal={() => setActivePanel('kitchen-apron')}
          />
        )}
        {activePanel === 'kitchen-grocery' && (
          <GroceryStore onClose={() => setActivePanel(null)} />
        )}
        {activePanel === 'kitchen-dining' && (
          <DiningInteraction
            onClose={() => setActivePanel(null)}
            onOpenRecipeBook={() => setActivePanel('kitchen-recipes')}
            onOpenSink={() => setActivePanel('kitchen-sink')}
          />
        )}
        {activePanel === 'kitchen-sink' && (
          <DishwashingSystem onClose={() => setActivePanel(null)} />
        )}
        {activePanel === 'kitchen-cupboard' && (
          <Cupboard
            cupboardZone={activeCupboardZone}
            onCloseAndClimbDown={() => setActivePanel(null)}
            onReturnStool={() => {
              setActivePanel(null);
              window.dispatchEvent(new CustomEvent('sriya-return-step-stool'));
            }}
          />
        )}
        {activePanel === 'kitchen-storage' && (
          <KitchenStorage
            onClose={() => setActivePanel(null)}
            onRequestUpperCupboard={(zone) => {
              setActivePanel(null);
              window.dispatchEvent(
                new CustomEvent('sriya-request-upper-cupboard', { detail: zone })
              );
            }}
          />
        )}
        {activePanel === 'kitchen-apron' && (
          <ApronSystem
            onClose={() => setActivePanel(null)}
            onFeedback={(msg) => pushToast('👩‍🍳', msg)}
          />
        )}
        {activePanel === 'shoe-rack' && <ShoeRackModal onClose={() => setActivePanel(null)} />}
        {activePanel === 'iphone' && <IPhoneModal onClose={() => setActivePanel(null)} />}
        {activePanel === 'beauty-studio' && (
          <BeautyStudioModal
            onClose={() => setActivePanel(null)}
            onOpenWardrobe={() => setActivePanel('wardrobe')}
          />
        )}
        {activePanel === 'laundry-studio' && (
          <LaundryStudioModal
            onClose={() => setActivePanel(null)}
            onOpenWardrobe={() => setActivePanel('wardrobe')}
          />
        )}
        {activePanel === 'cinema-studio' && (
          <CinemaScreen
            onClose={() => setActivePanel(null)}
            onOpenComputer={() => setActivePanel('computer')}
            onOpenMusic={() => setActivePanel('music')}
            onFeedback={(msg) => pushToast('🎬', msg)}
          />
        )}
        {activePanel === 'smart-home' && <SmartHomeModal onClose={() => setActivePanel(null)} />}
        {mobileHubOpen && (
          <MobileInstallAndSyncModal onClose={() => setMobileHubOpen(false)} />
        )}
      </AnimatePresence>
    </div>
  );
};
