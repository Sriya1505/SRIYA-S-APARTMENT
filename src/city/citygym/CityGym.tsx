import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Droplets,
  Pause,
  Play,
  Shirt,
  Square,
  Timer,
  X,
} from 'lucide-react';
import { CharacterAnimationController } from '../../character/CharacterAnimationController';
import { APARTMENT_FOOT_SPEC, resolveCharacterCollision } from '../../character/CharacterCollision';
import {
  NormalizedMoveKey,
  WALK_SPEED_WORLD,
  computeCharacterMovement,
  normalizeMovementKey,
  releaseTrappedFocus,
} from '../../character/CharacterMovement';
import { CharacterSpriteSvg } from '../../character/CharacterSprite';
import { useCharacterState } from '../../character/CharacterStateManager';
import { CharacterAnimState } from '../../character/characterTypes';
import { useApartment } from '../../context/ApartmentContext';
import { useGym } from '../../gym/GymInteractionManager';
import { MobileActionControls } from '../../mobile/MobileActionControls';
import { useMobile } from '../../mobile/MobileContext';
import { VirtualJoystick } from '../../mobile/VirtualJoystick';
import { CharacterFacing } from '../../types/apartment';
import { useWorld } from '../../world/WorldContext';
import { useCity } from '../CityContext';
import { resolveExerciseAnimation } from './ExerciseAnimationController';
import { useFullViewportWidth } from '../useFullViewportWidth';
import { CamelCrewTrainerSystemModal, TrainerHubTab } from './CamelCrewTrainerSystemModal';
import { DynamicExerciseRig } from './DynamicExerciseRig';
import {
  DYNAMIC_EXERCISE_CONFIGS,
  DynamicRigKind,
  EquipmentInteractionManager,
  EquipmentPhysics,
  ExerciseLifecycleState,
  RepCounter,
  parseTargetRepsNumber,
  resolveDynamicRigKind,
} from './ExerciseStateManager';
import {
  CITY_GYM_COLLIDERS,
  CITY_GYM_EQUIPMENT,
  CITY_GYM_WORLD_HEIGHT,
  CITY_GYM_WORLD_WIDTH,
  CITY_GYM_ZONES,
  CityGymEquipmentSpec,
  GymEquipmentItem,
} from './GymEquipment';
import { GymLockerRoom } from './GymLockerRoom';
import {
  GYM_TRAINERS,
  GymMemberAgent,
  GymMemberSprite,
  GymTrainerSpec,
  GymTrainerSprite,
  TrainerDialogueModal,
  createInitialGymMembers,
  stepGymMembers,
} from './GymNPC';
import { HydrationTracker } from './HydrationTracker';
import {
  CityGymPersistedState,
  GymLockerGear,
  WorkoutPlanDefinition,
  addHydrationServing,
  estimateCardioDistanceKm,
  estimateWorkoutCalories,
  getLocalDateKey,
  getTodayHydrationMl,
  loadCityGymState,
  recordCompletedWorkout,
  removeHydrationEntryById,
  removeLastTodayHydrationServing,
  saveCityGymState,
} from './WorkoutController';
import { WorkoutDashboard } from './WorkoutDashboard';

interface CityGymProps {
  onExitToCity: () => void;
}

const GYM_BOUNDS = {
  minX: 54,
  maxX: CITY_GYM_WORLD_WIDTH - 54,
  minY: 500,
  maxY: 846,
};

interface ActiveMachineWorkout {
  machine: CityGymEquipmentSpec;
  exerciseIdx: number;
  rigKind: DynamicRigKind;
  phase: 'ready' | 'active' | 'paused' | 'resting' | 'completed';
  lifecycle: ExerciseLifecycleState;
  elapsedSec: number;
  restLeftSec: number;
  speedKmh: number;
  inclinePct: number;
  resistanceLevel: number;
  weightKg: number;
  targetSets: number;
  targetReps: string;
  targetRepCount: number;
  currentRep: number;
  totalRepsDone: number;
  restDurationSec: number;
  completedSets: number;
  notes: string;
}

export const CityGym: React.FC<CityGymProps> = ({ onExitToCity }) => {
  const { state, activePanel, setActivePanel, pushToast } = useApartment();
  const { appearance } = useCharacterState();
  const { addTodayExercise, saveWorkoutToHistory } = useGym();
  const { unlockAchievement, logWorldActivity } = useWorld();
  const { completeCityQuest } = useCity();
  const { settings: mobileSettings, shouldShowTouchControls, mobileHubOpen } = useMobile();

  // Persistent City Gym State (workouts, PRs, custom plans, hydration, locker gear, machine settings)
  const [gymState, setGymState] = useState<CityGymPersistedState>(() => loadCityGymState());
  useEffect(() => {
    saveCityGymState(gymState);
  }, [gymState]);

  // Modal & UI states
  const [trainerHubTab, setTrainerHubTab] = useState<TrainerHubTab | null>(null);
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [lockerOpen, setLockerOpen] = useState(false);
  const [hydrationOpen, setHydrationOpen] = useState(false);
  const [receptionOpen, setReceptionOpen] = useState(false);
  const [activeTrainer, setActiveTrainer] = useState<GymTrainerSpec | null>(null);
  const [activeWorkout, setActiveWorkout] = useState<ActiveMachineWorkout | null>(null);
  const [transientAnim, setTransientAnim] = useState<CharacterAnimState | null>(null);

  // Player position & movement state (starts right inside the grand entrance!)
  const [pos, setPos] = useState({ x: 240, y: 806 });
  const [facing, setFacing] = useState<CharacterFacing>('back');
  const [isMoving, setIsMoving] = useState(false);
  const [isSprinting, setIsSprinting] = useState(false);
  const [walkTarget, setWalkTarget] = useState<{
    x: number;
    y: number;
    onArriveMachineId?: string;
    onArriveTrainerId?: string;
  } | null>(null);

  // Independent animated gym members
  const [members, setMembers] = useState<GymMemberAgent[]>(() => createInitialGymMembers());
  const [envAnimTick, setEnvAnimTick] = useState(0);

  const heldKeysRef = useRef<Set<NormalizedMoveKey>>(new Set());
  const touchDirRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const touchRunRef = useRef(false);
  const posRef = useRef(pos);
  const walkTargetRef = useRef(walkTarget);
  const activeWorkoutRef = useRef(activeWorkout);

  const anyModalOpen =
    activePanel !== null ||
    mobileHubOpen ||
    trainerHubTab !== null ||
    dashboardOpen ||
    lockerOpen ||
    hydrationOpen ||
    receptionOpen ||
    activeTrainer !== null;
  const movementLocked = anyModalOpen || activeWorkout !== null;
  const movementLockedRef = useRef(movementLocked);

  posRef.current = pos;
  walkTargetRef.current = walkTarget;
  activeWorkoutRef.current = activeWorkout;
  movementLockedRef.current = movementLocked;

  const animCtrlRef = useRef(new CharacterAnimationController());
  const [animTick, setAnimTick] = useState({ frame: 0, blinking: false });
  const repCounterRef = useRef(new RepCounter(12));
  const equipManagerRef = useRef(new EquipmentInteractionManager());
  const [liveCyclePhase, setLiveCyclePhase] = useState(0);

  // Machine & environmental animation tick
  useEffect(() => {
    const id = window.setInterval(() => setEnvAnimTick((t) => (t + 1) % 12), 200);
    return () => window.clearInterval(id);
  }, []);

  // Clear stuck inputs when movement locks or unlocks
  useEffect(() => {
    heldKeysRef.current.clear();
    touchDirRef.current = { dx: 0, dy: 0 };
    touchRunRef.current = false;
    setIsMoving(false);
    setIsSprinting(false);
    if (movementLocked) {
      setWalkTarget(null);
    } else {
      releaseTrappedFocus();
    }
  }, [movementLocked]);

  // Helper: mount Sriya onto a workout machine and open its live control panel
  const mountMachine = useCallback(
    (machine: CityGymEquipmentSpec) => {
      if (machine.kind === 'locker') {
        setLockerOpen(true);
        return;
      }
      if (machine.kind === 'water') {
        setHydrationOpen(true);
        return;
      }
      if (machine.kind === 'reception') {
        setReceptionOpen(true);
        return;
      }

      const firstEx = machine.exerciseOptions[0];
      if (!firstEx) return;
      const saved = gymState.machineSettings[machine.id];
      const rigKind = resolveDynamicRigKind(machine.id, firstEx.name);
      const rigCfg = DYNAMIC_EXERCISE_CONFIGS[rigKind];
      const targetRepNum = parseTargetRepsNumber(saved?.targetReps ?? firstEx.defaultReps, rigCfg.defaultReps);

      equipManagerRef.current.tryOccupy(machine.id, 'sriya');
      repCounterRef.current.resetForNewSet(targetRepNum);
      setLiveCyclePhase(0);

      // Move Sriya cleanly onto the machine workout position
      setPos({ x: machine.mountPos.x, y: machine.mountPos.y });
      setFacing(machine.mountPos.facing);
      setWalkTarget(null);
      setIsMoving(false);

      setActiveWorkout({
        machine,
        exerciseIdx: 0,
        rigKind,
        phase: 'ready',
        lifecycle: 'preparing',
        elapsedSec: 0,
        restLeftSec: 0,
        speedKmh: saved?.speedKmh ?? firstEx.defaultSpeedKmh ?? (machine.id === 'treadmill' ? 4.5 : 6),
        inclinePct: saved?.inclinePct ?? firstEx.defaultInclinePct ?? 2,
        resistanceLevel: saved?.resistanceLevel ?? firstEx.defaultResistance ?? 5,
        weightKg: saved?.weightKg ?? firstEx.defaultWeightKg ?? rigCfg.defaultWeightKg,
        targetSets: saved?.targetSets ?? (machine.mode === 'cardio' || machine.mode === 'recovery' ? 1 : rigCfg.defaultSets),
        targetReps: saved?.targetReps ?? firstEx.defaultReps,
        targetRepCount: targetRepNum,
        currentRep: 0,
        totalRepsDone: 0,
        restDurationSec: saved?.restSeconds ?? rigCfg.defaultRestSec,
        completedSets: 0,
        notes: '',
      });
    },
    [gymState.machineSettings]
  );

  // Helper: physically walk Sriya to a machine, then mount automatically on arrival!
  const approachAndUseMachine = useCallback(
    (machine: CityGymEquipmentSpec) => {
      if (activeWorkoutRef.current) return;
      const dist = Math.hypot(
        posRef.current.x - machine.standPos.x,
        posRef.current.y - machine.standPos.y
      );
      if (dist <= 42) {
        mountMachine(machine);
        return;
      }
      setWalkTarget({
        x: machine.standPos.x,
        y: machine.standPos.y,
        onArriveMachineId: machine.id,
      });
    },
    [mountMachine]
  );

  const approachAndTalkTrainer = useCallback((trainer: GymTrainerSpec) => {
    if (activeWorkoutRef.current) return;
    const dist = Math.hypot(posRef.current.x - trainer.x, posRef.current.y - (trainer.y + 18));
    if (dist <= 65) {
      setActiveTrainer(trainer);
      return;
    }
    setWalkTarget({
      x: trainer.x,
      y: Math.min(GYM_BOUNDS.maxY, trainer.y + 22),
      onArriveTrainerId: trainer.id,
    });
  }, []);

  const walkToMachineById = useCallback(
    (machineId: string) => {
      const target = CITY_GYM_EQUIPMENT.find((m) => m.id === machineId);
      if (!target) return;
      // If very far away across zones, walk smoothly from nearby edge of that zone
      const curX = posRef.current.x;
      if (Math.abs(curX - target.standPos.x) > 900) {
        const entryX = target.standPos.x + (curX < target.standPos.x ? -220 : 220);
        setPos({ x: Math.max(GYM_BOUNDS.minX, Math.min(GYM_BOUNDS.maxX, entryX)), y: 636 });
      }
      setWalkTarget({
        x: target.standPos.x,
        y: target.standPos.y,
        onArriveMachineId: target.id,
      });
      pushToast('🏃‍♀️', `Walking to ${target.name}...`);
    },
    [pushToast]
  );

  // Active workout stopwatch & rest countdown timer
  useEffect(() => {
    if (!activeWorkout || activeWorkout.phase === 'ready' || activeWorkout.phase === 'paused' || activeWorkout.phase === 'completed') {
      return;
    }
    const id = window.setInterval(() => {
      setActiveWorkout((prev) => {
        if (!prev || prev.phase === 'ready' || prev.phase === 'paused' || prev.phase === 'completed') return prev;
        if (prev.phase === 'resting') {
          if (prev.restLeftSec <= 1) {
            repCounterRef.current.resetForNewSet(prev.targetRepCount);
            return {
              ...prev,
              phase: 'active',
              lifecycle: 'active',
              currentRep: 0,
              restLeftSec: 0,
              elapsedSec: prev.elapsedSec + 1,
            };
          }
          return { ...prev, restLeftSec: prev.restLeftSec - 1, elapsedSec: prev.elapsedSec + 1 };
        }
        return { ...prev, elapsedSec: prev.elapsedSec + 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeWorkout?.phase]);

  // Save current machine settings & dismount Sriya cleanly back to standPos
  const finishOrStopWorkout = useCallback(
    (saveSession: boolean) => {
      const aw = activeWorkoutRef.current;
      if (!aw) return;

      const selectedEx = aw.machine.exerciseOptions[aw.exerciseIdx] ?? aw.machine.exerciseOptions[0];
      const setsToLog =
        aw.machine.mode === 'cardio' || aw.machine.mode === 'recovery'
          ? Math.max(1, aw.completedSets)
          : aw.completedSets > 0
          ? aw.completedSets
          : aw.elapsedSec >= 5
          ? 1
          : 0;

      // Persist machine settings regardless of whether session was saved
      setGymState((prev) => {
        const withSettings: CityGymPersistedState = {
          ...prev,
          machineSettings: {
            ...prev.machineSettings,
            [aw.machine.id]: {
              speedKmh: aw.speedKmh,
              inclinePct: aw.inclinePct,
              resistanceLevel: aw.resistanceLevel,
              weightKg: aw.weightKg,
              targetSets: aw.targetSets,
              targetReps: aw.targetReps,
              restSeconds: aw.restDurationSec,
            },
          },
        };

        if (!saveSession || (setsToLog === 0 && aw.elapsedSec < 3)) {
          return withSettings;
        }

        const estKcal = estimateWorkoutCalories({
          animKey: selectedEx.animKey,
          durationSeconds: Math.max(15, aw.elapsedSec),
          speedKmh: aw.machine.hasSpeed ? aw.speedKmh : 0,
          inclinePct: aw.machine.hasIncline ? aw.inclinePct : 0,
          resistanceLevel: aw.machine.hasResistance ? aw.resistanceLevel : 0,
          weightKg: aw.machine.hasWeight ? aw.weightKg : 0,
        });
        const distKm =
          aw.machine.mode === 'cardio' && aw.machine.hasSpeed
            ? estimateCardioDistanceKm(aw.speedKmh, Math.max(15, aw.elapsedSec))
            : 0;

        const { nextState, isNewPR } = recordCompletedWorkout(withSettings, {
          machineId: aw.machine.id,
          machineName: aw.machine.name,
          zone: aw.machine.zone,
          exerciseName: selectedEx.name,
          muscleGroup: selectedEx.muscleGroup,
          mode: aw.machine.mode,
          durationSeconds: Math.max(1, aw.elapsedSec),
          setsCompleted: Math.max(1, setsToLog),
          reps: aw.targetReps,
          weightKg: aw.machine.hasWeight ? aw.weightKg : 0,
          speedKmh: aw.machine.hasSpeed ? aw.speedKmh : undefined,
          inclinePct: aw.machine.hasIncline ? aw.inclinePct : undefined,
          resistanceLevel: aw.machine.hasResistance ? aw.resistanceLevel : undefined,
          distanceKm: distKm > 0 ? distKm : undefined,
          estimatedCalories: estKcal,
          notes: aw.notes.trim(),
        });

        if (isNewPR) {
          window.setTimeout(() => pushToast('🏆', `New Personal Record on ${selectedEx.name}!`), 350);
        }
        return nextState;
      });

      if (saveSession && (setsToLog > 0 || aw.elapsedSec >= 3)) {
        addTodayExercise({
          name: selectedEx.name,
          muscleGroup: selectedEx.muscleGroup,
          equipment: aw.machine.name,
          sets: Math.max(1, setsToLog),
          reps: aw.targetReps,
          restSeconds: aw.restDurationSec,
          notes: aw.notes.trim() || `${aw.machine.name}${aw.weightKg > 0 ? ` · ${aw.weightKg}kg` : ''}`,
        });
        saveWorkoutToHistory();
        unlockAchievement('fitness-girl');
        completeCityQuest('q-gym');
        logWorldActivity(`Completed ${selectedEx.name} on ${aw.machine.name} at CAMEL CREW GYM`);
        pushToast('🏋️‍♀️', `Saved ${selectedEx.name} (${Math.max(1, setsToLog)} set) to Workout History! 💪`);
      }

      // Release machine occupancy & return Sriya smoothly to standing position
      equipManagerRef.current.release(aw.machine.id, 'sriya');
      setPos({ x: aw.machine.standPos.x, y: aw.machine.standPos.y });
      setFacing('front');
      setActiveWorkout(null);
    },
    [
      addTodayExercise,
      completeCityQuest,
      logWorldActivity,
      pushToast,
      saveWorkoutToHistory,
      unlockAchievement,
    ]
  );

  // Manual Hydration Logging (strictly user-initiated, triggers real HYDRATING animation!)
  const handleLogHydration = useCallback(
    (amountMl: number, label: string) => {
      setGymState((prev) => addHydrationServing(prev, amountMl, label));
      setTransientAnim('HYDRATING');
      pushToast('💧', `Logged +${amountMl} ml (${label})! Stay hydrated ♡`);
      window.setTimeout(() => setTransientAnim(null), 1700);
    },
    [pushToast]
  );

  const handleRemoveLastHydration = useCallback(() => {
    setGymState((prev) => removeLastTodayHydrationServing(prev));
    pushToast('💧', 'Removed last hydration serving from today’s log.');
  }, [pushToast]);

  // Nearest machine & trainer calculation
  const nearestMachine = useMemo(() => {
    if (activeWorkout) return null;
    let best: { item: CityGymEquipmentSpec; dist: number } | null = null;
    for (const item of CITY_GYM_EQUIPMENT) {
      const dist = Math.hypot(pos.x - item.standPos.x, pos.y - item.standPos.y);
      if (dist <= 112 && (!best || dist < best.dist)) {
        best = { item, dist };
      }
    }
    return best?.item ?? null;
  }, [pos.x, pos.y, activeWorkout]);

  const nearestTrainer = useMemo(() => {
    if (activeWorkout) return null;
    let best: { trainer: GymTrainerSpec; dist: number } | null = null;
    for (const t of GYM_TRAINERS) {
      const dist = Math.hypot(pos.x - t.x, pos.y - t.y);
      if (dist <= 95 && (!best || dist < best.dist)) {
        best = { trainer: t, dist };
      }
    }
    return best?.trainer ?? null;
  }, [pos.x, pos.y, activeWorkout]);

  const nearExitDoor = pos.x >= 110 && pos.x <= 275 && pos.y >= 826;

  const currentZone = useMemo(() => {
    return (
      CITY_GYM_ZONES.find((z) => pos.x >= z.startX && pos.x <= z.endX) ?? CITY_GYM_ZONES[0]
    );
  }, [pos.x]);

  // Unified E-key interaction
  const triggerInteract = useCallback(() => {
    if (activeWorkoutRef.current) return;
    if (nearestTrainer && (!nearestMachine || Math.hypot(posRef.current.x - nearestTrainer.x, posRef.current.y - nearestTrainer.y) < Math.hypot(posRef.current.x - nearestMachine.standPos.x, posRef.current.y - nearestMachine.standPos.y))) {
      approachAndTalkTrainer(nearestTrainer);
      return;
    }
    if (nearestMachine) {
      approachAndUseMachine(nearestMachine);
      return;
    }
    if (nearExitDoor) {
      onExitToCity();
      return;
    }
    pushToast('💡', 'Walk close to any gym machine, locker room, water counter, or trainer and click to interact!');
  }, [
    nearestTrainer,
    nearestMachine,
    nearExitDoor,
    approachAndTalkTrainer,
    approachAndUseMachine,
    onExitToCity,
    pushToast,
  ]);

  // Space contextual action
  const triggerSpaceAction = useCallback(() => {
    const aw = activeWorkoutRef.current;
    if (aw) {
      setActiveWorkout((prev) => {
        if (!prev) return null;
        if (prev.phase === 'active') return { ...prev, phase: 'paused' };
        if (prev.phase === 'paused' || prev.phase === 'ready') return { ...prev, phase: 'active' };
        if (prev.phase === 'resting') return { ...prev, phase: 'active', restLeftSec: 0 };
        return prev;
      });
      return;
    }
    setTransientAnim('STRETCHING');
    pushToast('✨', 'Quick warm-up stretch! Ready for the next station ♡');
    window.setTimeout(() => setTransientAnim(null), 1300);
  }, [pushToast]);

  // Keyboard navigation: WASD / Arrows / Shift / E / Space / Escape
  useEffect(() => {
    const isTyping = (el: EventTarget | null) => {
      const n = el as HTMLElement | null;
      return (
        !!n &&
        (n.tagName === 'INPUT' ||
          n.tagName === 'TEXTAREA' ||
          n.tagName === 'SELECT' ||
          n.isContentEditable)
      );
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (trainerHubTab) {
          setTrainerHubTab(null);
          return;
        }
        if (activeTrainer) {
          setActiveTrainer(null);
          return;
        }
        if (dashboardOpen) {
          setDashboardOpen(false);
          return;
        }
        if (lockerOpen) {
          setLockerOpen(false);
          return;
        }
        if (hydrationOpen) {
          setHydrationOpen(false);
          return;
        }
        if (receptionOpen) {
          setReceptionOpen(false);
          return;
        }
        if (activeWorkoutRef.current) {
          finishOrStopWorkout(false);
          return;
        }
        return;
      }

      if (isTyping(e.target)) return;
      if (anyModalOpen) return;

      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        triggerSpaceAction();
        return;
      }

      if (movementLockedRef.current) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const moveKey = normalizeMovementKey(e);
      if (moveKey) {
        e.preventDefault();
        setWalkTarget(null);
        heldKeysRef.current.add(moveKey);
        return;
      }
      if (e.key === 'Shift') {
        setIsSprinting(true);
        return;
      }
      if ((e.key === 'e' || e.key === 'E') && !e.repeat) {
        e.preventDefault();
        triggerInteract();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const moveKey = normalizeMovementKey(e);
      if (moveKey) heldKeysRef.current.delete(moveKey);
      if (e.key === 'Shift') setIsSprinting(false);
    };

    const clearAll = () => {
      heldKeysRef.current.clear();
      touchDirRef.current = { dx: 0, dy: 0 };
      touchRunRef.current = false;
      setIsSprinting(false);
      setIsMoving(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearAll);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearAll);
    };
  }, [
    activeTrainer,
    dashboardOpen,
    lockerOpen,
    hydrationOpen,
    receptionOpen,
    anyModalOpen,
    finishOrStopWorkout,
    triggerInteract,
    triggerSpaceAction,
  ]);

  // Resolve current live character animation
  const currentWorkoutResolution = useMemo(() => {
    if (!activeWorkout) return null;
    const ex = activeWorkout.machine.exerciseOptions[activeWorkout.exerciseIdx] ?? activeWorkout.machine.exerciseOptions[0];
    const mappedStatus: 'ready' | 'active' | 'paused' | 'resting' =
      activeWorkout.phase === 'completed' ? 'ready' : activeWorkout.phase;
    return resolveExerciseAnimation(ex.animKey, {
      speedKmh: activeWorkout.speedKmh,
      status: mappedStatus,
    });
  }, [activeWorkout]);

  const currentAnimState: CharacterAnimState = currentWorkoutResolution
    ? currentWorkoutResolution.animState
    : transientAnim
    ? transientAnim
    : isMoving
    ? isSprinting
      ? 'RUNNING'
      : 'WALKING'
    : 'IDLE';

  const currentAnimRef = useRef(currentAnimState);
  currentAnimRef.current = currentAnimState;

  // Main 60fps Movement, Collision & NPC Loop
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dtMs = Math.min(48, Math.max(8, now - last));
      const dtSec = dtMs / 1000;
      last = now;

      // Update NPC gym members independently (preventing double occupancy of Sriya's active station!)
      const activeMachineId = activeWorkoutRef.current?.machine.id ?? null;
      setMembers((prev) => stepGymMembers(prev, dtSec, activeMachineId));

      // Drive 60fps synchronized Exercise Animation Cycle + RepCounter + Set Progression!
      const aw = activeWorkoutRef.current;
      if (aw && aw.phase === 'active') {
        const cfg = DYNAMIC_EXERCISE_CONFIGS[aw.rigKind];
        const speedMult =
          aw.rigKind === 'treadmill'
            ? EquipmentPhysics.getTreadmillCadenceMultiplier(aw.speedKmh)
            : aw.rigKind === 'bike' || aw.rigKind === 'elliptical'
            ? Math.max(0.65, Math.min(1.8, (14 - aw.resistanceLevel) * 0.14))
            : 1;
        const { repCompleted, setReachedTarget } = repCounterRef.current.advance(
          dtSec,
          cfg.repDurationSec,
          speedMult
        );
        setLiveCyclePhase(repCounterRef.current.cyclePhase);

        if (repCompleted) {
          const nextRep = repCounterRef.current.currentRep;
          const nextTotalReps = repCounterRef.current.totalReps;
          if (!cfg.isCardio && setReachedTarget) {
            const nextSetsDone = aw.completedSets + 1;
            if (nextSetsDone >= aw.targetSets) {
              setActiveWorkout((prev) =>
                prev
                  ? {
                      ...prev,
                      currentRep: prev.targetRepCount,
                      totalRepsDone: nextTotalReps,
                      completedSets: nextSetsDone,
                      phase: 'completed',
                      lifecycle: 'completed',
                    }
                  : null
              );
            } else {
              setActiveWorkout((prev) =>
                prev
                  ? {
                      ...prev,
                      currentRep: prev.targetRepCount,
                      totalRepsDone: nextTotalReps,
                      completedSets: nextSetsDone,
                      phase: 'resting',
                      lifecycle: 'resting',
                      restLeftSec: prev.restDurationSec,
                    }
                  : null
              );
            }
          } else {
            setActiveWorkout((prev) =>
              prev ? { ...prev, currentRep: nextRep, totalRepsDone: nextTotalReps } : null
            );
          }
        }
      }

      // Step Sriya's sprite animation frames
      const nextFrame = animCtrlRef.current.update(dtMs, currentAnimRef.current);
      setAnimTick((prev) =>
        prev.frame === nextFrame.frame && prev.blinking === nextFrame.blinking ? prev : nextFrame
      );

      if (!movementLockedRef.current) {
        const held = heldKeysRef.current;
        const kbX = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
        const kbY = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0);
        const vx = kbX !== 0 ? kbX : touchDirRef.current.dx;
        const vy = kbY !== 0 ? kbY : touchDirRef.current.dy;
        const running = touchRunRef.current || held.has('shift') || isSprinting;

        const move = computeCharacterMovement(
          {
            vx,
            vy,
            running,
            customSpeed: running ? WALK_SPEED_WORLD * 1.7 : WALK_SPEED_WORLD * 1.15,
          },
          dtSec
        );

        if (move.moving) {
          const resolved = resolveCharacterCollision(
            posRef.current.x,
            posRef.current.y,
            move.dx,
            move.dy,
            GYM_BOUNDS,
            CITY_GYM_COLLIDERS,
            APARTMENT_FOOT_SPEC
          );
          setPos({ x: resolved.x, y: resolved.y });
          if (move.direction) setFacing(move.direction);
          setIsMoving(true);
        } else if (walkTargetRef.current) {
          const wt = walkTargetRef.current;
          const dx = wt.x - posRef.current.x;
          const dy = wt.y - posRef.current.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 14) {
            setWalkTarget(null);
            setIsMoving(false);
            if (wt.onArriveMachineId) {
              const targetM = CITY_GYM_EQUIPMENT.find((m) => m.id === wt.onArriveMachineId);
              if (targetM) mountMachine(targetM);
            } else if (wt.onArriveTrainerId) {
              const targetT = GYM_TRAINERS.find((t) => t.id === wt.onArriveTrainerId);
              if (targetT) setActiveTrainer(targetT);
            }
          } else {
            const step = Math.min(dist, WALK_SPEED_WORLD * 1.35 * dtSec);
            const sx = (dx / dist) * step;
            const sy = (dy / dist) * step;
            const resolved = resolveCharacterCollision(
              posRef.current.x,
              posRef.current.y,
              sx,
              sy,
              GYM_BOUNDS,
              CITY_GYM_COLLIDERS,
              APARTMENT_FOOT_SPEC
            );
            // If blocked while auto-walking around a row, nudge smoothly into central corridor
            const movedDist = Math.hypot(resolved.x - posRef.current.x, resolved.y - posRef.current.y);
            if (movedDist < 0.35 && wt.onArriveMachineId) {
              const nudgedY = posRef.current.y + (posRef.current.y > 635 ? -step : step);
              setPos({ x: resolved.x, y: Math.max(GYM_BOUNDS.minY, Math.min(GYM_BOUNDS.maxY, nudgedY)) });
            } else {
              setPos({ x: resolved.x, y: resolved.y });
            }
            if (Math.abs(dx) > Math.abs(dy)) {
              setFacing(dx < 0 ? 'left' : 'right');
            } else {
              setFacing(dy < 0 ? 'back' : 'front');
            }
            setIsMoving(true);
          }
        } else {
          setIsMoving(false);
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isSprinting, mountMachine]);

  // Smooth camera tracking across the 3600px gym
  const viewportW = useFullViewportWidth(CITY_GYM_WORLD_HEIGHT, CITY_GYM_WORLD_WIDTH);
  const camX = Math.max(0, Math.min(CITY_GYM_WORLD_WIDTH - viewportW, pos.x - viewportW / 2));

  // Floor click-to-walk handler
  const handleSvgFloorClick = (e: React.MouseEvent<SVGRectElement>) => {
    if (movementLocked) return;
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const worldPt = pt.matrixTransform(ctm.inverse());
    setWalkTarget({
      x: Math.max(GYM_BOUNDS.minX, Math.min(GYM_BOUNDS.maxX, worldPt.x)),
      y: Math.max(GYM_BOUNDS.minY, Math.min(GYM_BOUNDS.maxY, worldPt.y)),
    });
  };

  const todayHydrationMl = getTodayHydrationMl(gymState.hydrationLogs);
  const todayCheckedIn =
    gymState.checkedInTodayISO !== null &&
    getLocalDateKey(gymState.checkedInTodayISO) === getLocalDateKey(new Date().toISOString());

  const isNight = state.timeOfDay === 'night';
  const isEvening = state.timeOfDay === 'evening';
  const skyColor = isNight ? '#1D254B' : isEvening ? '#FFB7CE' : '#CBE8FF';

  const fmtTime = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

  // Active workout derived metrics
  const activeExerciseOpt = activeWorkout
    ? activeWorkout.machine.exerciseOptions[activeWorkout.exerciseIdx] ??
      activeWorkout.machine.exerciseOptions[0]
    : null;
  const liveDistanceKm =
    activeWorkout && activeWorkout.machine.mode === 'cardio' && activeWorkout.machine.hasSpeed
      ? estimateCardioDistanceKm(activeWorkout.speedKmh, activeWorkout.elapsedSec)
      : 0;
  const liveEstKcal =
    activeWorkout && activeExerciseOpt
      ? estimateWorkoutCalories({
          animKey: activeExerciseOpt.animKey,
          durationSeconds: activeWorkout.elapsedSec,
          speedKmh: activeWorkout.machine.hasSpeed ? activeWorkout.speedKmh : 0,
          inclinePct: activeWorkout.machine.hasIncline ? activeWorkout.inclinePct : 0,
          resistanceLevel: activeWorkout.machine.hasResistance ? activeWorkout.resistanceLevel : 0,
          weightKg: activeWorkout.machine.hasWeight ? activeWorkout.weightKg : 0,
        })
      : 0;

  return (
    <div className="fixed inset-0 z-40 bg-[#161A22] flex flex-col select-none overflow-hidden">
      {/* ==================== TOP LUXURY CAMEL CREW GYM HUD BAR ==================== */}
      <div className="relative z-30 px-3 py-2 bg-[#1D222B]/96 backdrop-blur-md border-b border-[#C9A66B]/45 shadow-md flex flex-wrap items-center justify-between gap-2 text-[#FAF6EE]">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (activeWorkout) finishOrStopWorkout(false);
              onExitToCity();
            }}
            className="px-2.5 py-1.5 rounded-xl bg-[#2A313E] hover:bg-[#363F50] border border-[#C9A66B]/50 text-[#FAF6EE] font-pixel text-[8.5px] flex items-center gap-1 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#DFC088]" /> Blossom City
          </button>

          <div className="hidden md:block">
            <p className="font-pixel text-[10.5px] text-[#F3DFB8] tracking-wider leading-tight">
              🏋️‍♀️ CAMEL CREW GYM
            </p>
            <p className="text-[10px] font-medium text-[#D2C9B8]">
              Owner &amp; Head Trainer: <strong className="text-[#DFC088]">KHALID</strong> · {currentZone.label}
            </p>
          </div>
        </div>

        {/* Zone Quick-Nav Pills */}
        <div className="flex items-center gap-1 overflow-x-auto max-w-full">
          {CITY_GYM_ZONES.map((z) => (
            <button
              key={z.id}
              type="button"
              onClick={() => {
                if (activeWorkout) finishOrStopWorkout(false);
                setPos({ x: z.jumpX, y: 642 });
                setWalkTarget(null);
                setFacing('back');
              }}
              className={`px-2.5 py-1 rounded-xl font-pixel text-[8px] whitespace-nowrap transition ${
                currentZone.id === z.id
                  ? 'bg-[#C9A66B] text-[#1D222B] shadow-sm'
                  : 'bg-[#2A313E] text-[#E6DFD2] border border-white/10 hover:border-[#C9A66B]/60'
              }`}
            >
              {z.shortLabel}
            </button>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTrainerHubTab('khalid')}
            className="px-2.5 py-1.5 rounded-xl bg-[#C9A66B] hover:bg-[#b8955a] text-[#1D222B] font-pixel text-[8px] flex items-center gap-1 shadow-sm transition"
          >
            ★ Trainer Khalid
          </button>
          <button
            type="button"
            onClick={() => setTrainerHubTab('library')}
            className="px-2.5 py-1.5 rounded-xl bg-[#2A313E] hover:bg-[#363F50] border border-[#C9A66B]/60 text-[#F3DFB8] font-pixel text-[8px] flex items-center gap-1 shadow-sm transition"
          >
            🏋️‍♀️ Workouts (115)
          </button>
          <button
            type="button"
            onClick={() => setTrainerHubTab('tracker')}
            className="px-2.5 py-1.5 rounded-xl bg-[#2A313E] hover:bg-[#363F50] border border-[#C9A66B]/45 text-[#FAF6EE] font-pixel text-[8px] flex items-center gap-1 shadow-sm transition"
          >
            <ClipboardList className="w-3.5 h-3.5 text-[#DFC088]" /> Tracker
          </button>
          <button
            type="button"
            onClick={() => setLockerOpen(true)}
            className="px-2.5 py-1.5 rounded-xl bg-[#2A313E] hover:bg-[#363F50] border border-white/15 text-[#FAF6EE] font-pixel text-[8px] flex items-center gap-1 shadow-sm transition"
          >
            <Shirt className="w-3.5 h-3.5 text-[#A8D8FF]" /> Lockers
          </button>
          <button
            type="button"
            onClick={() => setHydrationOpen(true)}
            className="px-2.5 py-1.5 rounded-xl bg-[#2A313E] hover:bg-[#363F50] border border-white/15 text-[#FAF6EE] font-pixel text-[8px] flex items-center gap-1 transition"
          >
            <Droplets className="w-3.5 h-3.5 text-[#75BDF5]" /> {todayHydrationMl}ml
          </button>
        </div>
      </div>

      {/* ==================== MAIN PANORAMIC 2D CAMEL CREW GYM FLOOR ==================== */}
      <div className="relative flex-1 w-full h-full overflow-hidden">
        <svg
          viewBox={`${camX} 0 ${viewportW} ${CITY_GYM_WORLD_HEIGHT}`}
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full pixel-crisp"
        >
          <defs>
            {/* Sleek Charcoal Rubber Flooring for Cardio & Strength Zones */}
            <pattern id="cityGymRubberPattern" width="48" height="48" patternUnits="userSpaceOnUse">
              <rect width="48" height="48" fill="#2A303C" />
              <circle cx="10" cy="14" r="1.2" fill="#C9A66B" opacity="0.28" />
              <circle cx="32" cy="24" r="1.2" fill="#E8DFCE" opacity="0.22" />
              <circle cx="20" cy="38" r="1.1" fill="#8EA8C8" opacity="0.24" />
            </pattern>
            {/* Warm Oak Studio Wood for Functional & Recovery Zone */}
            <pattern id="luxuryStudioWoodPattern" width="76" height="28" patternUnits="userSpaceOnUse">
              <rect width="76" height="28" fill="#EFE5D5" />
              <line x1="0" y1="14" x2="76" y2="14" stroke="#DDD0BC" strokeWidth="1.2" />
              <line x1="38" y1="0" x2="38" y2="14" stroke="#DDD0BC" strokeWidth="1" />
              <line x1="14" y1="14" x2="14" y2="28" stroke="#DDD0BC" strokeWidth="1" />
            </pattern>
            {/* Warm Cream Architectural Wall */}
            <linearGradient id="gymWallGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F5EFE4" />
              <stop offset="68%" stopColor="#FAF6EE" />
              <stop offset="100%" stopColor="#EAE1D2" />
            </linearGradient>
          </defs>

          {/* Back Luxury Architectural Cream & Charcoal Wall Panels */}
          <rect x="0" y="0" width={CITY_GYM_WORLD_WIDTH} height="474" fill="url(#gymWallGrad)" />
          {/* Subtle Architectural Wainscoting & Gold Dado Rail */}
          <rect x="0" y="396" width={CITY_GYM_WORLD_WIDTH} height="78" fill="#252B36" />
          <rect x="0" y="394" width={CITY_GYM_WORLD_WIDTH} height="4" fill="#C9A66B" />

          {/* Modern Charcoal Ceiling Cove & Warm Recessed Architectural LED Lighting */}
          <rect x="0" y="0" width={CITY_GYM_WORLD_WIDTH} height="46" fill="#1D222B" />
          <rect x="0" y="44" width={CITY_GYM_WORLD_WIDTH} height="3" fill="#C9A66B" opacity="0.7" />
          {[220, 620, 1020, 1420, 1820, 2220, 2620, 3020, 3400].map((lx) => (
            <g key={lx}>
              <rect x={lx - 110} y="24" width="220" height="8" rx="4" fill="#DFC088" opacity="0.88" />
              <rect x={lx - 92} y="26" width="184" height="4" rx="2" fill="#FFFDF7" />
            </g>
          ))}

          {/* Stylish Warm Pendant Lights over Reception & Consultation Area */}
          {[180, 340, 470].map((px) => (
            <g key={px} pointerEvents="none">
              <line x1={px} y1="46" x2={px} y2="112" stroke="#C9A66B" strokeWidth="2.5" />
              <path d={`M ${px - 18} 126 Q ${px} 102 ${px + 18} 126 Z`} fill="#1D222B" stroke="#C9A66B" strokeWidth="2" />
              <ellipse cx={px} cy="128" rx="12" ry="4" fill="#FFF2CC" />
              <polygon points={`${px - 12},130 ${px + 12},130 ${px + 48},245 ${px - 48},245`} fill="#FFF4D1" opacity="0.1" />
            </g>
          ))}

          {/* Premium Entrance Marquee Sign: CAMEL CREW GYM & Reception Welcome Plaque */}
          <g onClick={() => setReceptionOpen(true)} style={{ cursor: 'pointer' }}>
            <rect x="52" y="138" width="286" height="94" rx="14" fill="#1D222B" stroke="#C9A66B" strokeWidth="3.2" />
            <text x="195" y="172" textAnchor="middle" fill="#F3DFB8" fontFamily="'Silkscreen', monospace" fontSize="13.5">
              CAMEL CREW GYM
            </text>
            <line x1="88" y1="184" x2="302" y2="184" stroke="#C9A66B" strokeWidth="1.5" opacity="0.7" />
            <text x="195" y="203" textAnchor="middle" fill="#FAF6EE" fontFamily="'Silkscreen', monospace" fontSize="7.4">
              WELCOME TO CAMEL CREW GYM
            </text>
            <text x="195" y="220" textAnchor="middle" fill="#C9A66B" fontFamily="sans-serif" fontSize="9" fontWeight="bold">
              Luxury Fitness &amp; Performance Club
            </text>
          </g>

          {/* KHALID — OWNER & HEAD TRAINER Profile Board (Clickable -> Complete Trainer Hub) */}
          <g onClick={() => setTrainerHubTab('khalid')} style={{ cursor: 'pointer' }}>
            <rect x="358" y="138" width="184" height="170" rx="14" fill="#FAF6EE" stroke="#C9A66B" strokeWidth="3" />
            <rect x="366" y="146" width="168" height="28" rx="8" fill="#1D222B" />
            <text x="450" y="164" textAnchor="middle" fill="#F3DFB8" fontFamily="'Silkscreen', monospace" fontSize="7.6">
              ★ TRAINER PROFILE
            </text>
            {/* Portrait Emblem */}
            <circle cx="450" cy="206" r="22" fill="#1D222B" stroke="#C9A66B" strokeWidth="2.5" />
            <circle cx="450" cy="201" r="9" fill="#D9A782" />
            <rect x="441" y="190" width="18" height="6" rx="3" fill="#191C24" />
            <path d="M 435 221 Q 450 209 465 221" fill="#C9A66B" />
            <text x="450" y="246" textAnchor="middle" fill="#1D222B" fontFamily="'Silkscreen', monospace" fontSize="10">
              KHALID
            </text>
            <text x="450" y="262" textAnchor="middle" fill="#9A7A42" fontFamily="sans-serif" fontSize="9.5" fontWeight="bold">
              Owner &amp; Head Trainer
            </text>
            <rect x="382" y="274" width="136" height="22" rx="9" fill="#1D222B" />
            <text x="450" y="288" textAnchor="middle" fill="#F3DFB8" fontFamily="'Silkscreen', monospace" fontSize="6.6">
              BOOK COACHING ▶
            </text>
          </g>

          {/* Large Daylight Architectural Windows */}
          {[590, 1340, 2120, 2880].map((wx) => (
            <g key={wx}>
              <rect x={wx} y="92" width="320" height="236" rx="12" fill={skyColor} stroke="#1D222B" strokeWidth="4.5" />
              {/* Distant City Skyline */}
              <rect x={wx + 18} y="218" width="44" height="106" fill={isNight ? '#262E44' : '#B9CBE0'} />
              <rect x={wx + 74} y="188" width="54" height="136" fill={isNight ? '#1E2538' : '#A6BED9'} />
              <rect x={wx + 142} y="202" width="48" height="122" fill={isNight ? '#2F3850' : '#D5C7D8'} />
              <rect x={wx + 204} y="176" width="56" height="148" fill={isNight ? '#222A3E' : '#B2C8E2'} />
              <rect x={wx + 268} y="224" width="36" height="100" fill={isNight ? '#2A334A' : '#DFD4C4'} />
              {/* Dark Charcoal Window Mullions */}
              <line x1={wx + 106} y1="92" x2={wx + 106} y2="328" stroke="#1D222B" strokeWidth="3.5" />
              <line x1={wx + 214} y1="92" x2={wx + 214} y2="328" stroke="#1D222B" strokeWidth="3.5" />
              <line x1={wx} y1="210" x2={wx + 320} y2="210" stroke="#1D222B" strokeWidth="3" />
            </g>
          ))}

          {/* Large Floor-to-Ceiling Champagne-Gold Studio Mirrors */}
          {[950, 1705, 2495, 3245].map((mx) => (
            <g key={mx}>
              <rect
                x={mx}
                y="110"
                width="316"
                height="350"
                rx="10"
                fill="#E8EFF7"
                stroke="#C9A66B"
                strokeWidth="4.5"
                opacity="0.95"
              />
              <polygon points={`${mx + 22},118 ${mx + 74},118 ${mx + 40},452 ${mx + 10},452`} fill="#FFFFFF" opacity="0.42" />
              <polygon points={`${mx + 196},118 ${mx + 224},118 ${mx + 194},452 ${mx + 174},452`} fill="#FFFFFF" opacity="0.24" />
            </g>
          ))}

          {/* Wall-Mounted CAMEL CREW GYM Performance Screens (Clickable -> Workout Dashboard!) */}
          {[1508, 2690].map((sx) => (
            <g
              key={sx}
              onClick={() => setTrainerHubTab('tracker')}
              style={{ cursor: 'pointer' }}
            >
              <rect x={sx} y="138" width="180" height="124" rx="12" fill="#1D222B" stroke="#C9A66B" strokeWidth="3" />
              <text x={sx + 90} y="166" textAnchor="middle" fill="#F3DFB8" fontFamily="'Silkscreen', monospace" fontSize="8">
                CAMEL CREW HUB
              </text>
              <text x={sx + 90} y="192" textAnchor="middle" fill="#A8D8FF" fontFamily="monospace" fontSize="10">
                SESSIONS: {gymState.sessions.length}
              </text>
              <text x={sx + 90} y="210" textAnchor="middle" fill="#7CE0B8" fontFamily="monospace" fontSize="10">
                WATER: {todayHydrationMl} ml
              </text>
              <rect x={sx + 34} y="226" width="112" height="22" rx="9" fill="#C9A66B" />
              <text x={sx + 90} y="240" textAnchor="middle" fill="#1D222B" fontFamily="'Silkscreen', monospace" fontSize="7.2">
                DASHBOARD 📊
              </text>
            </g>
          ))}

          {/* Glass Partitions with Gold Mullions Separating Zones Cleanly */}
          {[552, 1248, 2308].map((gx) => (
            <g key={gx} pointerEvents="none">
              <rect x={gx - 4} y="92" width="8" height="382" fill="#DCE8F4" opacity="0.55" stroke="#C9A66B" strokeWidth="1.8" />
              <rect x={gx - 6} y="468" width="12" height="8" rx="2" fill="#1D222B" />
            </g>
          ))}

          {/* Sophisticated Charcoal & Gold Zone Signage */}
          {CITY_GYM_ZONES.map((z) => (
            <g key={z.id}>
              <rect
                x={(z.startX + z.endX) / 2 - 142}
                y="58"
                width="284"
                height="28"
                rx="10"
                fill="#1D222B"
                stroke="#C9A66B"
                strokeWidth="2"
              />
              <text
                x={(z.startX + z.endX) / 2}
                y="76"
                textAnchor="middle"
                fill="#F3DFB8"
                fontFamily="'Silkscreen', monospace"
                fontSize="8.2"
              >
                {z.label.toUpperCase()}
              </text>
            </g>
          ))}

          {/* Tasteful Decorative Potted Indoor Plants (Perimeter Only, Non-Blocking) */}
          {[548, 1246, 2306, 3106, 3568].map((px) => (
            <g key={px}>
              <ellipse cx={px} cy="466" rx="18" ry="6" fill="#1D222B" opacity="0.2" />
              <rect x={px - 12} y="438" width="24" height="28" rx="5" fill="#F5EFE4" stroke="#C9A66B" strokeWidth="2" />
              <ellipse cx={px - 10} cy="422" rx="11" ry="16" fill="#4E8E72" stroke="#1D222B" strokeWidth="1.3" />
              <ellipse cx={px + 10} cy="420" rx="11" ry="17" fill="#63A889" stroke="#1D222B" strokeWidth="1.3" />
              <ellipse cx={px} cy="410" rx="9" ry="18" fill="#3D755C" stroke="#1D222B" strokeWidth="1.3" />
            </g>
          ))}

          {/* ==================== LUXURY RUBBER, OAK STUDIO & CENTRAL WALKING AISLE ==================== */}
          <rect
            x="0"
            y="474"
            width={CITY_GYM_WORLD_WIDTH}
            height={CITY_GYM_WORLD_HEIGHT - 474}
            fill="url(#cityGymRubberPattern)"
            onClick={handleSvgFloorClick}
            style={{ cursor: 'pointer' }}
          />
          {/* Reception Warm Cream Terrazzo Floor */}
          <rect x="36" y="482" width="514" height="398" rx="14" fill="#F5EFE4" stroke="#C9A66B" strokeWidth="2.5" pointerEvents="none" />
          {/* Back/Center Functional & Recovery Warm Oak Studio Floor */}
          <rect x="1252" y="482" width="1052" height="398" rx="14" fill="url(#luxuryStudioWoodPattern)" stroke="#C9A66B" strokeWidth="2.5" pointerEvents="none" />
          {/* Subtle Gold Perimeter Trim for Left Cardio & Right Strength Rubber Zones */}
          <rect x="556" y="482" width="688" height="398" rx="14" fill="none" stroke="#C9A66B" strokeWidth="2" opacity="0.65" pointerEvents="none" />
          <rect x="2312" y="482" width="1264" height="398" rx="14" fill="none" stroke="#C9A66B" strokeWidth="2" opacity="0.65" pointerEvents="none" />

          {/* CLEAR CENTRAL WALKING AISLE FROM ENTRANCE ALL THE WAY THROUGH EVERY ZONE */}
          <rect x="44" y="614" width={CITY_GYM_WORLD_WIDTH - 88} height="56" rx="16" fill="#FAF6EE" opacity="0.88" stroke="#C9A66B" strokeWidth="2" pointerEvents="none" />
          <line x1="72" y1="642" x2={CITY_GYM_WORLD_WIDTH - 72} y2="642" stroke="#C9A66B" strokeWidth="1.5" strokeDasharray="16 14" opacity="0.5" pointerEvents="none" />

          {/* Entrance / Exit Glass Mat (Left Foreground) */}
          <g
            onClick={() => {
              if (activeWorkout) finishOrStopWorkout(false);
              onExitToCity();
            }}
            style={{ cursor: 'pointer' }}
          >
            <rect x="116" y="828" width="164" height="50" rx="12" fill="#1D222B" stroke="#C9A66B" strokeWidth="2.5" />
            <text x="198" y="857" textAnchor="middle" fill="#F3DFB8" fontFamily="'Silkscreen', monospace" fontSize="8">
              EXIT TO CITY 🚪
            </text>
          </g>

          {/* Click-to-walk target ripple */}
          {walkTarget && (
            <g style={{ pointerEvents: 'none' }}>
              <circle cx={walkTarget.x} cy={walkTarget.y} r="10" fill="#FF6FAD" opacity="0.28" />
              <circle cx={walkTarget.x} cy={walkTarget.y} r="4" fill="#FF6FAD" />
            </g>
          )}

          {/* ==================== BACK ROW EQUIPMENT ==================== */}
          {CITY_GYM_EQUIPMENT.filter((e) => e.y < 620).map((item) => (
            <GymEquipmentItem
              key={item.id}
              item={item}
              isNearest={nearestMachine?.id === item.id}
              isActive={activeWorkout?.machine.id === item.id}
              animTick={envAnimTick}
              onSelect={approachAndUseMachine}
            />
          ))}

          {/* ==================== INDEPENDENT GYM MEMBERS (BACK/MID) ==================== */}
          {members
            .filter((m) => m.y < 680)
            .map((m) => (
              <GymMemberSprite key={m.id} member={m} />
            ))}

          {/* ==================== INTERACTABLE TRAINERS ==================== */}
          {GYM_TRAINERS.map((trainer) => (
            <GymTrainerSprite
              key={trainer.id}
              trainer={trainer}
              isNearest={nearestTrainer?.id === trainer.id}
              animTick={envAnimTick}
              onTalk={approachAndTalkTrainer}
            />
          ))}

          {/* ==================== FRONT ROW EQUIPMENT ==================== */}
          {CITY_GYM_EQUIPMENT.filter((e) => e.y >= 620).map((item) => (
            <GymEquipmentItem
              key={item.id}
              item={item}
              isNearest={nearestMachine?.id === item.id}
              isActive={activeWorkout?.machine.id === item.id}
              animTick={envAnimTick}
              onSelect={approachAndUseMachine}
            />
          ))}

          {/* ==================== INDEPENDENT GYM MEMBERS (FRONT) ==================== */}
          {members
            .filter((m) => m.y >= 680)
            .map((m) => (
              <GymMemberSprite key={m.id} member={m} />
            ))}

          {/* ==================== SRIYA LIVE PLAYABLE CHARACTER OR DYNAMIC EXERCISE RIG ==================== */}
          {activeWorkout ? (
            <DynamicExerciseRig
              rigKind={activeWorkout.rigKind}
              lifecycle={activeWorkout.lifecycle}
              cyclePhase={liveCyclePhase}
              appearance={appearance}
              weightKg={activeWorkout.weightKg}
              speedKmh={activeWorkout.speedKmh}
              inclinePct={activeWorkout.inclinePct}
              showSweat={activeWorkout.elapsedSec >= 8}
              inWorld={{ x: pos.x, y: pos.y + 8, scale: 0.98 }}
            />
          ) : (
            <CharacterSpriteSvg
              appearance={appearance}
              animState={currentAnimState}
              direction={currentWorkoutResolution?.direction ?? facing}
              frame={animTick.frame}
              blinking={animTick.blinking}
              x={pos.x}
              y={pos.y}
              scale={1.82}
            />
          )}
        </svg>

        {/* ==================== COMPACT FLOATING MACHINE WORKOUT CONTROL PANEL ==================== */}
        {activeWorkout && activeExerciseOpt && (
          <div
            role="dialog"
            aria-label={`${activeWorkout.machine.name} workout controls`}
            className="fixed bottom-4 right-4 z-40 w-[356px] max-w-[calc(100vw-2rem)] rounded-3xl bg-gradient-to-br from-[#FFF8F5]/98 via-[#FFF0F7]/98 to-[#EBF6FF]/98 border-2 border-white shadow-2xl overflow-hidden text-[#303B60]"
          >
            {/* Header */}
            <div className="px-4 py-2.5 bg-gradient-to-r from-[#FF9FCB]/85 via-[#CDBBFF]/75 to-[#A8D8FF]/85 border-b border-white flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-pixel text-[8px] text-[#1E254D]/80 uppercase truncate">
                  {activeWorkout.machine.zone} ZONE · {currentWorkoutResolution?.motionLabel}
                </p>
                <h3 className="font-pixel text-[10.5px] text-[#1E254D] truncate">
                  {activeWorkout.machine.icon} {activeWorkout.machine.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => finishOrStopWorkout(false)}
                aria-label="Close equipment panel"
                className="p-1.5 rounded-xl bg-white/90 hover:bg-white shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-3.5 space-y-2.5 max-h-[72vh] overflow-y-auto">
              {/* Live Close-Up Synchronized Articulated Exercise Preview + Equipment Physics */}
              <div className="relative">
                <DynamicExerciseRig
                  rigKind={activeWorkout.rigKind}
                  lifecycle={activeWorkout.lifecycle}
                  cyclePhase={liveCyclePhase}
                  appearance={appearance}
                  weightKg={activeWorkout.weightKg}
                  speedKmh={activeWorkout.speedKmh}
                  inclinePct={activeWorkout.inclinePct}
                  showSweat={activeWorkout.elapsedSec >= 8}
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#1E254D]/85 text-white font-pixel text-[7px] uppercase">
                  {activeWorkout.phase === 'ready'
                    ? 'SETUP · PICK WEIGHT & BEGIN SET'
                    : activeWorkout.phase === 'active'
                    ? activeWorkout.rigKind === 'treadmill'
                      ? `LIVE · ${EquipmentPhysics.getTreadmillGaitLabel(activeWorkout.speedKmh).toUpperCase()}`
                      : `ACTIVE · SET ${activeWorkout.completedSets + 1}/${activeWorkout.targetSets}`
                    : activeWorkout.phase === 'resting'
                    ? `RESTING · ${activeWorkout.restLeftSec}s`
                    : activeWorkout.phase === 'completed'
                    ? 'WORKOUT COMPLETE · WEIGHTS RACKED!'
                    : 'PAUSED'}
                </span>
                <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-white/90 text-[#303B60] text-[9px] font-bold border border-[#FFE0EE]">
                  {DYNAMIC_EXERCISE_CONFIGS[activeWorkout.rigKind].equipMovingLabel}
                </span>
              </div>

              {/* Live Telemetry Strip (Time, Synced Reps/Distance, Sets, Est. Kcal) */}
              <div className="grid grid-cols-4 gap-1 text-center">
                <div className="p-1.5 rounded-xl bg-white border border-[#FFE0EE]">
                  <p className="text-[8px] font-bold text-[#6A739C] flex items-center justify-center gap-0.5">
                    <Timer className="w-2.5 h-2.5" /> TIME
                  </p>
                  <p className="font-pixel text-[10px] text-[#1E254D] mt-0.5">
                    {fmtTime(activeWorkout.elapsedSec)}
                  </p>
                </div>

                <div className="p-1.5 rounded-xl bg-white border border-[#FFCCE2]">
                  <p className="text-[8px] font-bold text-[#6A739C]">
                    {activeWorkout.rigKind === 'rowing'
                      ? 'STROKES'
                      : activeWorkout.rigKind === 'jump-rope'
                      ? 'JUMPS'
                      : activeWorkout.machine.mode === 'cardio'
                      ? 'DIST'
                      : 'REPS'}
                  </p>
                  <p className="font-pixel text-[10px] text-[#FF6FAD] mt-0.5">
                    {activeWorkout.machine.mode === 'cardio' &&
                    activeWorkout.rigKind !== 'rowing' &&
                    activeWorkout.rigKind !== 'jump-rope'
                      ? `${liveDistanceKm.toFixed(2)}`
                      : `${activeWorkout.currentRep}/${activeWorkout.targetRepCount}`}
                  </p>
                </div>

                <div className="p-1.5 rounded-xl bg-white border border-[#D9EEFF]">
                  <p className="text-[8px] font-bold text-[#6A739C]">SETS</p>
                  <p className="font-pixel text-[10px] text-[#8E6DE0] mt-0.5">
                    {activeWorkout.completedSets}/{activeWorkout.targetSets}
                  </p>
                </div>

                <div className="p-1.5 rounded-xl bg-white border border-[#E8E0FF]">
                  <p className="text-[8px] font-bold text-[#6A739C]">KCAL*</p>
                  <p className="font-pixel text-[10px] text-[#5BA4E6] mt-0.5">~{liveEstKcal}</p>
                </div>
              </div>

              {/* Exercise Switcher */}
              {activeWorkout.machine.exerciseOptions.length > 1 && (
                <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto pr-0.5">
                  {activeWorkout.machine.exerciseOptions.map((opt, idx) => (
                    <button
                      key={opt.name}
                      type="button"
                      onClick={() => {
                        const nextRig = resolveDynamicRigKind(activeWorkout.machine.id, opt.name);
                        const cfg = DYNAMIC_EXERCISE_CONFIGS[nextRig];
                        const nextRepTarget = parseTargetRepsNumber(opt.defaultReps, cfg.defaultReps);
                        repCounterRef.current.resetForNewSet(nextRepTarget);
                        setLiveCyclePhase(0);
                        setActiveWorkout((prev) =>
                          prev
                            ? {
                                ...prev,
                                exerciseIdx: idx,
                                rigKind: nextRig,
                                targetReps: opt.defaultReps,
                                targetRepCount: nextRepTarget,
                                currentRep: 0,
                                weightKg: opt.defaultWeightKg ?? cfg.defaultWeightKg ?? prev.weightKg,
                                speedKmh: opt.defaultSpeedKmh ?? prev.speedKmh,
                                inclinePct: opt.defaultInclinePct ?? prev.inclinePct,
                                resistanceLevel: opt.defaultResistance ?? prev.resistanceLevel,
                              }
                            : null
                        );
                      }}
                      className={`px-2 py-1 rounded-xl text-[9.5px] font-bold border transition ${
                        activeWorkout.exerciseIdx === idx
                          ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]'
                          : 'bg-white text-[#303B60] border-[#FFE0EE]'
                      }`}
                    >
                      {opt.name}
                    </button>
                  ))}
                </div>
              )}

              {/* Cardio Controls: Speed, Incline, Resistance */}
              {(activeWorkout.machine.hasSpeed ||
                activeWorkout.machine.hasIncline ||
                activeWorkout.machine.hasResistance) && (
                <div className="space-y-2 p-2.5 rounded-2xl bg-white border border-[#D9EEFF]">
                  {activeWorkout.machine.hasSpeed && (
                    <div>
                      <div className="flex justify-between text-[10px] font-bold">
                        <span>Speed</span>
                        <span className="text-[#5BA4E6]">{activeWorkout.speedKmh.toFixed(1)} km/h</span>
                      </div>
                      <input
                        type="range"
                        min={2}
                        max={activeWorkout.machine.id === 'walking-pad' ? 6 : 28}
                        step={0.5}
                        value={activeWorkout.speedKmh}
                        onChange={(e) =>
                          setActiveWorkout((p) => (p ? { ...p, speedKmh: Number(e.target.value) } : null))
                        }
                        className="w-full accent-[#FF6FAD]"
                      />
                    </div>
                  )}
                  {activeWorkout.machine.hasIncline && (
                    <div>
                      <div className="flex justify-between text-[10px] font-bold">
                        <span>Incline</span>
                        <span className="text-[#8E6DE0]">{activeWorkout.inclinePct}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={15}
                        step={1}
                        value={activeWorkout.inclinePct}
                        onChange={(e) =>
                          setActiveWorkout((p) => (p ? { ...p, inclinePct: Number(e.target.value) } : null))
                        }
                        className="w-full accent-[#8E6DE0]"
                      />
                    </div>
                  )}
                  {activeWorkout.machine.hasResistance && (
                    <div>
                      <div className="flex justify-between text-[10px] font-bold">
                        <span>Resistance</span>
                        <span className="text-[#5BA4E6]">Level {activeWorkout.resistanceLevel}</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={12}
                        step={1}
                        value={activeWorkout.resistanceLevel}
                        onChange={(e) =>
                          setActiveWorkout((p) =>
                            p ? { ...p, resistanceLevel: Number(e.target.value) } : null
                          )
                        }
                        className="w-full accent-[#5BA4E6]"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Strength / Functional Controls: Weight, Sets, Reps, Rest Timer */}
              {activeWorkout.machine.mode !== 'cardio' && (
                <div className="space-y-2 p-2.5 rounded-2xl bg-white border border-[#FFE0EE]">
                  {activeWorkout.machine.hasWeight && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold text-[#6A739C]">Weight</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const step = DYNAMIC_EXERCISE_CONFIGS[activeWorkout.rigKind].weightStepKg || 2.5;
                            setActiveWorkout((p) =>
                              p ? { ...p, weightKg: Math.max(0, Number((p.weightKg - step).toFixed(1))) } : null
                            );
                          }}
                          className="px-2 py-0.5 rounded-lg bg-[#FFF0F7] font-bold text-xs"
                        >
                          -
                        </button>
                        <span className="font-pixel text-[10px] w-14 text-center text-[#1E254D]">
                          {activeWorkout.weightKg} kg
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const step = DYNAMIC_EXERCISE_CONFIGS[activeWorkout.rigKind].weightStepKg || 2.5;
                            setActiveWorkout((p) =>
                              p
                                ? {
                                    ...p,
                                    weightKg: Math.min(
                                      p.machine.maxWeightKg ?? 120,
                                      Number((p.weightKg + step).toFixed(1))
                                    ),
                                  }
                                : null
                            );
                          }}
                          className="px-2 py-0.5 rounded-lg bg-[#EBF6FF] font-bold text-xs"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-1.5">
                    <div>
                      <p className="text-[9px] font-bold text-[#6A739C]">Sets</p>
                      <input
                        type="number"
                        min={1}
                        max={8}
                        value={activeWorkout.targetSets}
                        onChange={(e) =>
                          setActiveWorkout((p) =>
                            p ? { ...p, targetSets: Math.max(1, Number(e.target.value)) } : null
                          )
                        }
                        className="w-full mt-0.5 px-2 py-1 rounded-lg bg-[#FFF8F5] border border-[#FFE0EE] text-xs font-bold"
                      />
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-[#6A739C]">Reps</p>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={activeWorkout.targetRepCount}
                        onChange={(e) => {
                          const n = Math.max(1, Number(e.target.value) || 1);
                          repCounterRef.current.targetReps = n;
                          setActiveWorkout((p) => (p ? { ...p, targetReps: String(n), targetRepCount: n } : null));
                        }}
                        className="w-full mt-0.5 px-2 py-1 rounded-lg bg-[#EBF6FF] border border-[#D9EEFF] text-xs font-bold"
                      />
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-[#6A739C]">Rest (s)</p>
                      <input
                        type="number"
                        min={10}
                        max={180}
                        step={5}
                        value={activeWorkout.restDurationSec}
                        onChange={(e) =>
                          setActiveWorkout((p) =>
                            p ? { ...p, restDurationSec: Math.max(10, Number(e.target.value)) } : null
                          )
                        }
                        className="w-full mt-0.5 px-2 py-1 rounded-lg bg-[#F3EBFF] border border-[#E8E0FF] text-xs font-bold"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Workout Notes */}
              <input
                type="text"
                value={activeWorkout.notes}
                onChange={(e) =>
                  setActiveWorkout((p) => (p ? { ...p, notes: e.target.value } : null))
                }
                placeholder="Optional workout note (e.g. felt strong!)"
                className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#D9EEFF] text-[11px] outline-none"
              />

              {/* Rest Countdown Banner */}
              {activeWorkout.phase === 'resting' && (
                <div className="px-3 py-2 rounded-xl bg-[#8E6DE0] text-white flex items-center justify-between text-[10px] font-pixel">
                  <span>REST TIMER: {activeWorkout.restLeftSec}s</span>
                  <button
                    type="button"
                    onClick={() => {
                      repCounterRef.current.resetForNewSet(activeWorkout.targetRepCount);
                      setActiveWorkout((p) =>
                        p ? { ...p, phase: 'active', lifecycle: 'active', currentRep: 0, restLeftSec: 0 } : null
                      );
                    }}
                    className="px-2 py-0.5 rounded-lg bg-white/20 hover:bg-white/30"
                  >
                    Begin Set {activeWorkout.completedSets + 1} ▶
                  </button>
                </div>
              )}

              {/* Workout Completed Celebration Banner */}
              {activeWorkout.phase === 'completed' && (
                <div className="px-3 py-2.5 rounded-xl bg-[#58C482] text-white text-center space-y-1">
                  <p className="font-pixel text-[9px]">
                    🏆 ALL {activeWorkout.targetSets} SETS COMPLETE ({activeWorkout.totalRepsDone} REPS)!
                  </p>
                  <p className="text-[10px]">
                    Weights returned cleanly to rack. Click Finish &amp; Save to log to Dashboard ♡
                  </p>
                </div>
              )}

              {/* Start Exercise / Begin Set / Pause / Resume / Finish Workout */}
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {activeWorkout.phase === 'active' ? (
                  <>
                    {activeWorkout.machine.mode !== 'cardio' && (
                      <button
                        type="button"
                        onClick={() => {
                          const nextDone = activeWorkout.completedSets + 1;
                          if (nextDone >= activeWorkout.targetSets) {
                            setActiveWorkout((p) =>
                              p ? { ...p, completedSets: nextDone, phase: 'completed', lifecycle: 'completed' } : null
                            );
                          } else {
                            setActiveWorkout((p) =>
                              p
                                ? {
                                    ...p,
                                    completedSets: nextDone,
                                    phase: 'resting',
                                    lifecycle: 'resting',
                                    restLeftSec: p.restDurationSec,
                                  }
                                : null
                            );
                          }
                        }}
                        className="flex-1 py-2 rounded-xl bg-[#58C482] hover:bg-[#49b372] text-white font-pixel text-[8.5px] flex items-center justify-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Finish Set {activeWorkout.completedSets + 1}/
                        {activeWorkout.targetSets}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setActiveWorkout((p) => (p ? { ...p, phase: 'paused', lifecycle: 'preparing' } : null))
                      }
                      className="px-3 py-2 rounded-xl bg-[#FFE082] text-[#1E254D] font-pixel text-[8.5px] flex items-center gap-1"
                    >
                      <Pause className="w-3 h-3" /> Pause
                    </button>
                  </>
                ) : activeWorkout.phase === 'paused' || activeWorkout.phase === 'ready' ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (activeWorkout.phase === 'ready') {
                        repCounterRef.current.resetForNewSet(activeWorkout.targetRepCount);
                      }
                      setActiveWorkout((p) =>
                        p ? { ...p, phase: 'active', lifecycle: 'active' } : null
                      );
                    }}
                    className="flex-1 py-2 rounded-xl bg-[#5BA4E6] text-white font-pixel text-[8.5px] flex items-center justify-center gap-1"
                  >
                    <Play className="w-3.5 h-3.5" />{' '}
                    {activeWorkout.phase === 'ready' ? 'Begin Set / Start' : 'Resume'}
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => finishOrStopWorkout(true)}
                  className="flex-1 py-2 rounded-xl bg-[#1E254D] hover:bg-[#303B60] text-white font-pixel text-[8.5px] flex items-center justify-center gap-1"
                >
                  <Square className="w-3 h-3 text-[#FF9FCB]" /> Finish &amp; Save
                </button>
              </div>

              {/* Owner & Head Trainer KHALID's Live Form Cue */}
              {activeExerciseOpt && (
                <div className="p-2 rounded-xl bg-[#FAF6EE] border border-[#DFC088] flex items-center justify-between gap-2 text-[10px] text-[#1D222B]">
                  <span className="leading-snug">
                    <strong className="text-[#9A7A42]">★ Khalid:</strong> &ldquo;{activeExerciseOpt.cues[0] ?? 'Great work, keep going! Remember to stay hydrated!'}&rdquo;
                  </span>
                  <button
                    type="button"
                    onClick={() => setTrainerHubTab('khalid')}
                    className="px-2 py-1 rounded-lg bg-[#1D222B] text-[#F3DFB8] font-pixel text-[7px] shrink-0"
                  >
                    COACH
                  </button>
                </div>
              )}

              <p className="text-[9.5px] text-[#6A739C] leading-tight">
                *Calorie numbers are rough gameplay estimates, not medical measurements.
              </p>
            </div>
          </div>
        )}

        {/* Mobile Touch Controls */}
        {shouldShowTouchControls && !movementLocked && (
          <div
            style={{
              bottom: 'calc(0.9rem + env(safe-area-inset-bottom, 0px))',
              left: 'calc(0.9rem + env(safe-area-inset-left, 0px))',
              right: 'calc(0.9rem + env(safe-area-inset-right, 0px))',
            }}
            className={`fixed z-30 flex items-end justify-between pointer-events-none ${
              mobileSettings.controlLayout === 'swapped' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            <div className="pointer-events-auto">
              <VirtualJoystick
                onVectorChange={(dx, dy) => {
                  if (dx !== 0 || dy !== 0) setWalkTarget(null);
                  touchDirRef.current = { dx, dy };
                }}
              />
            </div>
            <div className="pointer-events-auto">
              <MobileActionControls
                onInteract={triggerInteract}
                onAction={triggerSpaceAction}
                onRunChange={(running) => {
                  touchRunRef.current = running;
                  setIsSprinting(running);
                }}
                onOpenPhone={() => setActivePanel(activePanel === 'iphone' ? null : 'iphone')}
                onOpenInventory={() => setLockerOpen(true)}
              />
            </div>
          </div>
        )}
      </div>

      {/* ==================== MODALS ==================== */}
      {dashboardOpen && (
        <WorkoutDashboard
          gymState={gymState}
          onCreateCustomPlan={(plan: WorkoutPlanDefinition) =>
            setGymState((prev) => ({ ...prev, customPlans: [plan, ...prev.customPlans] }))
          }
          onDeleteCustomPlan={(planId) =>
            setGymState((prev) => ({
              ...prev,
              customPlans: prev.customPlans.filter((p) => p.id !== planId),
            }))
          }
          onWalkToMachine={walkToMachineById}
          onSavedToast={(msg) => pushToast('📊', msg)}
          onClose={() => setDashboardOpen(false)}
        />
      )}

      {lockerOpen && (
        <GymLockerRoom
          lockerGear={gymState.lockerGear}
          onUpdateGear={(nextGear: GymLockerGear) =>
            setGymState((prev) => ({ ...prev, lockerGear: nextGear }))
          }
          onOpenHydration={() => setHydrationOpen(true)}
          onGrabTowel={(label) => pushToast('🧺', `Grabbed a fresh ${label} gym towel! ♡`)}
          onSaved={(label) => pushToast('👟', `Wearing ${label}! Ready to train ♡`)}
          onClose={() => setLockerOpen(false)}
        />
      )}

      {hydrationOpen && (
        <HydrationTracker
          gymState={gymState}
          onLogServing={handleLogHydration}
          onRemoveLastServing={handleRemoveLastHydration}
          onDeleteEntry={(id) =>
            setGymState((prev) => removeHydrationEntryById(prev, id))
          }
          onChangeGoalMl={(goalMl) =>
            setGymState((prev) => ({ ...prev, hydrationGoalMl: goalMl }))
          }
          onClose={() => setHydrationOpen(false)}
        />
      )}

      {/* Complete CAMEL CREW GYM Workout Library, 19 Programs, Khalid Trainer & Fitness Tracker */}
      {(trainerHubTab !== null || activeTrainer?.isOwner) && (
        <CamelCrewTrainerSystemModal
          initialTab={trainerHubTab ?? 'khalid'}
          onWalkToMachine={(machineId, exerciseName) => {
            setTrainerHubTab(null);
            setActiveTrainer(null);
            walkToMachineById(machineId);
            if (exerciseName) {
              pushToast('🏋️‍♀️', `Walking to equipment for ${exerciseName}...`);
            }
          }}
          onWorkoutLogged={(log) => {
            addTodayExercise({
              name: log.title,
              muscleGroup:
                log.category === 'cardio'
                  ? 'Cardio'
                  : log.category === 'stretching' || log.category === 'yoga'
                    ? 'Stretching'
                    : 'Full body',
              equipment: 'CAMEL CREW GYM',
              sets: log.setsCompleted,
              reps: log.repsSummary,
              restSeconds: 60,
              notes: `Logged with Trainer Khalid (${Math.round(log.durationSec / 60)} min)`,
            });
            completeCityQuest('q-gym');
            unlockAchievement('fitness-girl');
            logWorldActivity(`Completed "${log.title}" at CAMEL CREW GYM with Trainer Khalid 💪`);
            pushToast('🏆', `Saved "${log.title}" to CAMEL CREW GYM Fitness Tracker!`);
          }}
          onClose={() => {
            setTrainerHubTab(null);
            if (activeTrainer?.isOwner) setActiveTrainer(null);
          }}
        />
      )}

      {activeTrainer && !activeTrainer.isOwner && (
        <TrainerDialogueModal
          trainer={activeTrainer}
          onGoToMachine={walkToMachineById}
          onClose={() => setActiveTrainer(null)}
        />
      )}

      {/* Reception & Membership Desk Modal */}
      {receptionOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#141820]/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setReceptionOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-gradient-to-br from-[#FAF6EE] via-[#FFFDF9] to-[#F2EAE0] border-2 border-[#C9A66B] shadow-2xl overflow-hidden text-[#1D222B]"
          >
            <div className="px-5 py-3.5 bg-[#1D222B] text-[#F3DFB8] border-b border-[#C9A66B]/60 flex items-center justify-between">
              <h3 className="font-pixel text-xs">🛎️ WELCOME TO CAMEL CREW GYM</h3>
              <button
                type="button"
                onClick={() => setReceptionOpen(false)}
                className="p-1.5 rounded-xl bg-white/10 text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-white border border-[#E5DAC6] space-y-1">
                <p className="font-bold text-[#1D222B]">Owner &amp; Head Trainer: KHALID</p>
                <p className="text-[11px] text-[#5B6476]">
                  Member: Sriya · Personal Locker #{gymState.lockerGear.lockerNumber} · Sessions Completed:{' '}
                  {gymState.sessions.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setGymState((prev) => ({
                    ...prev,
                    checkedInTodayISO: new Date().toISOString(),
                  }));
                  pushToast('🛎️', "Checked in at CAMEL CREW GYM! Khalid says: Ready for today's workout? 💪");
                  setReceptionOpen(false);
                }}
                className="w-full py-2.5 rounded-2xl bg-[#1D222B] hover:bg-[#2F3747] text-[#F3DFB8] border border-[#C9A66B] font-pixel text-[9px]"
              >
                {todayCheckedIn ? '✓ CHECKED IN TODAY' : 'CHECK IN AT CAMEL CREW GYM'}
              </button>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setReceptionOpen(false);
                    setActiveTrainer(GYM_TRAINERS[0]);
                  }}
                  className="py-2 rounded-xl bg-[#C9A66B] text-[#1D222B] font-pixel text-[7.5px]"
                >
                  ★ Ask Khalid
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReceptionOpen(false);
                    setLockerOpen(true);
                  }}
                  className="py-2 rounded-xl bg-[#EFE8DC] font-pixel text-[7.5px] text-[#1D222B]"
                >
                  Lockers
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReceptionOpen(false);
                    setDashboardOpen(true);
                  }}
                  className="py-2 rounded-xl bg-[#E8EEF6] font-pixel text-[7.5px] text-[#1D222B]"
                >
                  Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
