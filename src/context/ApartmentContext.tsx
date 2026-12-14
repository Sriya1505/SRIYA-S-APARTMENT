import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useBathroom } from '../bathroom/BathroomInteractionSystem';
import { useBeautyStudio } from '../beauty/BeautyStudioContext';
import { useDining } from '../dining/DiningInteractionSystem';
import { useBotanicalGarden } from '../garden/GardeningInteractionSystem';
import { useRooftop } from '../rooftop/RooftopInteractionSystem';
import { useCharacterState } from '../character/CharacterStateManager';
import { APARTMENT_ROOMS, DEFAULT_APARTMENT_STATE } from '../data/apartmentData';
import { useCustomization } from '../editor/CustomizationContext';
import { GYM_STATIONS, GymEquipmentId } from '../gym/FitnessCharacterAnimations';
import { useGym } from '../gym/GymInteractionManager';
import { useKitchen } from '../kitchen/CookingController';
import { useLaundry } from '../laundry/LaundryWorkflow';
import { useTheatre } from '../theatre/MovieNightSystem';
import { usePersonal } from '../personal/PersonalContext';
import { useWorld } from '../world/WorldContext';
import {
  ROOM_INTERACTIVE_ANCHORS,
  RoomInteractiveAnchor,
  getRoomActiveColliders,
  resolveMovementWithCollisions,
  resolveSafeSpawnPoint,
} from '../engine/collisionSystem';
import {
  ROOM_SEAT_ANCHORS,
  SeatAnchor,
  buildPlacedSeatAnchors,
  buildPlacedSeatInteractiveAnchors,
} from '../engine/seatingSystem';
import { findEntranceDoor, findRoomRoute, getEntranceSpawnForDoor } from '../engine/roomGraph';
import {
  ClickRipple,
  WorldPoint,
  computeClickWalkPath,
} from '../engine/ClickInteractionManager';
import {
  AccessoryId,
  AlarmItem,
  ApartmentPersistedState,
  CharacterFacing,
  CharacterPose,
  DiningDecorId,
  DiningSetupId,
  DoorAnimState,
  DoorConnection,
  FurnitureState,
  InteractionPanelType,
  OutfitId,
  PotStyleId,
  RoomId,
  TimeOfDay,
  TooltipPayload,
  WeatherMode,
} from '../types/apartment';
import { AmbientTrack, ToastMessage } from '../types/workspace';
import { ambientAudio } from '../utils/ambientAudio';

const STORAGE_KEY = 'my-dream-apartment-state-v2';

const LEGACY_DEMO_STUDY_TASKS = new Set([
  'Finish pastel pixel room transitions',
  'Read Framer Motion spring physics chapter',
  'Water sakura bonsai in Indoor Garden',
]);

function loadPersistedState(): ApartmentPersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APARTMENT_STATE;
    const parsed = JSON.parse(raw) as Omit<Partial<ApartmentPersistedState>, 'currentRoom'> & {
      currentRoom?: string;
    };
    const migratedRoom = parsed.currentRoom === 'pet-room' ? 'lounge' : parsed.currentRoom;
    const roomId: RoomId =
      migratedRoom && APARTMENT_ROOMS[migratedRoom as RoomId]
        ? (migratedRoom as RoomId)
        : DEFAULT_APARTMENT_STATE.currentRoom;
    const rawStudyTasks = Array.isArray(parsed.furniture?.studyTasks)
      ? parsed.furniture!.studyTasks.filter((t) => !LEGACY_DEMO_STUDY_TASKS.has(t.text))
      : DEFAULT_APARTMENT_STATE.furniture.studyTasks;
    return {
      ...DEFAULT_APARTMENT_STATE,
      ...parsed,
      currentRoom: roomId,
      character: {
        ...DEFAULT_APARTMENT_STATE.character,
        ...(parsed.character ?? {}),
      },
      furniture: {
        ...DEFAULT_APARTMENT_STATE.furniture,
        ...(parsed.furniture ?? {}),
        studyTasks: rawStudyTasks,
      },
      completedActivities:
        parsed.completedActivities ?? DEFAULT_APARTMENT_STATE.completedActivities,
    };
  } catch {
    return DEFAULT_APARTMENT_STATE;
  }
}

export interface WalkTarget {
  x: number;
  y: number;
  waypoints?: WorldPoint[];
  doorToEnter?: DoorConnection;
  actionToTrigger?: string;
  callbackToTrigger?: () => void;
  label?: string;
}

interface ApartmentContextValue {
  state: ApartmentPersistedState;
  activePanel: InteractionPanelType;
  setActivePanel: (panel: InteractionPanelType) => void;
  tooltip: TooltipPayload | null;
  setTooltip: (info: TooltipPayload | null) => void;
  toasts: ToastMessage[];
  pushToast: (emoji: string, text: string) => void;
  showHotspots: boolean;
  setShowHotspots: React.Dispatch<React.SetStateAction<boolean>>;
  debugCollisions: boolean;
  setDebugCollisions: React.Dispatch<React.SetStateAction<boolean>>;
  // Free-roaming point-and-click movement, pathfinding, ripple & door transitions
  isSprinting: boolean;
  setIsSprinting: (s: boolean) => void;
  isTransitioning: boolean;
  transitionDirection: 'left' | 'right' | 'up' | 'down' | 'fade';
  doorAnimStates: Record<string, DoorAnimState>;
  roomBanner: { icon: string; name: string } | null;
  walkTarget: WalkTarget | null;
  setWalkTarget: (target: WalkTarget | null) => void;
  clickRipple: ClickRipple | null;
  spawnClickRipple: (x: number, y: number, color?: string) => void;
  walkToPoint: (x: number, y: number) => boolean;
  walkToAndInteract: (
    targetX: number,
    targetY: number,
    actionOrCallback: string | (() => void),
    options?: string | { immediateRadius?: number; label?: string; rippleColor?: string }
  ) => void;
  stepMovement: (dx: number, dy: number, sprinting: boolean) => boolean;
  stopWalking: () => void;
  approachAndUseDoor: (door: DoorConnection) => void;
  useDoor: (door: DoorConnection) => void;
  // Floor Plan route navigation + explicit fast travel
  selectedMapRoom: RoomId | null;
  setSelectedMapRoom: (roomId: RoomId | null) => void;
  activeRoute: RoomId[];
  fastTravelToRoom: (roomId: RoomId) => void;
  navigateToRoom: (roomId: RoomId, customSpawn?: { x: number; y: number }) => void;
  // Proximity detection & interaction + Global Seating System
  nearestDoor: DoorConnection | null;
  nearestObject: RoomInteractiveAnchor | null;
  activeSeat: SeatAnchor | null;
  sitOnSeat: (seat: SeatAnchor) => void;
  standUpFromSeat: () => void;
  triggerProximityInteract: () => void;
  triggerRoomAction: (actionId: string) => void;
  // Character helpers
  moveCharacterBy: (dx: number, dy: number) => void;
  moveCharacterTo: (x: number, y: number, pose?: CharacterPose, statusText?: string) => void;
  setCharacterPose: (pose: CharacterPose, statusText?: string, facing?: CharacterFacing) => void;
  setOutfit: (outfitId: OutfitId) => void;
  setAccessory: (accessoryId: AccessoryId) => void;
  saveOutfitCombo: (name: string) => void;
  // Environment
  setTimeOfDay: (mode: TimeOfDay) => void;
  cycleTimeOfDay: () => void;
  toggleWeather: () => void;
  // Audio
  isMusicPlaying: boolean;
  currentTrack: AmbientTrack['id'];
  volume: number;
  togglePlayMusic: () => void;
  selectTrack: (track: AmbientTrack['id']) => void;
  changeVolume: (v: number) => void;
  // Furniture / Interactions
  updateFurniture: (patch: Partial<FurnitureState>) => void;
  toggleFurnitureFlag: (
    key:
      | 'tvOn'
      | 'livingLampOn'
      | 'livingCurtainsOpen'
      | 'pcBooted'
      | 'miniFridgeOpen'
      | 'bedLampOn'
      | 'bedroomCurtainsOpen'
      | 'fridgeOpen'
      | 'stoveOn'
      | 'diningLightOn'
      | 'showerOn'
      | 'bathroomLightOn'
      | 'bathroomCabinetOpen'
      | 'bubbleBathOn'
      | 'fairyLightsOn'
      | 'studyLampOn',
    toastOn?: [string, string],
    toastOff?: [string, string]
  ) => void;
  brewCoffee: () => void;
  startMicrowave: (secs: number) => void;
  cookRecipe: (recipeName: string) => void;
  setDiningOptions: (patch: {
    diningSetup?: DiningSetupId;
    diningDecor?: DiningDecorId;
    diningFood?: string;
  }) => void;
  waterPlant: (plantId: string) => void;
  cyclePlantPot: (plantId: string) => void;
  addAlarm: (time: string, label: string) => void;
  toggleAlarm: (id: string) => void;
  deleteAlarm: (id: string) => void;
  addStudyTask: (text: string) => void;
  toggleStudyTask: (id: string) => void;
  deleteStudyTask: (id: string) => void;
  setStudyNotes: (notes: string) => void;
  completeStudySession: () => void;
  recordActivity: (label: string) => void;
  resetApartment: () => void;
  // Dev room typing pulse
  typingPulse: number;
  activeKeyIndex: number | null;
  triggerKeyboardPulse: (keyIdx: number) => void;
}

const ApartmentContext = createContext<ApartmentContextValue | null>(null);

export const ApartmentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { playTransientAnim, appearance, applyAppearance } = useCharacterState();
  const { placedByRoom, editMode } = useCustomization();
  const placedByRoomRef = useRef(placedByRoom);
  placedByRoomRef.current = placedByRoom;
  const { startEquipmentWorkout, stopWorkout, activeSession } = useGym();
  const { brewKitchenCoffee, drinkKitchenWater, toggleRiceCooker, toggleToaster } = useKitchen();
  const { setActiveTab: setBeautyTab } = useBeautyStudio();
  const { setActiveTab: setDiningTab, pullOutChair } = useDining();
  const { setActiveTab: setLaundryTab } = useLaundry();
  const { setActiveTab: setTheatreTab, theatre: theatreState } = useTheatre();
  const { setActiveTab: setGardenTab } = useBotanicalGarden();
  const { setActiveTab: setBathTab } = useBathroom();
  const { setActiveTab: setRooftopTab } = useRooftop();
  const {
    unlockAchievement,
  } = useWorld();
  const {
    markArrivalCompleted,
    ringDoorbell,
    isWearingOutdoorShoes,
    setShowEntryShoePrompt,
    toggleEntranceLights,
    waterEntrancePlants,
  } = usePersonal();
  const [state, setState] = useState<ApartmentPersistedState>(() => {
    const loaded = loadPersistedState();
    // On every fresh page load, start outside Sriya's main door while preserving all saved furniture/outfits/inventory!
    return {
      ...loaded,
      currentRoom: 'exterior',
      character: {
        ...loaded.character,
        x: 720,
        y: 822,
        facing: 'back',
        pose: 'idle',
        statusText: 'Arriving home outside APT #15 ♡',
      },
    };
  });
  const [activePanel, setActivePanel] = useState<InteractionPanelType>(null);
  const [tooltip, setTooltip] = useState<TooltipPayload | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [showHotspots, setShowHotspots] = useState(false);
  const [debugCollisions, setDebugCollisions] = useState(false);
  const [activeSeat, setActiveSeat] = useState<SeatAnchor | null>(null);
  const activeSeatRef = useRef<SeatAnchor | null>(null);
  activeSeatRef.current = activeSeat;

  // Movement, Door Transitions & Route Guidance
  const [isSprinting, setIsSprinting] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionDirection, setTransitionDirection] = useState<
    'left' | 'right' | 'up' | 'down' | 'fade'
  >('fade');
  const [doorAnimStates, setDoorAnimStates] = useState<Record<string, DoorAnimState>>({});
  const [roomBanner, setRoomBanner] = useState<{ icon: string; name: string } | null>(null);
  const [walkTarget, setWalkTarget] = useState<WalkTarget | null>(null);
  const [clickRipple, setClickRipple] = useState<ClickRipple | null>(null);
  const [selectedMapRoom, setSelectedMapRoom] = useState<RoomId | null>(null);

  const rippleTimerRef = useRef<number | null>(null);
  const spawnClickRipple = useCallback((x: number, y: number, color = '#FF85B8') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setClickRipple({ id, x, y, color });
    if (rippleTimerRef.current !== null) window.clearTimeout(rippleTimerRef.current);
    rippleTimerRef.current = window.setTimeout(() => {
      setClickRipple((cur) => (cur?.id === id ? null : cur));
    }, 520);
  }, []);

  // Audio state
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<AmbientTrack['id']>('lofi');
  const [volume, setVolume] = useState(0.35);

  // Dev keyboard feedback
  const [typingPulse, setTypingPulse] = useState(0);
  const [activeKeyIndex, setActiveKeyIndex] = useState<number | null>(null);

  const keyTimerRef = useRef<number | null>(null);
  const bannerTimerRef = useRef<number | null>(null);
  const transitioningRef = useRef(false);
  const transitionWatchdogRef = useRef<number | null>(null);

  // When exiting Edit Room Mode, ensure Sriya is on a clear walkable tile if solid furniture was placed under her
  useEffect(() => {
    if (editMode) return;
    setState((prev) => {
      const room = APARTMENT_ROOMS[prev.currentRoom];
      const colliders = getRoomActiveColliders(
        prev.currentRoom,
        placedByRoomRef.current[prev.currentRoom]
      );
      const safe = resolveSafeSpawnPoint(
        prev.character.x,
        prev.character.y,
        room.walkBounds,
        colliders
      );
      if (Math.abs(safe.x - prev.character.x) < 1 && Math.abs(safe.y - prev.character.y) < 1) {
        return prev;
      }
      return {
        ...prev,
        character: { ...prev.character, x: safe.x, y: safe.y },
      };
    });
  }, [editMode, placedByRoom]);

  // Persist to localStorage (debounced slightly on rapid movement)
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // ignore quota errors
      }
    }, 180);
    return () => window.clearTimeout(id);
  }, [state]);

  // Microwave countdown tick
  useEffect(() => {
    if (state.furniture.microwaveSeconds <= 0) return;
    const id = window.setInterval(() => {
      setState((prev) => ({
        ...prev,
        furniture: {
          ...prev.furniture,
          microwaveSeconds: Math.max(0, prev.furniture.microwaveSeconds - 1),
        },
      }));
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.furniture.microwaveSeconds > 0]);

  useEffect(() => {
    return () => {
      ambientAudio.stop();
    };
  }, []);

  const pushToast = useCallback((emoji: string, text: string) => {
    const id = Date.now() + Math.floor(Math.random() * 10000);
    setToasts((prev) => [...prev.slice(-2), { id, emoji, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  const showRoomBanner = useCallback((roomId: RoomId) => {
    const def = APARTMENT_ROOMS[roomId];
    setRoomBanner({ icon: def.icon, name: def.name });
    if (bannerTimerRef.current !== null) window.clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(() => {
      setRoomBanner(null);
    }, 1900);
  }, []);

  const recordActivity = useCallback((label: string) => {
    setState((prev) => {
      if (prev.completedActivities.includes(label)) return prev;
      return {
        ...prev,
        completedActivities: [label, ...prev.completedActivities].slice(0, 24),
      };
    });
  }, []);

  // Compute BFS shortest walking route when a destination is highlighted on Floor Plan
  const activeRoute = useMemo(() => {
    if (!selectedMapRoom || selectedMapRoom === state.currentRoom) return [];
    return findRoomRoute(state.currentRoom, selectedMapRoom);
  }, [state.currentRoom, selectedMapRoom]);

  // Compute nearest door within interaction proximity
  const nearestDoor = useMemo(() => {
    const room = APARTMENT_ROOMS[state.currentRoom];
    let best: DoorConnection | null = null;
    let bestDist = 148;
    for (const d of room.doors) {
      // Compare against doorway threshold (spawnX/spawnY or door.x/door.y)
      const distDoor = Math.hypot(state.character.x - d.x, state.character.y - d.y);
      const distSpawn = Math.hypot(state.character.x - d.spawnX, state.character.y - d.spawnY);
      const dist = Math.min(distDoor, distSpawn);
      if (dist < bestDist) {
        bestDist = dist;
        best = d;
      }
    }
    return best;
  }, [state.currentRoom, state.character.x, state.character.y]);

  // Compute nearest interactive object within proximity (includes dynamically moved/placed Edit-Mode seating!)
  const nearestObject = useMemo(() => {
    const baseAnchors = ROOM_INTERACTIVE_ANCHORS[state.currentRoom] ?? [];
    const placedSeatAnchors = buildPlacedSeatInteractiveAnchors(
      state.currentRoom,
      placedByRoom[state.currentRoom]
    );
    const anchors = [...baseAnchors, ...placedSeatAnchors];
    let best: RoomInteractiveAnchor | null = null;
    let bestDist = Infinity;
    for (const a of anchors) {
      const dist = Math.hypot(state.character.x - a.x, state.character.y - a.y);
      if (dist <= a.radius && dist < bestDist) {
        bestDist = dist;
        best = a;
      }
    }
    return best;
  }, [state.currentRoom, state.character.x, state.character.y, placedByRoom]);

  // Global Seating System: sit cleanly on any built-in or Edit-Mode seat & stand up safely!
  const sitOnSeat = useCallback(
    (seat: SeatAnchor) => {
      if (transitioningRef.current) return;
      if (activeSession) stopWorkout(false);
      setWalkTarget(null);
      setActiveSeat(seat);
      setState((prev) => ({
        ...prev,
        character: {
          ...prev.character,
          x: seat.seatX,
          y: seat.seatY,
          facing: seat.facing,
          pose: 'sitting',
          statusText: seat.statusText,
        },
      }));
      if (seat.recline) playTransientAnim('RECLINING', 1400);
      pushToast('🛋️', `Seated on ${seat.label} · Click anywhere to stand up`);
    },
    [activeSession, stopWorkout, playTransientAnim, pushToast]
  );

  const standUpFromSeat = useCallback(() => {
    const seat = activeSeatRef.current;
    setActiveSeat(null);
    setWalkTarget(null);
    setState((prev) => {
      const roomDef = APARTMENT_ROOMS[prev.currentRoom];
      const colliders = getRoomActiveColliders(
        prev.currentRoom,
        placedByRoomRef.current[prev.currentRoom]
      );
      const safe = resolveSafeSpawnPoint(
        seat ? seat.standX : prev.character.x,
        seat ? seat.standY : Math.min(roomDef.walkBounds.maxY, prev.character.y + 42),
        roomDef.walkBounds,
        colliders
      );
      return {
        ...prev,
        character: {
          ...prev.character,
          x: safe.x,
          y: safe.y,
          facing: 'front',
          pose: 'idle',
          statusText: `Standing in ${roomDef.shortName}`,
        },
      };
    });
    pushToast('✨', 'Stood up cleanly!');
  }, [pushToast]);

  // Clear seated state automatically on room changes
  useEffect(() => {
    setActiveSeat(null);
  }, [state.currentRoom]);

  // Continuous movement step with AABB sliding collision detection (locked cleanly while seated!)
  const stepMovement = useCallback(
    (dx: number, dy: number, sprinting: boolean): boolean => {
      if (transitioningRef.current) return false;
      if (activeSeatRef.current) return false;
      if (activeSession) stopWorkout(false);
      let moved = false;

    setState((prev) => {
      const room = APARTMENT_ROOMS[prev.currentRoom];
      const colliders = getRoomActiveColliders(
        prev.currentRoom,
        placedByRoomRef.current[prev.currentRoom]
      );
      const res = resolveMovementWithCollisions(
        prev.character.x,
        prev.character.y,
        dx,
        dy,
        room.walkBounds,
        colliders
      );

      let facing: CharacterFacing = prev.character.facing;
      if (Math.abs(dx) >= Math.abs(dy)) {
        if (dx < -0.1) facing = 'left';
        else if (dx > 0.1) facing = 'right';
      } else {
        if (dy < -0.1) facing = 'back';
        else if (dy > 0.1) facing = 'front';
      }

      if (Math.abs(res.x - prev.character.x) > 0.05 || Math.abs(res.y - prev.character.y) > 0.05) {
        moved = true;
      }

      return {
        ...prev,
        character: {
          ...prev.character,
          x: res.x,
          y: res.y,
          facing,
          pose: 'walking',
          statusText: sprinting
            ? `Running in ${room.shortName} ⚡`
            : `Exploring ${room.shortName}`,
        },
      };
    });

    if (moved) {
      ambientAudio.playFootstep(sprinting);
    }
    return moved;
  }, [activeSession, stopWorkout]);

  const stopWalking = useCallback(() => {
    setState((prev) =>
      prev.character.pose === 'walking'
        ? { ...prev, character: { ...prev.character, pose: 'idle' } }
        : prev
    );
  }, []);

  // Full animated physical door opening -> walk-through -> room transition -> door closing!
  const useDoor = useCallback(
    (door: DoorConnection) => {
      if (transitioningRef.current) return;

      if (door.locked) {
        ambientAudio.playLockedDoor();
        pushToast('🔒', door.lockReason ?? 'This door is currently locked.');
        return;
      }

      transitioningRef.current = true;
      setIsTransitioning(true);
      if (transitionWatchdogRef.current !== null) {
        window.clearTimeout(transitionWatchdogRef.current);
      }
      // Safety watchdog: guarantees a door transition can NEVER permanently lock movement
      transitionWatchdogRef.current = window.setTimeout(() => {
        transitioningRef.current = false;
        setIsTransitioning(false);
      }, 1400);
      setWalkTarget(null);
      setTooltip(null);
      setActivePanel(null);
      if (activeSession) stopWorkout(false);

      const fromRoom = state.currentRoom;
      const slideDir: 'left' | 'right' | 'up' | 'down' =
        door.side === 'right'
          ? 'right'
          : door.side === 'left'
          ? 'left'
          : door.side === 'top'
          ? 'up'
          : 'down';
      setTransitionDirection(slideDir);

      // Phase 1: Door handle turns + character faces door and plays DOOR_OPENING animation
      playTransientAnim('DOOR_OPENING', 520);
      setDoorAnimStates((prev) => ({ ...prev, [door.id]: 'handle' }));
      setState((prev) => ({
        ...prev,
        character: {
          ...prev.character,
          facing:
            door.side === 'left'
              ? 'left'
              : door.side === 'right'
              ? 'right'
              : door.side === 'top'
              ? 'back'
              : 'front',
        },
      }));
      ambientAudio.playDoorOpen();

      // Phase 2: Door visibly swings open
      window.setTimeout(() => {
        setDoorAnimStates((prev) => ({ ...prev, [door.id]: 'opening' }));
      }, 130);

      // Phase 3: Door fully open & Sriya physically walks through the open doorway
      window.setTimeout(() => {
        setDoorAnimStates((prev) => ({ ...prev, [door.id]: 'open' }));
        setState((prev) => ({
          ...prev,
          character: {
            ...prev.character,
            x: door.side === 'left' ? door.spawnX - 58 : door.side === 'right' ? door.spawnX + 58 : door.x,
            y: door.side === 'top' ? door.spawnY - 46 : door.side === 'bottom' ? door.spawnY + 46 : door.spawnY,
            facing:
              door.side === 'left'
                ? 'left'
                : door.side === 'right'
                ? 'right'
                : door.side === 'top'
                ? 'back'
                : 'front',
            pose: 'walking',
            statusText: `Walking through ${door.label} door...`,
          },
        }));
      }, 280);

      // Phase 4: Enter destination room right at the corresponding entrance door & close door behind her!
      window.setTimeout(() => {
        const targetRoomDef = APARTMENT_ROOMS[door.targetRoom];
        const entranceDoor = findEntranceDoor(door.targetRoom, fromRoom, door.targetDoorId);
        const rawSpawn = getEntranceSpawnForDoor(door.targetRoom, entranceDoor);
        const targetColliders = getRoomActiveColliders(
          door.targetRoom,
          placedByRoomRef.current[door.targetRoom]
        );
        const safeSpawn = resolveSafeSpawnPoint(
          rawSpawn.x,
          rawSpawn.y,
          targetRoomDef.walkBounds,
          targetColliders
        );

        setState((prev) => ({
          ...prev,
          currentRoom: door.targetRoom,
          character: {
            ...prev.character,
            x: safeSpawn.x,
            y: safeSpawn.y,
            facing: rawSpawn.facing,
            pose: 'idle',
            statusText: `In ${targetRoomDef.name}`,
          },
        }));

        // Show entrance door open -> visibly closing behind Sriya!
        if (entranceDoor) {
          setDoorAnimStates({ [entranceDoor.id]: 'open' });
          window.setTimeout(() => {
            setDoorAnimStates({ [entranceDoor.id]: 'closing' });
            ambientAudio.playDoorClose();
          }, 220);
          window.setTimeout(() => {
            setDoorAnimStates({});
          }, 520);
        } else {
          setDoorAnimStates({});
        }

        showRoomBanner(door.targetRoom);
        recordActivity(`Walked into ${targetRoomDef.shortName}`);

        // Arrival completion & realistic entry shoe routine!
        if (fromRoom === 'exterior' && door.targetRoom === 'living') {
          markArrivalCompleted();
          if (isWearingOutdoorShoes) {
            setShowEntryShoePrompt(true);
            pushToast('👟', 'Welcome home, Sriya! Change out of outdoor shoes at the rack?');
          }
        } else if (door.targetRoom === 'exterior') {
          setShowEntryShoePrompt(false);
        }

        setSelectedMapRoom((dest) => {
          if (dest === door.targetRoom) {
            pushToast('🎉', `Arrived at ${targetRoomDef.name}!`);
            return null;
          }
          return dest;
        });

        if (transitionWatchdogRef.current !== null) {
          window.clearTimeout(transitionWatchdogRef.current);
          transitionWatchdogRef.current = null;
        }
        transitioningRef.current = false;
        setIsTransitioning(false);
      }, 500);
    },
    [state.currentRoom, pushToast, showRoomBanner, recordActivity]
  );

  // Centralized A* point-and-click walk helper (auto-stands up if seated, avoids obstacles!)
  const walkToPoint = useCallback(
    (rawX: number, rawY: number): boolean => {
      if (transitioningRef.current) return false;
      if (activeSeatRef.current) {
        standUpFromSeat();
      }
      const room = APARTMENT_ROOMS[state.currentRoom];
      const colliders = getRoomActiveColliders(
        state.currentRoom,
        placedByRoomRef.current[state.currentRoom]
      );
      const path = computeClickWalkPath(
        { x: state.character.x, y: state.character.y },
        { x: rawX, y: rawY },
        room.walkBounds,
        colliders
      );
      if (!path.reachable || path.waypoints.length === 0) {
        pushToast('✨', 'Cannot walk there — try clicking an open spot nearby');
        return false;
      }
      const first = path.waypoints[0];
      spawnClickRipple(path.finalTarget.x, path.finalTarget.y, '#FF9FCB');
      setWalkTarget({
        x: first.x,
        y: first.y,
        waypoints: path.waypoints,
      });
      return true;
    },
    [state.currentRoom, state.character.x, state.character.y, standUpFromSeat, spawnClickRipple, pushToast]
  );

  // Clicking a door stands Sriya up if seated, pathfinds cleanly to the doorway, then opens & walks through it!
  const approachAndUseDoor = useCallback(
    (door: DoorConnection) => {
      if (transitioningRef.current) return;
      if (activeSeatRef.current) {
        standUpFromSeat();
      }
      spawnClickRipple(door.spawnX, door.spawnY, '#A8D8FF');
      const dist = Math.min(
        Math.hypot(state.character.x - door.spawnX, state.character.y - door.spawnY),
        Math.hypot(state.character.x - door.x, state.character.y - door.y)
      );
      if (dist < 135) {
        useDoor(door);
        return;
      }
      const room = APARTMENT_ROOMS[state.currentRoom];
      const colliders = getRoomActiveColliders(
        state.currentRoom,
        placedByRoomRef.current[state.currentRoom]
      );
      const path = computeClickWalkPath(
        { x: state.character.x, y: state.character.y },
        { x: door.spawnX, y: door.spawnY },
        room.walkBounds,
        colliders
      );
      if (!path.reachable || path.waypoints.length === 0) {
        // Fallback direct approach toward doorway threshold so doors are always accessible
        setWalkTarget({ x: door.spawnX, y: door.spawnY, doorToEnter: door, label: door.label });
      } else {
        const first = path.waypoints[0];
        setWalkTarget({
          x: first.x,
          y: first.y,
          waypoints: path.waypoints,
          doorToEnter: door,
          label: door.label,
        });
      }
    },
    [state.currentRoom, state.character.x, state.character.y, standUpFromSeat, spawnClickRipple, useDoor]
  );

  // Explicit opt-in fast travel (only when user clicks Fast Travel button!)
  const fastTravelToRoom = useCallback(
    (roomId: RoomId) => {
      const def = APARTMENT_ROOMS[roomId];
      const colliders = getRoomActiveColliders(roomId, placedByRoomRef.current[roomId]);
      const safe = resolveSafeSpawnPoint(def.spawnX, def.spawnY, def.walkBounds, colliders);
      transitioningRef.current = false;
      setIsTransitioning(false);
      setTransitionDirection('fade');
      setWalkTarget(null);
      setTooltip(null);
      setActivePanel(null);
      setSelectedMapRoom(null);
      setState((prev) => ({
        ...prev,
        currentRoom: roomId,
        character: {
          ...prev.character,
          x: safe.x,
          y: safe.y,
          pose: 'idle',
          facing: 'front',
          statusText: `Fast-traveled to ${def.name}`,
        },
      }));
      showRoomBanner(roomId);
      pushToast('⚡', `Fast-traveled to ${def.name}`);
    },
    [showRoomBanner, pushToast]
  );

  const navigateToRoom = useCallback(
    (roomId: RoomId, customSpawn?: { x: number; y: number }) => {
      const def = APARTMENT_ROOMS[roomId];
      const colliders = getRoomActiveColliders(roomId, placedByRoomRef.current[roomId]);
      const safe = resolveSafeSpawnPoint(
        customSpawn?.x ?? def.spawnX,
        customSpawn?.y ?? def.spawnY,
        def.walkBounds,
        colliders
      );
      transitioningRef.current = false;
      setIsTransitioning(false);
      setTransitionDirection('fade');
      setWalkTarget(null);
      setTooltip(null);
      setActivePanel(null);
      setState((prev) => ({
        ...prev,
        currentRoom: roomId,
        character: {
          ...prev.character,
          x: safe.x,
          y: safe.y,
          pose: 'idle',
          facing: 'front',
          statusText: `In ${def.name}`,
        },
      }));
      showRoomBanner(roomId);
    },
    [showRoomBanner]
  );

  const moveCharacterBy = useCallback(
    (dx: number, dy: number) => {
      stepMovement(dx, dy, false);
      window.setTimeout(() => stopWalking(), 180);
    },
    [stepMovement, stopWalking]
  );

  const moveCharacterTo = useCallback(
    (x: number, y: number, pose: CharacterPose = 'idle', statusText?: string) => {
      setWalkTarget(null);
      setState((prev) => {
        const room = APARTMENT_ROOMS[prev.currentRoom];
        const colliders = getRoomActiveColliders(
          prev.currentRoom,
          placedByRoomRef.current[prev.currentRoom]
        );
        // Always snap interaction destinations to the closest clear walkable point
        // so clicking ANY furniture, grocery tablet, table, or chair NEVER traps Sriya!
        const safe =
          pose === 'sleeping'
            ? {
                x: Math.max(room.walkBounds.minX, Math.min(room.walkBounds.maxX, x)),
                y: Math.max(room.walkBounds.minY, Math.min(room.walkBounds.maxY, y)),
              }
            : resolveSafeSpawnPoint(x, y, room.walkBounds, colliders);
        const facing: CharacterFacing =
          safe.x < prev.character.x - 10
            ? 'left'
            : safe.x > prev.character.x + 10
            ? 'right'
            : 'front';
        return {
          ...prev,
          character: {
            ...prev.character,
            x: safe.x,
            y: safe.y,
            facing,
            pose,
            statusText: statusText ?? `In ${room.shortName}`,
          },
        };
      });
    },
    []
  );

  const setCharacterPose = useCallback(
    (pose: CharacterPose, statusText?: string, facing?: CharacterFacing) => {
      setState((prev) => ({
        ...prev,
        character: {
          ...prev.character,
          pose,
          facing: facing ?? prev.character.facing,
          statusText: statusText ?? prev.character.statusText,
        },
      }));
    },
    []
  );

  const setOutfit = useCallback(
    (outfitId: OutfitId) => {
      setState((prev) => ({
        ...prev,
        character: { ...prev.character, outfitId, statusText: 'Trying on a new pastel outfit ✨' },
      }));
      recordActivity('Changed outfit in Wardrobe');
      pushToast('👗', 'Outfit updated!');
    },
    [pushToast, recordActivity]
  );

  const setAccessory = useCallback(
    (accessoryId: AccessoryId) => {
      setState((prev) => ({
        ...prev,
        character: { ...prev.character, accessoryId },
      }));
      pushToast('🎀', 'Accessory updated!');
    },
    [pushToast]
  );

  const saveOutfitCombo = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        character: {
          ...prev.character,
          savedCombos: [
            {
              id: `combo-${Date.now()}`,
              name: trimmed,
              outfitId: prev.character.outfitId,
              accessoryId: prev.character.accessoryId,
            },
            ...prev.character.savedCombos,
          ],
        },
      }));
      pushToast('💖', `Saved outfit combo "${trimmed}"`);
    },
    [pushToast]
  );

  const setTimeOfDay = useCallback(
    (mode: TimeOfDay) => {
      setState((prev) => ({ ...prev, timeOfDay: mode }));
      const label =
        mode === 'morning'
          ? 'Morning Pastel Sunlight ☀️'
          : mode === 'evening'
          ? 'Pink & Lavender Sunset 🌇'
          : 'Starry Neon Night 🌙';
      pushToast(mode === 'morning' ? '☀️' : mode === 'evening' ? '🌇' : '🌙', label);
    },
    [pushToast]
  );

  const cycleTimeOfDay = useCallback(() => {
    setState((prev) => {
      const order: TimeOfDay[] = ['morning', 'evening', 'night'];
      const next = order[(order.indexOf(prev.timeOfDay) + 1) % order.length];
      return { ...prev, timeOfDay: next };
    });
  }, []);

  const toggleWeather = useCallback(() => {
    setState((prev) => {
      const next: WeatherMode = prev.weather === 'clear' ? 'rain' : 'clear';
      pushToast(
        next === 'rain' ? '🌧️' : '🌤️',
        next === 'rain' ? 'Cozy Pastel Rain started' : 'Clear dreamy skies'
      );
      return { ...prev, weather: next };
    });
  }, [pushToast]);

  const togglePlayMusic = useCallback(() => {
    if (isMusicPlaying) {
      ambientAudio.stop();
      setIsMusicPlaying(false);
      pushToast('🎧', 'Music paused');
    } else {
      ambientAudio.setVolume(volume);
      ambientAudio.start(currentTrack);
      setIsMusicPlaying(true);
      pushToast('🎵', 'Playing pastel studio lo-fi');
    }
  }, [isMusicPlaying, volume, currentTrack, pushToast]);

  const selectTrack = useCallback(
    (track: AmbientTrack['id']) => {
      setCurrentTrack(track);
      ambientAudio.setTrack(track);
      if (!isMusicPlaying) {
        ambientAudio.setVolume(volume);
        ambientAudio.start(track);
        setIsMusicPlaying(true);
      }
    },
    [isMusicPlaying, volume]
  );

  const changeVolume = useCallback((v: number) => {
    setVolume(v);
    ambientAudio.setVolume(v);
  }, []);

  const updateFurniture = useCallback((patch: Partial<FurnitureState>) => {
    setState((prev) => ({
      ...prev,
      furniture: { ...prev.furniture, ...patch },
    }));
  }, []);

  const toggleFurnitureFlag: ApartmentContextValue['toggleFurnitureFlag'] = useCallback(
    (key, toastOn, toastOff) => {
      setState((prev) => {
        const nextVal = !prev.furniture[key];
        if (nextVal && toastOn) pushToast(toastOn[0], toastOn[1]);
        if (!nextVal && toastOff) pushToast(toastOff[0], toastOff[1]);
        return {
          ...prev,
          furniture: { ...prev.furniture, [key]: nextVal },
        };
      });
    },
    [pushToast]
  );

  const brewCoffee = useCallback(() => {
    updateFurniture({ coffeeBrewing: true });
    playTransientAnim('DRINKING', 2600);
    setCharacterPose('idle', 'Enjoying fresh pastel coffee ☕');
    pushToast('☕', 'Brewing & sipping fresh pastel coffee...');
    recordActivity('Made coffee in Kitchen');
    window.setTimeout(() => {
      updateFurniture({ coffeeBrewing: false });
      playTransientAnim('CELEBRATING', 1200);
      pushToast('✨', 'Coffee is ready! Happy vibes');
    }, 2600);
  }, [updateFurniture, playTransientAnim, setCharacterPose, pushToast, recordActivity]);

  const startMicrowave = useCallback(
    (secs: number) => {
      updateFurniture({ microwaveSeconds: secs });
      pushToast('⏲️', `Microwave timer set for ${secs}s`);
    },
    [updateFurniture, pushToast]
  );

  const cookRecipe = useCallback(
    (recipeName: string) => {
      setState((prev) => ({
        ...prev,
        character: { ...prev.character, pose: 'cooking', statusText: `Cooked ${recipeName}!` },
        furniture: {
          ...prev.furniture,
          cookedDishes: prev.furniture.cookedDishes.includes(recipeName)
            ? prev.furniture.cookedDishes
            : [recipeName, ...prev.furniture.cookedDishes],
          diningFood: recipeName,
        },
      }));
      recordActivity(`Cooked ${recipeName}`);
      playTransientAnim('CELEBRATING', 1400);
      pushToast('🍰', `Crafted ${recipeName}! Ready for Dining Room`);
    },
    [pushToast, recordActivity, playTransientAnim]
  );

  const setDiningOptions: ApartmentContextValue['setDiningOptions'] = useCallback(
    (patch) => {
      updateFurniture(patch);
      pushToast('🍽️', 'Dining table styling updated!');
    },
    [updateFurniture, pushToast]
  );

  const waterPlant = useCallback(
    (plantId: string) => {
      setState((prev) => {
        const plants = prev.furniture.plants.map((p) =>
          p.id === plantId
            ? { ...p, growth: Math.min(100, p.growth + 18), waterCount: p.waterCount + 1 }
            : p
        );
        const target = plants.find((p) => p.id === plantId);
        if (target) {
          pushToast(
            target.growth >= 85 ? '🌸' : '💧',
            target.growth >= 85
              ? `${target.name} is in full bloom! (${target.growth}%)`
              : `Watered ${target.name} → ${target.growth}% grown`
          );
        }
        return {
          ...prev,
          character: {
            ...prev.character,
            pose: 'watering',
            statusText: 'Watering indoor garden 🌿',
          },
          furniture: { ...prev.furniture, plants },
        };
      });
      recordActivity('Watered plants in Indoor Garden');
    },
    [pushToast, recordActivity]
  );

  const cyclePlantPot = useCallback(
    (plantId: string) => {
      const order: PotStyleId[] = ['pink-ceramic', 'blue-striped', 'lavender-terra', 'bunny-cream'];
      setState((prev) => ({
        ...prev,
        furniture: {
          ...prev.furniture,
          plants: prev.furniture.plants.map((p) => {
            if (p.id !== plantId) return p;
            const next = order[(order.indexOf(p.potStyle) + 1) % order.length];
            return { ...p, potStyle: next };
          }),
        },
      }));
      pushToast('🪴', 'Swapped ceramic plant pot style!');
    },
    [pushToast]
  );

  const addAlarm = useCallback(
    (time: string, label: string) => {
      const nextAlarm: AlarmItem = {
        id: `al-${Date.now()}`,
        time,
        label: label.trim() || 'Cozy Reminder',
        enabled: true,
      };
      setState((prev) => ({
        ...prev,
        furniture: { ...prev.furniture, alarms: [...prev.furniture.alarms, nextAlarm] },
      }));
      pushToast('⏰', `Alarm set for ${time}`);
    },
    [pushToast]
  );

  const toggleAlarm = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      furniture: {
        ...prev.furniture,
        alarms: prev.furniture.alarms.map((a) =>
          a.id === id ? { ...a, enabled: !a.enabled } : a
        ),
      },
    }));
  }, []);

  const deleteAlarm = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      furniture: {
        ...prev.furniture,
        alarms: prev.furniture.alarms.filter((a) => a.id !== id),
      },
    }));
  }, []);

  const addStudyTask = useCallback(
    (text: string) => {
      const t = text.trim();
      if (!t) return;
      setState((prev) => ({
        ...prev,
        furniture: {
          ...prev.furniture,
          studyTasks: [
            ...prev.furniture.studyTasks,
            { id: `st-${Date.now()}`, text: t, done: false },
          ],
        },
      }));
      pushToast('📝', 'Added task to Study list');
    },
    [pushToast]
  );

  const toggleStudyTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      furniture: {
        ...prev.furniture,
        studyTasks: prev.furniture.studyTasks.map((t) =>
          t.id === id ? { ...t, done: !t.done } : t
        ),
      },
    }));
  }, []);

  const deleteStudyTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      furniture: {
        ...prev.furniture,
        studyTasks: prev.furniture.studyTasks.filter((t) => t.id !== id),
      },
    }));
  }, []);

  const setStudyNotes = useCallback(
    (notes: string) => {
      updateFurniture({ studyNotes: notes });
    },
    [updateFurniture]
  );

  const completeStudySession = useCallback(() => {
    setState((prev) => ({
      ...prev,
      furniture: {
        ...prev.furniture,
        completedStudySessions: prev.furniture.completedStudySessions + 1,
      },
    }));
    recordActivity('Completed a Study Pomodoro session');
    playTransientAnim('CELEBRATING', 1500);
    pushToast('🎓', 'Study session complete! Great focus ✨');
  }, [pushToast, recordActivity, playTransientAnim]);

  const triggerKeyboardPulse = useCallback((keyIdx: number) => {
    setActiveKeyIndex(keyIdx);
    setTypingPulse((p) => p + 1);
    ambientAudio.playKeyClick();
    if (keyTimerRef.current !== null) window.clearTimeout(keyTimerRef.current);
    keyTimerRef.current = window.setTimeout(() => setActiveKeyIndex(null), 180);
  }, []);

  // Centralized proximity interactive object action dispatcher (for Press E!)
  const triggerRoomAction = useCallback(
    (actionId: string) => {
      ambientAudio.playInteractChime();
      switch (actionId) {
        case 'living:sofa': {
          const livingSeats = ROOM_SEAT_ANCHORS.living ?? [];
          if (livingSeats.length > 0) {
            if (activeSeatRef.current && activeSeatRef.current.id.startsWith('living-sofa-')) {
              standUpFromSeat();
            } else {
              // Pick the closest L-shaped sofa cushion (Left, Middle, or Right Chaise) to Sriya!
              let bestSeat = livingSeats[0];
              let bestDist = Infinity;
              for (const s of livingSeats) {
                const d = Math.hypot(state.character.x - s.seatX, state.character.y - s.seatY);
                if (d < bestDist) {
                  bestDist = d;
                  bestSeat = s;
                }
              }
              sitOnSeat(bestSeat);
              recordActivity(`Relaxed on ${bestSeat.label}`);
            }
          }
          break;
        }
        case 'living:tv':
          playTransientAnim('USING_REMOTE', 900);
          setActivePanel('living-tv');
          break;
        case 'living:refreshments':
          setActivePanel('living-refreshments');
          break;
        case 'living:books':
          setCharacterPose('reading', 'Reading living room books 📚');
          setActivePanel('books');
          break;
        case 'living:plant':
          pushToast('🌿', 'Living room indoor garden rustles happily!');
          break;
        case 'living:lamp':
          setActivePanel('living-lighting');
          break;
        case 'dev:code':
          moveCharacterTo(720, 725, 'coding', 'Using DreamOS Virtual Computer 💻');
          unlockAchievement('code-queen');
          setActivePanel('computer');
          break;
        case 'dev:dashboard':
          moveCharacterTo(720, 725, 'coding', 'Opening DreamOS & GitHub 🖥️');
          setActivePanel('computer');
          break;
        case 'dev:projects':
          moveCharacterTo(720, 725, 'coding', 'Opening DreamOS Browser & Preview 🌐');
          setActivePanel('computer');
          break;
        case 'dev:pc':
          toggleFurnitureFlag('pcBooted', ['🖥️', 'Gaming PC RGB Startup!'], ['🖥️', 'PC Sleep Mode']);
          break;
        case 'dev:fridge':
          toggleFurnitureFlag('miniFridgeOpen', ['🧃', 'Mini fridge opened!'], ['🧃', 'Mini fridge closed']);
          break;
        case 'bedroom:sleep':
          if (state.character.pose === 'sleeping') {
            moveCharacterTo(720, 730, 'idle', 'Woke up refreshed ☀️');
            pushToast('☀️', 'Stretched and ready for the day!');
          } else {
            moveCharacterTo(720, 560, 'sleeping', 'Taking a cozy nap 💤');
            pushToast('💤', 'Tucked into pastel blankets... Zzz');
          }
          break;
        case 'bedroom:alarm':
          setActivePanel('alarm');
          break;
        case 'bedroom:lamp':
          toggleFurnitureFlag('bedLampOn', ['💡', 'Bedside lamp ON'], ['🌙', 'Bedside lamp OFF']);
          break;
        case 'bedroom:wardrobe':
          setActivePanel('wardrobe');
          break;
        case 'bedroom:mirror':
          setActivePanel('mirror');
          break;
        case 'personal:shoe-rack':
          setActivePanel('shoe-rack');
          break;
        case 'personal:shoe-bench': {
          const benchSeat = ROOM_SEAT_ANCHORS.exterior?.[0];
          if (benchSeat) {
            if (activeSeatRef.current?.id === benchSeat.id) standUpFromSeat();
            else {
              sitOnSeat(benchSeat);
              pushToast('🛋️', 'Sitting on the velvet shoe-changing bench!');
            }
          }
          break;
        }
        case 'personal:entrance-mirror':
          setActivePanel('mirror');
          break;
        case 'personal:entrance-console':
          setActivePanel('exterior-console');
          break;
        case 'personal:entrance-plants':
          waterEntrancePlants();
          playTransientAnim('WATERING', 1600);
          pushToast('🌿', 'Watered the penthouse entrance plants — blossoms glowing!');
          recordActivity('Watered the luxury penthouse entrance plants');
          break;
        case 'personal:entrance-lights':
          toggleEntranceLights();
          pushToast('✨', 'Toggled penthouse entrance wall sconces & welcome lights!');
          break;
        case 'personal:doorbell':
          ringDoorbell();
          pushToast('🔔', 'Ding-dong! Welcome home, Sriya ♡');
          break;
        case 'world:beauty':
        case 'beauty:vanity':
          setBeautyTab('vanity');
          setCharacterPose('sitting', 'Applying makeup at Luxury Vanity 💄');
          setActivePanel('beauty-studio');
          break;
        case 'beauty:skincare':
          setBeautyTab('skincare');
          setActivePanel('beauty-studio');
          break;
        case 'beauty:dyson':
          setBeautyTab('dyson');
          setActivePanel('beauty-studio');
          break;
        case 'beauty:perfume-jewelry':
          setBeautyTab('perfume-jewelry');
          setActivePanel('beauty-studio');
          break;
        case 'beauty:nails':
          setBeautyTab('nails');
          setCharacterPose('sitting', 'Doing gel manicure & self-care spa 💅');
          setActivePanel('beauty-studio');
          break;
        case 'world:wash':
          setLaundryTab('washer');
          playTransientAnim('INTERACTING', 900);
          setActivePanel('laundry-studio');
          break;
        case 'world:dry':
          setLaundryTab('dryer');
          playTransientAnim('INTERACTING', 900);
          setActivePanel('laundry-studio');
          break;
        case 'world:fold':
          setLaundryTab('fold');
          playTransientAnim('FOLDING_LAUNDRY', 1400);
          setActivePanel('laundry-studio');
          break;
        case 'laundry:sort':
          setLaundryTab('sort');
          playTransientAnim('FOLDING_LAUNDRY', 1200);
          setActivePanel('laundry-studio');
          break;
        case 'laundry:iron':
          setLaundryTab('iron');
          playTransientAnim('IRONING', 1400);
          setActivePanel('laundry-studio');
          break;
        case 'laundry:care':
          setLaundryTab('care');
          playTransientAnim('SEWING', 1400);
          setActivePanel('laundry-studio');
          break;
        case 'laundry:linens':
          setLaundryTab('linens');
          playTransientAnim('INTERACTING', 900);
          setActivePanel('laundry-studio');
          break;
        case 'laundry:board':
          setLaundryTab('board');
          setActivePanel('laundry-studio');
          break;
        case 'world:popcorn':
          setTheatreTab('snacks');
          playTransientAnim('EATING_POPCORN', 1200);
          setActivePanel('cinema-studio');
          break;
        case 'world:movie-night':
          setTheatreTab('movie-night');
          playTransientAnim('USING_REMOTE', 900);
          setActivePanel('cinema-studio');
          break;
        case 'theatre:screen':
          setTheatreTab(theatreState.selectedVideo ? 'cinema' : 'youtube');
          playTransientAnim('USING_REMOTE', 900);
          setActivePanel('cinema-studio');
          break;
        case 'theatre:gaming':
          setTheatreTab('gaming');
          playTransientAnim('INTERACTING', 900);
          setActivePanel('cinema-studio');
          break;
        case 'world:lounge-relax': {
          const seat = ROOM_SEAT_ANCHORS.lounge?.[0];
          if (seat) sitOnSeat(seat);
          else {
            setCharacterPose('relaxing', 'Unwinding on the cloud daybed ☁️');
            playTransientAnim('RESTING', 2000);
          }
          break;
        }
        case 'world:lounge-tea':
          setCharacterPose('relaxing', 'Sipping warm rose matcha tea 🫖');
          playTransientAnim('DRINKING', 1800);
          unlockAchievement('zen-lounge');
          pushToast('🫖', 'Enjoying warm rose chamomile & matcha tea!');
          break;
        case 'world:lounge-music':
          setActivePanel('music');
          break;
        case 'world:roof-flowers':
          setRooftopTab('ambience');
          setActivePanel('rooftop-resort');
          break;
        case 'world:roof-sunset':
          setRooftopTab('cinema-yoga');
          setActivePanel('rooftop-resort');
          break;
        case 'world:swim':
          setRooftopTab('pool');
          setActivePanel('rooftop-resort');
          break;
        case 'rooftop:jacuzzi':
          setRooftopTab('jacuzzi');
          setActivePanel('rooftop-resort');
          break;
        case 'rooftop:bar':
          setRooftopTab('bar');
          setActivePanel('rooftop-resort');
          break;
        case 'world:city-cafe':
          playTransientAnim('DRINKING', 1800);
          unlockAchievement('first-coffee');
          pushToast('☕', 'Enjoyed a pastel iced latte at City Café!');
          break;
        case 'world:city-mall':
          setActivePanel('wardrobe');
          break;
        case 'kitchen:apron': {
          const outfits = ['cook-pink-apron', 'cook-blue-apron', 'cook-chef-outfit'] as const;
          const next = outfits[(outfits.indexOf(appearance.outfit as (typeof outfits)[number]) + 1) % outfits.length];
          applyAppearance({ ...appearance, outfit: next });
          playTransientAnim('CELEBRATING', 1100);
          pushToast('👩‍🍳', 'Changed into pastel cooking outfit!');
          break;
        }
        case 'kitchen:fridge':
          setActivePanel('kitchen-fridge');
          break;
        case 'kitchen:pantry':
          setActivePanel('kitchen-pantry');
          break;
        case 'kitchen:sink':
          setActivePanel('kitchen-sink');
          break;
        case 'kitchen:stove':
        case 'kitchen:microwave':
        case 'kitchen:blender':
        case 'kitchen:cook':
          setCharacterPose('cooking', 'Cooking at the pastel station 🍳');
          setActivePanel('kitchen-cook');
          break;
        case 'kitchen:rice-cooker':
          toggleRiceCooker();
          pushToast('🍚', 'Toggled pastel rice cooker!');
          break;
        case 'kitchen:toaster':
          toggleToaster();
          pushToast('🍞', 'Toggled pastel toaster!');
          break;
        case 'kitchen:coffee':
          brewKitchenCoffee();
          unlockAchievement('first-coffee');
          pushToast('☕', 'Brewing fresh pastel coffee!');
          break;
        case 'kitchen:water':
          drinkKitchenWater();
          pushToast('💧', 'Drank chilled pure water!');
          break;
        case 'kitchen:dining':
          setActivePanel('kitchen-dining');
          break;
        case 'kitchen:recipes':
          setActivePanel('kitchen-recipes');
          break;
        case 'kitchen:grocery':
          setActivePanel('kitchen-grocery');
          break;
        case 'dining:style':
          setDiningTab('dine');
          setActivePanel('dining');
          break;
        case 'dining:buffet':
          setDiningTab('buffet');
          setActivePanel('dining');
          break;
        case 'dining:cafe':
          setDiningTab('cafe');
          setActivePanel('dining');
          break;
        case 'dining:sit': {
          pullOutChair(3);
          const seat = ROOM_SEAT_ANCHORS.dining?.[0];
          if (seat) sitOnSeat(seat);
          else setCharacterPose('sitting', 'Enjoying a meal at the luxury dining table 🍽️');
          break;
        }
        case 'bathroom:shower':
          setBathTab('shower');
          setActivePanel('bathroom-spa');
          break;
        case 'bathroom:mirror':
          setBathTab('vanity');
          setActivePanel('bathroom-spa');
          break;
        case 'bathroom:tub':
          setBathTab('bathtub');
          setActivePanel('bathroom-spa');
          break;
        case 'bathroom:skincare':
          setBathTab('skincare');
          setActivePanel('bathroom-spa');
          break;
        case 'bathroom:linens':
          setBathTab('linens');
          setActivePanel('bathroom-spa');
          break;
        case 'wardrobe:stylist':
          setActivePanel('wardrobe');
          break;
        case 'balcony:relax': {
          const seat = ROOM_SEAT_ANCHORS.balcony?.[0];
          if (seat) sitOnSeat(seat);
          else setCharacterPose('relaxing', 'Admiring the pastel skyline 🌅');
          break;
        }
        case 'balcony:weather':
          toggleWeather();
          break;
        case 'balcony:lights':
          toggleFurnitureFlag('fairyLightsOn', ['✨', 'Fairy lights sparkling!'], ['🌙', 'Fairy lights OFF']);
          break;
        case 'study:books':
          setCharacterPose('reading', 'Reading from Study bookshelf 📚');
          setActivePanel('books');
          break;
        case 'study:chair': {
          const seat = ROOM_SEAT_ANCHORS.study?.[0];
          if (seat) sitOnSeat(seat);
          else setCharacterPose('reading', 'Reading in plush study armchair 📖');
          break;
        }
        case 'study:hub':
          setCharacterPose('reading', 'Focusing at the Creative Productivity Board 🎓');
          setActivePanel('study-hub');
          break;
        case 'studio:inspiration':
          setCharacterPose('idle', 'Updating Pinterest Moodboard & Inspiration Wall 📌');
          setActivePanel('studio-inspiration');
          break;
        case 'studio:art':
          setCharacterPose('idle', 'Painting & sketching at the Art Studio 🎨');
          setActivePanel('studio-art');
          break;
        case 'studio:journal':
          setCharacterPose('sitting', 'Writing in Pink Journal & Weekly Planner 📔');
          setActivePanel('studio-journal');
          break;
        case 'garden:hub':
          setGardenTab('flowers');
          setActivePanel('garden-hub');
          break;
        case 'garden:edibles':
          setGardenTab('edibles');
          setActivePanel('garden-hub');
          break;
        case 'garden:greenhouse':
          setGardenTab('greenhouse');
          setActivePanel('garden-hub');
          break;
        case 'garden:florist':
          setGardenTab('florist');
          setActivePanel('garden-hub');
          break;
        case 'garden:bench': {
          const seat = ROOM_SEAT_ANCHORS.garden?.[0];
          if (seat) sitOnSeat(seat);
          else setCharacterPose('relaxing', 'Relaxing beside the garden fountain 🌿');
          break;
        }
        case 'guest:wardrobe':
          setActivePanel('guest-wardrobe');
          break;
        case 'guest:vanity': {
          const stool = ROOM_SEAT_ANCHORS['guest-bedroom']?.find(
            (s) => s.id === 'guest-vanity-stool'
          );
          if (stool) sitOnSeat(stool);
          setActivePanel('mirror');
          break;
        }
        case 'guest:bed':
          setActivePanel('guest-bed');
          break;
        case 'guest:tv':
          setActivePanel('cinema-studio');
          break;
        case 'guest:chair': {
          const chair = ROOM_SEAT_ANCHORS['guest-bedroom']?.find(
            (s) => s.id === 'guest-reading-chair'
          );
          if (chair) sitOnSeat(chair);
          else setCharacterPose('reading', 'Reading in the boutique guest chair 📖');
          break;
        }
        case 'guest:hospitality':
          setActivePanel('guest-hospitality');
          break;
        default:
          if (actionId.startsWith('seat:')) {
            const seatId = actionId.replace('seat:', '');
            const allSeats = [
              ...(ROOM_SEAT_ANCHORS[state.currentRoom] ?? []),
              ...buildPlacedSeatAnchors(state.currentRoom, placedByRoomRef.current[state.currentRoom]),
            ];
            const found = allSeats.find((s) => s.id === seatId);
            if (found) {
              if (activeSeatRef.current?.id === found.id) standUpFromSeat();
              else sitOnSeat(found);
            }
          } else if (actionId.startsWith('garden:water:')) {
            waterPlant(actionId.replace('garden:water:', ''));
          } else if (actionId.startsWith('gym:')) {
            const stationId = actionId.replace('gym:', '') as GymEquipmentId;
            const station = GYM_STATIONS[stationId];
            if (station) {
              if (stationId === 'water-station') {
                moveCharacterTo(station.standX, station.standY, 'idle', 'Hydrating at the water station 💧');
                playTransientAnim('DRINKING', 2000);
                pushToast('💧', 'Refreshing water break!');
              } else if (stationId === 'digital-display') {
                moveCharacterTo(station.standX, station.standY, 'idle', 'Checking Workout Tracker 📊');
                playTransientAnim('CHECKING_STATS', 1400);
                setActivePanel('gym-tracker');
              } else if (stationId === 'speaker') {
                setActivePanel('music');
              } else {
                moveCharacterTo(station.standX, station.standY, 'idle', `Training: ${station.defaultExercise}`);
                startEquipmentWorkout(stationId);
                pushToast('💪', `Started ${station.defaultExercise}!`);
              }
            }
          }
          break;
      }
    },
    [
      state.character.pose,
      setCharacterPose,
      pushToast,
      recordActivity,
      toggleFurnitureFlag,
      setActivePanel,
      moveCharacterTo,
      brewCoffee,
      startMicrowave,
      toggleWeather,
      waterPlant,
    ]
  );

  // Unified E-key handler: stands up if seated -> closest valid object OR door
  const triggerProximityInteract = useCallback(() => {
    if (transitioningRef.current) return;
    if (activeSeatRef.current) {
      standUpFromSeat();
      return;
    }
    // Compare distance between nearestDoor and nearestObject so a sofa or desk right in front of Sriya is NEVER hijacked by a nearby doorway!
    if (nearestDoor && nearestObject) {
      const distDoor = Math.min(
        Math.hypot(state.character.x - nearestDoor.x, state.character.y - nearestDoor.y),
        Math.hypot(state.character.x - nearestDoor.spawnX, state.character.y - nearestDoor.spawnY)
      );
      const distObj = Math.hypot(state.character.x - nearestObject.x, state.character.y - nearestObject.y);
      if (distObj <= distDoor) {
        triggerRoomAction(nearestObject.actionId);
        return;
      }
      useDoor(nearestDoor);
      return;
    }
    if (nearestDoor) {
      useDoor(nearestDoor);
      return;
    }
    if (nearestObject) {
      triggerRoomAction(nearestObject.actionId);
      return;
    }
    pushToast('💡', 'Walk closer to a door or furniture item, or click it directly!');
  }, [
    nearestDoor,
    nearestObject,
    useDoor,
    triggerRoomAction,
    pushToast,
  ]);

  const resetApartment = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setSelectedMapRoom(null);
    setWalkTarget(null);
    setState(DEFAULT_APARTMENT_STATE);
    pushToast('🏠', 'Apartment state reset to default');
  }, [pushToast]);

  // Point-and-click walk-to-object + auto-interact upon arrival (immediate if already nearby!)
  const walkToAndInteract = useCallback(
    (
      targetX: number,
      targetY: number,
      actionOrCallback: string | (() => void),
      options?: string | { immediateRadius?: number; label?: string; rippleColor?: string }
    ) => {
      if (transitioningRef.current) return;
      const optObj = typeof options === 'string' ? { label: options } : options;
      const immediateRadius = optObj?.immediateRadius ?? 138;
      const rippleColor = optObj?.rippleColor ?? '#FF85B8';
      spawnClickRipple(targetX, targetY, rippleColor);

      const dist = Math.hypot(state.character.x - targetX, state.character.y - targetY);
      if (dist <= immediateRadius) {
        if (typeof actionOrCallback === 'string') {
          triggerRoomAction(actionOrCallback);
        } else {
          actionOrCallback();
        }
        return;
      }

      if (activeSeatRef.current) {
        standUpFromSeat();
      }
      const room = APARTMENT_ROOMS[state.currentRoom];
      const colliders = getRoomActiveColliders(
        state.currentRoom,
        placedByRoomRef.current[state.currentRoom]
      );
      const path = computeClickWalkPath(
        { x: state.character.x, y: state.character.y },
        { x: targetX, y: targetY },
        room.walkBounds,
        colliders
      );
      if (!path.reachable || path.waypoints.length === 0) {
        pushToast('✨', optObj?.label ? `Cannot reach ${optObj.label} right now` : 'Cannot reach that spot right now');
        return;
      }
      const first = path.waypoints[0];
      setWalkTarget({
        x: first.x,
        y: first.y,
        waypoints: path.waypoints,
        actionToTrigger: typeof actionOrCallback === 'string' ? actionOrCallback : undefined,
        callbackToTrigger: typeof actionOrCallback === 'function' ? actionOrCallback : undefined,
        label: optObj?.label,
      });
    },
    [
      state.currentRoom,
      state.character.x,
      state.character.y,
      spawnClickRipple,
      triggerRoomAction,
      standUpFromSeat,
      pushToast,
    ]
  );

  return (
    <ApartmentContext.Provider
      value={{
        state,
        activePanel,
        setActivePanel,
        tooltip,
        setTooltip,
        toasts,
        pushToast,
        showHotspots,
        setShowHotspots,
        debugCollisions,
        setDebugCollisions,
        isSprinting,
        setIsSprinting,
        isTransitioning,
        transitionDirection,
        doorAnimStates,
        roomBanner,
        walkTarget,
        setWalkTarget,
        clickRipple,
        spawnClickRipple,
        walkToPoint,
        walkToAndInteract,
        stepMovement,
        stopWalking,
        approachAndUseDoor,
        useDoor,
        selectedMapRoom,
        setSelectedMapRoom,
        activeRoute,
        fastTravelToRoom,
        navigateToRoom,
        nearestDoor,
        nearestObject,
        activeSeat,
        sitOnSeat,
        standUpFromSeat,
        triggerProximityInteract,
        triggerRoomAction,
        moveCharacterBy,
        moveCharacterTo,
        setCharacterPose,
        setOutfit,
        setAccessory,
        saveOutfitCombo,
        setTimeOfDay,
        cycleTimeOfDay,
        toggleWeather,
        isMusicPlaying,
        currentTrack,
        volume,
        togglePlayMusic,
        selectTrack,
        changeVolume,
        updateFurniture,
        toggleFurnitureFlag,
        brewCoffee,
        startMicrowave,
        cookRecipe,
        setDiningOptions,
        waterPlant,
        cyclePlantPot,
        addAlarm,
        toggleAlarm,
        deleteAlarm,
        addStudyTask,
        toggleStudyTask,
        deleteStudyTask,
        setStudyNotes,
        completeStudySession,
        recordActivity,
        resetApartment,
        typingPulse,
        activeKeyIndex,
        triggerKeyboardPulse,
      }}
    >
      {children}
    </ApartmentContext.Provider>
  );
};

export function useApartment() {
  const ctx = useContext(ApartmentContext);
  if (!ctx) throw new Error('useApartment must be used within ApartmentProvider');
  return ctx;
}
