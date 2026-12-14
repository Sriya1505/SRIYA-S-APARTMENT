import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Compass,
  Gamepad2,
  MessageCircle,
  Music,
  Sparkles,
  Volume2,
  VolumeX,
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
import { CharacterAnimState, CharacterDirection } from '../../character/characterTypes';
import { useApartment } from '../../context/ApartmentContext';
import { useBotanicalGarden } from '../../garden/GardeningInteractionSystem';
import { useGym } from '../../gym/GymInteractionManager';
import { MobileActionControls } from '../../mobile/MobileActionControls';
import { useMobile } from '../../mobile/MobileContext';
import { VirtualJoystick } from '../../mobile/VirtualJoystick';
import { usePersonal } from '../../personal/PersonalContext';
import { useWorld } from '../../world/WorldContext';
import { useCity } from '../CityContext';
import { useFullViewportWidth } from '../useFullViewportWidth';
import { ParkModalKind, SriyaParkAttractionModals } from './SriyaParkAttractionModals';
import { SriyaParkMapModal, SriyaParkMiniGamesModal } from './SriyaParkMiniGamesModal';
import {
  PARK_ATTRACTIONS,
  PARK_COLLIDERS,
  PARK_WALK_BOUNDS,
  PARK_WORLD_H,
  PARK_WORLD_W,
  ParkAttractionAction,
  ParkAttractionSpot,
  ParkVisitorNpc,
  ParkZoneDef,
  SRIYA_PARK_ZONES,
  SriyaParkGameId,
  SriyaParkPersistedState,
  createInitialParkVisitors,
  loadSriyaParkState,
  saveSriyaParkState,
} from './sriyaParkData';

interface SakuraParkEnvironmentProps {
  onExitToCity: () => void;
}

export const SakuraParkEnvironment: React.FC<SakuraParkEnvironmentProps> = ({ onExitToCity }) => {
  const { state: aptState, pushToast } = useApartment();
  const { appearance } = useCharacterState();
  const { completeCityQuest, collectBouquet } = useCity();
  const { createBouquet } = useBotanicalGarden();
  const { addTodayExercise } = useGym();
  const { snapApartmentPhoto } = usePersonal();
  const { logWorldActivity } = useWorld();
  const { shouldShowTouchControls, settings: mobileSettings } = useMobile();

  const [parkState, setParkState] = useState<SriyaParkPersistedState>(() => loadSriyaParkState());
  const [modalKind, setModalKind] = useState<ParkModalKind | null>(null);
  const [gameModal, setGameModal] = useState<{ open: boolean; gameId: SriyaParkGameId | null }>({
    open: false,
    gameId: null,
  });
  const [mapOpen, setMapOpen] = useState(false);
  const [activeNpc, setActiveNpc] = useState<ParkVisitorNpc | null>(null);
  const [guidedZone, setGuidedZone] = useState<ParkZoneDef | null>(null);
  const [activeSpotMode, setActiveSpotMode] = useState<{
    kind: 'bench' | 'pool' | 'playground' | 'fitness';
    label: string;
    x: number;
    y: number;
    anim: CharacterAnimState;
  } | null>(null);

  const [musicOn, setMusicOn] = useState(false);
  const [sfxOn, setSfxOn] = useState(true);
  const [clickRipple, setClickRipple] = useState<{ id: number; x: number; y: number } | null>(null);

  // World position, pet companion position, NPCs & continuous animation clock
  const [playerX, setPlayerX] = useState(280);
  const [playerY, setPlayerY] = useState(665);
  const [facing, setFacing] = useState<CharacterDirection>('front');
  const [anim, setAnim] = useState<CharacterAnimState>('IDLE');
  const [frame, setFrame] = useState(0);
  const [blinking, setBlinking] = useState(false);
  const [transientAnim, setTransientAnim] = useState<CharacterAnimState | null>(null);
  const [petPos, setPetPos] = useState({ x: 222, y: 678 });
  const [visitors, setVisitors] = useState<ParkVisitorNpc[]>(() => createInitialParkVisitors());
  const [envTick, setEnvTick] = useState(0);

  const posRef = useRef({ x: 280, y: 665 });
  const petRef = useRef({ x: 222, y: 678 });
  const targetRef = useRef<{ x: number; y: number } | null>(null);
  const pendingActionRef = useRef<ParkAttractionAction | null>(null);
  const keysRef = useRef<Set<NormalizedMoveKey>>(new Set());
  const shiftRef = useRef(false);
  const joyRef = useRef({ x: 0, y: 0 });
  const animCtrlRef = useRef(new CharacterAnimationController());
  const musicCtxRef = useRef<AudioContext | null>(null);

  const viewportW = useFullViewportWidth(PARK_WORLD_H, PARK_WORLD_W);
  const cameraX = Math.max(0, Math.min(PARK_WORLD_W - viewportW, playerX - viewportW * 0.5));
  const anyModalOpen = modalKind !== null || gameModal.open || mapOpen;

  const playChime = useCallback(
    (freq = 660) => {
      if (!sfxOn) return;
      try {
        const AudioCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtor) return;
        const ctx = new AudioCtor();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.032, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.24);
        window.setTimeout(() => ctx.close().catch(() => {}), 300);
      } catch {
        // ignore audio errors
      }
    },
    [sfxOn]
  );

  // Optional gentle birdsong + pastel carnival music box
  useEffect(() => {
    if (!musicOn) {
      if (musicCtxRef.current) {
        musicCtxRef.current.close().catch(() => {});
        musicCtxRef.current = null;
      }
      return;
    }
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    const ctx = new AudioCtor();
    musicCtxRef.current = ctx;
    const notes = [523.25, 659.25, 783.99, 880, 783.99, 659.25, 587.33, 659.25];
    let step = 0;
    const id = window.setInterval(() => {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = notes[step % notes.length];
      step += 1;
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.018, ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.95);
    }, 950);
    return () => {
      window.clearInterval(id);
      ctx.close().catch(() => {});
      musicCtxRef.current = null;
    };
  }, [musicOn]);

  const commitPark = useCallback(
    (updater: (prev: SriyaParkPersistedState) => SriyaParkPersistedState) => {
      setParkState((prev) => {
        const next = updater(prev);
        saveSriyaParkState(next);
        return next;
      });
    },
    []
  );

  const spawnRipple = (x: number, y: number) => {
    const id = Date.now() + Math.random();
    setClickRipple({ id, x, y });
    window.setTimeout(() => setClickRipple((cur) => (cur?.id === id ? null : cur)), 550);
  };

  const triggerTransient = useCallback((a: CharacterAnimState, ms = 2000) => {
    setTransientAnim(a);
    window.setTimeout(() => setTransientAnim((cur) => (cur === a ? null : cur)), ms);
  }, []);

  const executeAttractionAction = useCallback(
    (action: ParkAttractionAction) => {
      playChime(780);
      completeCityQuest('q-park');
      switch (action.kind) {
        case 'pool':
          setModalKind('pool');
          break;
        case 'flowers':
          setModalKind('flowers');
          break;
        case 'picnic':
          setModalKind('picnic');
          break;
        case 'carnival-treats':
          setModalKind('carnival-treats');
          break;
        case 'pet-area':
          setModalKind('pet-area');
          break;
        case 'fitness':
          setModalKind('fitness');
          break;
        case 'romantic-photo':
          setModalKind('romantic-photo');
          break;
        case 'game':
          setGameModal({ open: true, gameId: action.gameId });
          break;
        case 'bench':
          posRef.current = { x: action.seatX, y: action.seatY };
          setPlayerX(action.seatX);
          setPlayerY(action.seatY);
          setFacing('front');
          setActiveSpotMode({
            kind: 'bench',
            label: action.label,
            x: action.seatX,
            y: action.seatY,
            anim: 'SITTING',
          });
          pushToast('🪑', `Relaxing on ${action.label} in SRIYA PARK ♡`);
          break;
        case 'playground': {
          const toyCoords = {
            swing: { x: 1128, y: 548, label: 'Swinging on the Pastel Swings!', anim: 'SITTING' as CharacterAnimState },
            slide: { x: 1255, y: 562, label: 'Sliding down the Curly Pastel Slide!', anim: 'CELEBRATING' as CharacterAnimState },
            seesaw: { x: 1385, y: 562, label: 'Bouncing on the Pastel Seesaw!', anim: 'SITTING' as CharacterAnimState },
            'merry-go-round': { x: 1185, y: 742, label: 'Spinning on the Merry-Go-Round!', anim: 'CELEBRATING' as CharacterAnimState },
            climbing: { x: 1445, y: 716, label: 'Climbing the Pastel Frame!', anim: 'CLIMBING_STOOL' as CharacterAnimState },
          }[action.toy];
          posRef.current = { x: toyCoords.x, y: toyCoords.y };
          setPlayerX(toyCoords.x);
          setPlayerY(toyCoords.y);
          setActiveSpotMode({
            kind: 'playground',
            label: toyCoords.label,
            x: toyCoords.x,
            y: toyCoords.y,
            anim: toyCoords.anim,
          });
          pushToast('🛝', `${toyCoords.label} Wheee! ♡`);
          logWorldActivity(`Played at SRIYA PARK ♡ Playground (${action.toy})`);
          break;
        }
      }
    },
    [playChime, completeCityQuest, pushToast, logWorldActivity]
  );
  const executeActionRef = useRef(executeAttractionAction);
  executeActionRef.current = executeAttractionAction;

  // Click ANY attraction -> walk Sriya smoothly to it & auto-activate on arrival!
  const approachAttraction = useCallback(
    (spot: ParkAttractionSpot) => {
      setActiveSpotMode(null);
      setActiveNpc(null);
      spawnRipple(spot.walkX, spot.walkY);
      const dist = Math.hypot(posRef.current.x - spot.walkX, posRef.current.y - spot.walkY);
      if (dist <= 135) {
        pendingActionRef.current = null;
        targetRef.current = null;
        executeAttractionAction(spot.action);
      } else {
        pendingActionRef.current = spot.action;
        targetRef.current = { x: spot.walkX, y: spot.walkY };
        pushToast(spot.icon, `Walking to ${spot.label}...`);
      }
    },
    [executeAttractionAction, pushToast]
  );

  const standUpFromSpot = useCallback(() => {
    if (!activeSpotMode) return;
    const exitY = Math.min(PARK_WALK_BOUNDS.maxY, Math.max(625, activeSpotMode.y + 52));
    posRef.current = { x: activeSpotMode.x, y: exitY };
    setPlayerX(activeSpotMode.x);
    setPlayerY(exitY);
    setActiveSpotMode(null);
  }, [activeSpotMode]);

  const currentZone = useMemo(
    () =>
      SRIYA_PARK_ZONES.find((z) => playerX >= z.startX && playerX <= z.endX) ?? SRIYA_PARK_ZONES[0],
    [playerX]
  );

  const nearestAttraction = useMemo(() => {
    let best: ParkAttractionSpot | null = null;
    let bestD = Infinity;
    for (const s of PARK_ATTRACTIONS) {
      const d = Math.hypot(playerX - s.walkX, playerY - s.walkY);
      if (d <= s.radius && d < bestD) {
        best = s;
        bestD = d;
      }
    }
    return best;
  }, [playerX, playerY]);

  // Keyboard support (works seamlessly alongside mouse/touch, zero on-screen keyboard banners)
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.key === 'Escape') {
          setModalKind(null);
          setGameModal({ open: false, gameId: null });
          setMapOpen(false);
          setActiveNpc(null);
        }
        return;
      }
      if (e.key === 'Escape') {
        if (modalKind || gameModal.open || mapOpen || activeNpc) {
          setModalKind(null);
          setGameModal({ open: false, gameId: null });
          setMapOpen(false);
          setActiveNpc(null);
        } else if (activeSpotMode) {
          standUpFromSpot();
        } else {
          onExitToCity();
        }
        return;
      }
      if (anyModalOpen) return;
      if (e.key === 'Shift') shiftRef.current = true;
      const norm = normalizeMovementKey(e);
      if (norm) {
        releaseTrappedFocus();
        if (activeSpotMode) standUpFromSpot();
        keysRef.current.add(norm);
        targetRef.current = null;
        pendingActionRef.current = null;
        e.preventDefault();
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'Shift') shiftRef.current = false;
      const norm = normalizeMovementKey(e);
      if (norm) keysRef.current.delete(norm);
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [anyModalOpen, modalKind, gameModal.open, mapOpen, activeNpc, activeSpotMode, standUpFromSpot, onExitToCity]);

  // Smooth 60fps Park Simulation (Sriya walk, Pet follower, Visitors, Ferris Wheel, Carousel, Train, Butterflies!)
  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setEnvTick((t) => t + dt);

      if (!anyModalOpen) {
        if (activeSpotMode) {
          const out = animCtrlRef.current.update(dt * 1000, activeSpotMode.anim);
          setAnim(activeSpotMode.anim);
          setFrame(out.frame);
          setBlinking(out.blinking);
        } else {
          let vx = joyRef.current.x;
          let vy = joyRef.current.y;
          if (keysRef.current.has('left')) vx -= 1;
          if (keysRef.current.has('right')) vx += 1;
          if (keysRef.current.has('up')) vy -= 1;
          if (keysRef.current.has('down')) vy += 1;

          if (vx === 0 && vy === 0 && targetRef.current) {
            const dx = targetRef.current.x - posRef.current.x;
            const dy = targetRef.current.y - posRef.current.y;
            const d = Math.hypot(dx, dy);
            if (d < 16) {
              targetRef.current = null;
              if (pendingActionRef.current) {
                const act = pendingActionRef.current;
                pendingActionRef.current = null;
                executeActionRef.current(act);
              }
            } else {
              vx = dx / d;
              vy = dy / d;
            }
          }

          const moving = Math.hypot(vx, vy) > 0.05;
          if (moving) {
            const mv = computeCharacterMovement(
              { vx, vy, running: shiftRef.current, customSpeed: shiftRef.current ? 365 : WALK_SPEED_WORLD + 55 },
              dt
            );
            const res = resolveCharacterCollision(
              posRef.current.x,
              posRef.current.y,
              mv.dx,
              mv.dy,
              PARK_WALK_BOUNDS,
              PARK_COLLIDERS,
              APARTMENT_FOOT_SPEC
            );
            posRef.current = { x: res.x, y: res.y };
            setPlayerX(res.x);
            setPlayerY(res.y);
            if (mv.direction) setFacing(mv.direction);
            const desired: CharacterAnimState = shiftRef.current ? 'RUNNING' : 'WALKING';
            const out = animCtrlRef.current.update(dt * 1000, desired);
            setAnim(desired);
            setFrame(out.frame);
            setBlinking(out.blinking);
          } else {
            const desired: CharacterAnimState = transientAnim ?? 'IDLE';
            const out = animCtrlRef.current.update(dt * 1000, desired);
            setAnim(desired);
            setFrame(out.frame);
            setBlinking(out.blinking);
          }
        }

        // Adorable Pet Companion smoothly follows Sriya across SRIYA PARK ♡
        const followTargetX = posRef.current.x - 54;
        const followTargetY = Math.min(PARK_WALK_BOUNDS.maxY - 6, posRef.current.y + 12);
        const pdx = followTargetX - petRef.current.x;
        const pdy = followTargetY - petRef.current.y;
        const pdist = Math.hypot(pdx, pdy);
        if (pdist > 28) {
          const step = Math.min(pdist, 195 * dt);
          petRef.current = {
            x: petRef.current.x + (pdx / pdist) * step,
            y: petRef.current.y + (pdy / pdist) * step,
          };
          setPetPos({ ...petRef.current });
        }

        // Clear guided zone banner when Sriya arrives
        if (guidedZone && Math.hypot(posRef.current.x - guidedZone.guideX, posRef.current.y - guidedZone.guideY) < 120) {
          setGuidedZone(null);
          pushToast(guidedZone.icon, `Arrived at ${guidedZone.name} ♡`);
        }

        // Step friendly walking visitors
        setVisitors((prev) =>
          prev.map((v) => {
            if (v.pauseSec > 0) return { ...v, pauseSec: Math.max(0, v.pauseSec - dt) };
            const wp = v.waypoints[v.wpIdx];
            const dx = wp.x - v.x;
            const dy = wp.y - v.y;
            const d = Math.hypot(dx, dy);
            if (d < 8) {
              return { ...v, wpIdx: (v.wpIdx + 1) % v.waypoints.length, pauseSec: 2.8 };
            }
            const spd = 48 * dt;
            return { ...v, x: v.x + (dx / d) * spd, y: v.y + (dy / d) * spd, stepPhase: v.stepPhase + dt * 5 };
          })
        );
      }

      raf = window.requestAnimationFrame(loop);
    };

    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [anyModalOpen, activeSpotMode, transientAnim, guidedZone, pushToast]);

  // Handlers for all attraction interactions
  const handleRecordGameScore = useCallback(
    (gameId: SriyaParkGameId, score: number, note?: string) => {
      playChime(940);
      commitPark((prev) => {
        const prevBest = prev.bestScores[gameId] ?? 0;
        return {
          ...prev,
          bestScores: { ...prev.bestScores, [gameId]: Math.max(prevBest, score) },
          completedGames: prev.completedGames.includes(gameId) ? prev.completedGames : [...prev.completedGames, gameId],
          ridesTaken: gameId === 'ferris-wheel' || gameId === 'carousel-ride' ? prev.ridesTaken + 1 : prev.ridesTaken,
        };
      });
      completeCityQuest('q-park');
      if (note) {
        logWorldActivity(`SRIYA PARK ♡: ${note}`);
        pushToast('🏆', `${note} ♡`);
      }
    },
    [playChime, commitPark, completeCityQuest, logWorldActivity, pushToast]
  );

  const handlePoolAction = (mode: 'swim' | 'float' | 'dive' | 'lounge') => {
    playChime(820);
    if (mode !== 'lounge' && !parkState.swimwearOn) {
      commitPark((p) => ({ ...p, swimwearOn: true, swimsCompleted: p.swimsCompleted + 1 }));
    } else if (mode !== 'lounge') {
      commitPark((p) => ({ ...p, swimsCompleted: p.swimsCompleted + 1 }));
    }
    const coords = {
      swim: { x: 740, y: 585, label: 'Swimming in Pastel Lagoon Pool 🏊‍♀️', anim: 'ROWING' as CharacterAnimState },
      float: { x: 865, y: 582, label: 'Floating on Giant Pink Flamingo 🦩', anim: 'RECLINING' as CharacterAnimState },
      dive: { x: 645, y: 565, label: 'Splash Dive into SRIYA PARK ♡ Pool! 💦', anim: 'CELEBRATING' as CharacterAnimState },
      lounge: { x: 960, y: 695, label: 'Lounging under Pastel Pool Umbrella ⛱️', anim: 'RESTING' as CharacterAnimState },
    }[mode];
    posRef.current = { x: coords.x, y: coords.y };
    setPlayerX(coords.x);
    setPlayerY(coords.y);
    setActiveSpotMode({ kind: 'pool', label: coords.label, x: coords.x, y: coords.y, anim: coords.anim });
    pushToast('🏊‍♀️', coords.label);
    logWorldActivity(`SRIYA PARK ♡: ${coords.label}`);
  };

  const handleSnapPhoto = (spotName: string, caption: string) => {
    playChime(980);
    snapApartmentPhoto({
      roomName: `SRIYA PARK ♡ · ${spotName}`,
      timeOfDay: aptState.timeOfDay,
      weather: aptState.weather,
      caption,
      accent: '#FF85B8',
    });
    pushToast('📸', `Saved ${spotName} photo to Sriya's Blue iPhone 15 Gallery ♡`);
  };

  const isNight = aptState.timeOfDay === 'night';
  const isEvening = aptState.timeOfDay === 'evening';
  const skyTop = isNight ? '#151B3D' : isEvening ? '#FF9CC2' : '#9FD8FF';
  const skyBot = isNight ? '#2B3568' : isEvening ? '#FFE0B8' : '#EBF7FF';
  const ferrisAngle = (envTick * 24) % 360;
  const trainX = 2470 + ((envTick * 62) % 560);

  // Depth-sort Sriya, Pet Companion & Visitors
  const depthEntities = [
    ...visitors.map((v) => ({
      key: v.id,
      y: v.y,
      render: () => (
        <g
          key={v.id}
          transform={`translate(${Math.round(v.x)}, ${Math.round(v.y)})`}
          className="cursor-pointer interactive-hotspot"
          onClick={() => setActiveNpc(v)}
        >
          <ellipse cx={0} cy={4} rx={18} ry={6} fill="#263052" opacity="0.16" />
          <rect x={-14} y={-46} width={28} height={38} rx={9} fill={v.outfitColor} stroke="#263052" strokeWidth="1.8" />
          <circle cx={0} cy={-62} r={15} fill={v.hairColor} stroke="#263052" strokeWidth="1.8" />
          <rect x={-10} y={-68} width={20} height={19} rx={7} fill={v.skinTone} />
          <circle cx={-4} cy={-59} r={1.8} fill="#263052" />
          <circle cx={4} cy={-59} r={1.8} fill="#263052" />
          <rect x={-32} y={-94} width={64} height={15} rx={6} fill="#FFFDF9" stroke="#DFC088" strokeWidth="1.2" />
          <text x={0} y={-84} textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="6.4">
            {v.name.toUpperCase()}
          </text>
        </g>
      ),
    })),
    {
      key: 'sriya-pet-companion',
      y: petPos.y,
      render: () => (
        <g
          key="sriya-pet-companion"
          transform={`translate(${Math.round(petPos.x)}, ${Math.round(petPos.y + Math.sin(envTick * 6) * 2.5)})`}
          className="cursor-pointer"
          onClick={() => setModalKind('pet-area')}
        >
          <ellipse cx={0} cy={6} rx={15} ry={5} fill="#263052" opacity="0.18" />
          {parkState.petCompanion === 'puppy' ? (
            <g>
              <rect x={-14} y={-16} width={28} height={18} rx={8} fill="#FFE5C8" stroke="#263052" strokeWidth="1.8" />
              <circle cx={10} cy={-18} r={10} fill="#FFE5C8" stroke="#263052" strokeWidth="1.8" />
              <ellipse cx={4} cy={-16} rx={4} ry={7} fill="#D9A87E" stroke="#263052" strokeWidth="1.2" />
              <circle cx={13} cy={-19} r={1.8} fill="#263052" />
              <circle cx={17} cy={-16} r={2} fill="#FF6FAD" />
            </g>
          ) : (
            <g>
              <rect x={-13} y={-16} width={26} height={17} rx={8} fill="#FFFDF9" stroke="#263052" strokeWidth="1.8" />
              <polygon points="3,-26 7,-34 11,-26" fill="#FF9FCB" stroke="#263052" strokeWidth="1.2" />
              <polygon points="11,-26 15,-34 19,-26" fill="#FF9FCB" stroke="#263052" strokeWidth="1.2" />
              <circle cx={11} cy={-18} r={9.5} fill="#FFFDF9" stroke="#263052" strokeWidth="1.8" />
              <circle cx={9} cy={-19} r={1.7} fill="#263052" />
              <circle cx={14} cy={-19} r={1.7} fill="#263052" />
            </g>
          )}
          <rect x={-22} y={-44} width={44} height={13} rx={6} fill="#FFF0F7" stroke="#FF6FAD" strokeWidth="1.2" />
          <text x={0} y={-35} textAnchor="middle" fill="#C8437C" fontFamily="'Silkscreen', monospace" fontSize="6">
            {parkState.petName.toUpperCase()}
          </text>
        </g>
      ),
    },
    {
      key: 'player-sriya',
      y: playerY,
      render: () => (
        <CharacterSpriteSvg
          key="player-sriya"
          x={playerX}
          y={playerY}
          appearance={
            parkState.swimwearOn
              ? { ...appearance, outfit: 'gym-blue-set', layered: { ...(appearance.layered ?? {}), topColor: '#75BDF5', bottomColor: '#FF85B8' } }
              : appearance
          }
          animState={anim}
          direction={facing}
          frame={frame}
          blinking={blinking}
          scale={2.85}
        />
      ),
    },
  ].sort((a, b) => a.y - b.y);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#EBF7FF] select-none text-[#263052]">
      {/* Compact Top SRIYA PARK ♡ HUD */}
      <div className="fixed top-2.5 left-2.5 right-2.5 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 bg-[#FFFDF9]/95 backdrop-blur-md px-3 py-1.5 rounded-2xl border-2 border-[#DFC088] shadow-lg">
          <button
            type="button"
            onClick={onExitToCity}
            className="px-2.5 py-1.5 rounded-xl bg-[#263052] text-white font-pixel text-[8.5px] flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> BACK TO CITY
          </button>
          <div>
            <p className="font-pixel text-[10px] text-[#C8437C] leading-tight">🎠 SRIYA PARK ♡</p>
            <p className="text-[10px] text-[#5B6488] leading-tight">
              {currentZone.icon} {currentZone.name} · 100% Free Amusement Garden
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-[#FFFDF9]/95 backdrop-blur-md px-2.5 py-1.5 rounded-2xl border-2 border-[#DFC088] shadow-lg">
          <button
            type="button"
            onClick={() => setMapOpen(true)}
            className="px-2.5 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[8px] flex items-center gap-1"
          >
            <Compass className="w-3.5 h-3.5" /> Park Map
          </button>
          <button
            type="button"
            onClick={() => setGameModal({ open: true, gameId: null })}
            className="px-2.5 py-1.5 rounded-xl bg-[#8E6DE0] text-white font-pixel text-[8px] flex items-center gap-1"
          >
            <Gamepad2 className="w-3.5 h-3.5" /> 10 Games &amp; Rides
          </button>
          <button
            type="button"
            onClick={() => setModalKind('romantic-photo')}
            className="px-2.5 py-1.5 rounded-xl bg-[#58C482] text-white font-pixel text-[8px] flex items-center gap-1"
          >
            <Camera className="w-3.5 h-3.5" /> Photo Spot
          </button>
          <button
            type="button"
            onClick={() => setMusicOn((m) => !m)}
            title="Toggle Park Music"
            className={`p-1.5 rounded-xl border ${musicOn ? 'bg-[#FFF0F7] border-[#FF6FAD] text-[#E8669E]' : 'bg-white border-[#E5DCE4] text-[#6A739C]'}`}
          >
            <Music className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setSfxOn((s) => !s)}
            title="Toggle Sound Effects"
            className={`p-1.5 rounded-xl border ${sfxOn ? 'bg-[#EDFFF4] border-[#58C482] text-[#2F855A]' : 'bg-white border-[#E5DCE4] text-[#6A739C]'}`}
          >
            {sfxOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Guided Route Banner (When User Picks a Destination on Park Map) */}
      {guidedZone && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 rounded-full bg-[#263052]/95 border-2 border-[#DFC088] text-white text-xs font-bold flex items-center gap-2 shadow-xl">
          <Sparkles className="w-3.5 h-3.5 text-[#FFE082]" />
          <span>Walking to {guidedZone.icon} <strong>{guidedZone.name}</strong>...</span>
          <button type="button" onClick={() => setGuidedZone(null)} className="p-0.5 rounded bg-white/15">
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* ==================== PANORAMIC FULL-SCREEN SRIYA PARK ♡ SVG WORLD ==================== */}
      <svg
        viewBox={`${cameraX} 0 ${viewportW} ${PARK_WORLD_H}`}
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block pixel-crisp"
      >
        <defs>
          <linearGradient id="sriyaParkSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="100%" stopColor={skyBot} />
          </linearGradient>
          <pattern id="parkLawnPattern" width="64" height="64" patternUnits="userSpaceOnUse">
            <rect width="64" height="64" fill={isNight ? '#2B594A' : '#B9F0CC'} />
            <circle cx="14" cy="18" r="2.2" fill="#9EE2B8" opacity="0.65" />
            <circle cx="48" cy="46" r="2.2" fill="#FFFDF9" opacity="0.55" />
            <circle cx="38" cy="14" r="1.8" fill="#FFB3D9" opacity="0.5" />
          </pattern>
          <pattern id="pastelCobblePath" width="48" height="24" patternUnits="userSpaceOnUse">
            <rect width="48" height="24" fill="#FFF7EE" />
            <rect x="2" y="2" width="20" height="9" rx="3" fill="#FCECD9" />
            <rect x="26" y="13" width="20" height="9" rx="3" fill="#FBE5F0" />
          </pattern>
        </defs>

        {/* Sky & Rolling Pastel Hills */}
        <rect x="0" y="0" width={PARK_WORLD_W} height="430" fill="url(#sriyaParkSky)" />
        {!isNight &&
          [220, 740, 1340, 1980, 2660, 3320].map((cx, i) => (
            <g key={cx} opacity="0.88" transform={`translate(${Math.sin(envTick * 0.4 + i) * 14}, 0)`}>
              <rect x={cx} y={64 + (i % 2) * 28} width="128" height="28" rx="14" fill="#FFFFFF" />
              <rect x={cx + 28} y={48 + (i % 2) * 28} width="72" height="24" rx="12" fill="#FFF8FA" />
            </g>
          ))}
        {isNight &&
          Array.from({ length: 42 }, (_, i) => (
            <circle
              key={i}
              cx={90 + i * 90}
              cy={50 + ((i * 53) % 190)}
              r={1.5 + (i % 2)}
              fill="#FFE082"
              opacity={0.45 + Math.sin(envTick * 3 + i) * 0.4}
            />
          ))}
        {/* Soft Pastel Horizon Hills & Hedges */}
        <path
          d={`M 0 430 Q 480 350 960 410 T 1920 400 T 2880 415 T ${PARK_WORLD_W} 390 L ${PARK_WORLD_W} 490 L 0 490 Z`}
          fill={isNight ? '#21453B' : '#9FE2BA'}
        />

        {/* Clickable Lush Pastel Lawn Ground */}
        <rect
          x="0"
          y="465"
          width={PARK_WORLD_W}
          height={PARK_WORLD_H - 465}
          fill="url(#parkLawnPattern)"
          style={{ cursor: 'pointer' }}
          onClick={(e) => {
            const svg = e.currentTarget.ownerSVGElement;
            if (!svg) return;
            const r = svg.getBoundingClientRect();
            const wx = cameraX + ((e.clientX - r.left) / r.width) * viewportW;
            const wy = ((e.clientY - r.top) / r.height) * PARK_WORLD_H;
            const gx = Math.max(PARK_WALK_BOUNDS.minX, Math.min(PARK_WALK_BOUNDS.maxX, wx));
            const gy = Math.max(PARK_WALK_BOUNDS.minY, Math.min(PARK_WALK_BOUNDS.maxY, wy));
            setActiveSpotMode(null);
            setActiveNpc(null);
            pendingActionRef.current = null;
            targetRef.current = { x: gx, y: gy };
            spawnRipple(gx, gy);
          }}
        />

        {/* Main Decorative Cream & Rose Cobblestone Promenade across the Entire Park */}
        <rect x="40" y="618" width={PARK_WORLD_W - 80} height="68" rx="34" fill="url(#pastelCobblePath)" stroke="#DFC088" strokeWidth="3" pointerEvents="none" />
        {/* Flower Borders along the Promenade */}
        {Array.from({ length: 44 }, (_, i) => {
          const fx = 95 + i * 84;
          return (
            <g key={fx} pointerEvents="none">
              <circle cx={fx} cy="614" r="5" fill={['#FF6FAD', '#FFE082', '#CDBBFF', '#75BDF5'][i % 4]} />
              <circle cx={fx + 22} cy="690" r="5" fill={['#FFB3D9', '#7CE0B8', '#FFE082', '#A8D8FF'][i % 4]} />
            </g>
          );
        })}

        {/* Overhead Glowing Fairy Light Strings Spanning All Zones */}
        {Array.from({ length: 16 }, (_, i) => {
          const sx = 80 + i * 235;
          return (
            <g key={sx} pointerEvents="none">
              <path d={`M ${sx} 290 Q ${sx + 117} 332 ${sx + 235} 290`} fill="none" stroke="#DFC088" strokeWidth="2" opacity="0.7" />
              {[0.2, 0.4, 0.6, 0.8].map((t, j) => {
                const lx = sx + 235 * t;
                const ly = 290 + Math.sin(t * Math.PI) * 26;
                return (
                  <circle
                    key={j}
                    cx={lx}
                    cy={ly}
                    r={isNight || isEvening ? 5 : 3.5}
                    fill={['#FFE082', '#FF9FCB', '#A8D8FF', '#FFFDF9'][(i + j) % 4]}
                    opacity={isNight || isEvening ? 0.95 : 0.72}
                  />
                );
              })}
            </g>
          );
        })}

        {/* Swaying Pastel Blossom & Mint Trees along Back Perimeter */}
        {[85, 535, 1052, 1555, 2032, 2442, 3090, 3472, 3775].map((tx, i) => {
          const sway = Math.sin(envTick * 1.4 + i) * 3;
          return (
            <g key={tx} pointerEvents="none">
              <rect x={tx - 9} y="370" width="18" height="106" rx="6" fill="#A67C64" stroke="#263052" strokeWidth="1.6" />
              <g transform={`translate(${sway}, 0)`}>
                <circle cx={tx - 24} cy="348" r="32" fill={i % 2 === 0 ? '#FFB3D9' : '#8EEBC6'} stroke="#263052" strokeWidth="1.6" />
                <circle cx={tx + 24} cy="348" r="32" fill={i % 2 === 0 ? '#FFD4E7' : '#A8F2D4'} stroke="#263052" strokeWidth="1.6" />
                <circle cx={tx} cy="322" r="36" fill={i % 2 === 0 ? '#FF9FCB' : '#7CE0B8'} stroke="#263052" strokeWidth="1.6" />
              </g>
            </g>
          );
        })}

        {/* ==================== ZONE 1: ENTRANCE ARCH & ROMANTIC GARDEN (x: 40..540) ==================== */}
        {/* Grand Entrance Arch: SRIYA PARK ♡ */}
        <g pointerEvents="none">
          <rect x="128" y="138" width="22" height="196" rx="8" fill="#FFFDF9" stroke="#DFC088" strokeWidth="3" />
          <rect x="394" y="138" width="22" height="196" rx="8" fill="#FFFDF9" stroke="#DFC088" strokeWidth="3" />
          <path d="M 139 148 Q 272 68 405 148" fill="none" stroke="#FF85B8" strokeWidth="18" strokeLinecap="round" />
          <path d="M 139 148 Q 272 68 405 148" fill="none" stroke="#DFC088" strokeWidth="3" strokeDasharray="8 6" />
          <rect x="164" y="108" width="216" height="44" rx="18" fill="#FFFDF9" stroke="#FF6FAD" strokeWidth="3" />
          <text x="272" y="135" textAnchor="middle" fill="#C8437C" fontFamily="'Silkscreen', monospace" fontSize="14">
            SRIYA PARK ♡
          </text>
          {/* Welcome Signboard */}
          <rect x="448" y="394" width="102" height="58" rx="10" fill="#FFF8EE" stroke="#DFC088" strokeWidth="2.5" />
          <rect x="495" y="452" width="8" height="32" fill="#B68B6B" />
          <text x="499" y="418" textAnchor="middle" fill="#C8437C" fontFamily="'Silkscreen', monospace" fontSize="6.5">
            WELCOME TO
          </text>
          <text x="499" y="434" textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="6.8">
            SRIYA PARK ♡
          </text>
        </g>

        {/* Romantic Marble Gazebo (Clickable -> Photo Spot) */}
        <g
          className="cursor-pointer interactive-hotspot"
          onClick={() => approachAttraction(PARK_ATTRACTIONS[0])}
        >
          <polygon points="108,420 200,352 292,420" fill="#FFB3D9" stroke="#DFC088" strokeWidth="3" />
          <rect x="122" y="420" width="12" height="114" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2" />
          <rect x="266" y="420" width="12" height="114" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2" />
          <rect x="108" y="520" width="184" height="22" rx="8" fill="#FFF6FA" stroke="#DFC088" strokeWidth="2.5" />
          <text x="200" y="404" textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="7.2">
            💖 ROMANTIC GAZEBO
          </text>
        </g>

        {/* Animated Heart Fountain (Clickable -> Find Hidden Hearts) */}
        <g
          className="cursor-pointer interactive-hotspot"
          onClick={() => approachAttraction(PARK_ATTRACTIONS[1])}
        >
          <ellipse cx="416" cy="526" rx="58" ry="24" fill="#A8D8FF" stroke="#DFC088" strokeWidth="3" />
          <ellipse cx="416" cy="526" rx={34 + Math.sin(envTick * 4) * 5} ry="12" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.8" />
          <rect x="406" y="478" width="20" height="44" rx="6" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2" />
          <path d={`M 416 476 Q ${392} ${450 - Math.sin(envTick * 5) * 6} 382 518`} fill="none" stroke="#75BDF5" strokeWidth="3" />
          <path d={`M 416 476 Q ${440} ${450 - Math.sin(envTick * 5) * 6} 450 518`} fill="none" stroke="#75BDF5" strokeWidth="3" />
          <text x="416" y="468" textAnchor="middle" fontSize="16">💖</text>
        </g>

        {/* Heart-Shaped Flower Bed & Romantic Bench */}
        <g
          className="cursor-pointer interactive-hotspot"
          onClick={() => approachAttraction(PARK_ATTRACTIONS[2])}
        >
          <ellipse cx="185" cy="755" rx="68" ry="34" fill="#FFE0EE" stroke="#FF6FAD" strokeWidth="2.5" />
          <text x="185" y="762" textAnchor="middle" fontSize="22">🌹💖🌷</text>
          <rect x="268" y="726" width="84" height="24" rx="6" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2.5" />
          <rect x="274" y="750" width="8" height="14" fill="#DFC088" />
          <rect x="338" y="750" width="8" height="14" fill="#DFC088" />
          <text x="310" y="741" textAnchor="middle" fill="#C8437C" fontFamily="'Silkscreen', monospace" fontSize="6">
            SIT BENCH
          </text>
        </g>

        {/* ==================== ZONE 2: PASTEL LAGOON SWIMMING POOL (x: 550..1050) ==================== */}
        <g
          className="cursor-pointer interactive-hotspot"
          onClick={() => approachAttraction(PARK_ATTRACTIONS[3])}
        >
          <rect x="650" y="416" width="290" height="28" rx="12" fill="#5BA4E6" stroke="#FFFDF9" strokeWidth="2.5" />
          <text x="795" y="434" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="8.5">
            🏊‍♀️ PASTEL LAGOON POOL ♡
          </text>
          {/* Marble Pool Deck & Shimmering Animated Pool */}
          <rect x="572" y="472" width="446" height="260" rx="26" fill="#FFF8F2" stroke="#DFC088" strokeWidth="3" />
          <rect x="602" y="496" width="386" height="146" rx="22" fill="#6EC6FA" stroke="#FFFDF9" strokeWidth="4" />
          {[528, 562, 598].map((wy, i) => (
            <path
              key={wy}
              d={`M ${626 + Math.sin(envTick * 2.5 + i) * 14} ${wy} Q 710 ${wy - 8} 795 ${wy} T 960 ${wy}`}
              fill="none"
              stroke="#D9F2FF"
              strokeWidth="3"
              opacity="0.72"
            />
          ))}
          {/* Diving Board */}
          <rect x="582" y="544" width="54" height="14" rx="4" fill="#FF9FCB" stroke="#263052" strokeWidth="2" />
          {/* Giant Pink Flamingo Float & Pastel Donut Float */}
          <g transform={`translate(${865 + Math.sin(envTick * 1.8) * 10}, ${568 + Math.cos(envTick * 2) * 4})`}>
            <ellipse cx="0" cy="10" rx="26" ry="15" fill="#FF85B8" stroke="#263052" strokeWidth="1.8" />
            <ellipse cx="0" cy="10" rx="10" ry="6" fill="#6EC6FA" />
            <path d="M 16 4 Q 24 -16 14 -18" fill="none" stroke="#FF6FAD" strokeWidth="6" strokeLinecap="round" />
            <circle cx="14" cy="-18" r="5" fill="#FF85B8" stroke="#263052" strokeWidth="1.2" />
          </g>
          <g transform={`translate(${718 - Math.sin(envTick * 1.6) * 8}, 596)`}>
            <circle cx="0" cy="0" r="16" fill="#FFE082" stroke="#263052" strokeWidth="1.6" />
            <circle cx="0" cy="0" r="6" fill="#6EC6FA" />
          </g>
          {/* Poolside Lounge Chairs, Striped Umbrellas & Towels */}
          {[635, 765, 915].map((lx, i) => (
            <g key={lx}>
              <rect x={lx - 26} y="662" width="52" height="50" rx="10" fill="#FFFDF9" stroke="#75BDF5" strokeWidth="2" />
              <rect x={lx - 18} y="672" width="36" height="22" rx="4" fill={['#FF9FCB', '#CDBBFF', '#7CE0B8'][i]} />
              <circle cx={lx + 26} cy="666" r="22" fill={i % 2 === 0 ? '#FF85B8' : '#75BDF5'} stroke="#FFFDF9" strokeWidth="2.5" />
            </g>
          ))}
        </g>

        {/* ==================== ZONE 3: DREAMY PASTEL PLAYGROUND (x: 1060..1550) ==================== */}
        <rect x="1162" y="416" width="286" height="28" rx="12" fill="#FF85B8" stroke="#FFFDF9" strokeWidth="2.5" pointerEvents="none" />
        <text x="1305" y="434" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="8.5" pointerEvents="none">
          🛝 PASTEL PLAYGROUND ♡
        </text>
        {/* Swings */}
        <g className="cursor-pointer interactive-hotspot" onClick={() => approachAttraction(PARK_ATTRACTIONS[4])}>
          <line x1="1084" y1="572" x2="1104" y2="472" stroke="#DFC088" strokeWidth="5" />
          <line x1="1172" y1="572" x2="1152" y2="472" stroke="#DFC088" strokeWidth="5" />
          <line x1="1096" y1="472" x2="1160" y2="472" stroke="#FF6FAD" strokeWidth="6" />
          <line x1="1118" y1="474" x2={1118 + Math.sin(envTick * 3) * 8} y2="544" stroke="#263052" strokeWidth="2" />
          <line x1="1138" y1="474" x2={1138 + Math.sin(envTick * 3) * 8} y2="544" stroke="#263052" strokeWidth="2" />
          <rect x={1110 + Math.sin(envTick * 3) * 8} y="542" width="36" height="10" rx="4" fill="#FF9FCB" stroke="#263052" strokeWidth="1.6" />
          <text x="1128" y="590" textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="6.5">SWINGS</text>
        </g>
        {/* Pastel Slide */}
        <g className="cursor-pointer interactive-hotspot" onClick={() => approachAttraction(PARK_ATTRACTIONS[5])}>
          <rect x="1212" y="476" width="22" height="96" rx="4" fill="#A8D8FF" stroke="#263052" strokeWidth="2" />
          <path d="M 1234 484 Q 1278 518 1304 568 L 1280 572 Q 1258 526 1230 502 Z" fill="#FF9FCB" stroke="#263052" strokeWidth="2" />
          <text x="1256" y="590" textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="6.5">SLIDE</text>
        </g>
        {/* Seesaw */}
        <g className="cursor-pointer interactive-hotspot" onClick={() => approachAttraction(PARK_ATTRACTIONS[6])}>
          <polygon points="1374,572 1396,572 1385,548" fill="#DFC088" stroke="#263052" strokeWidth="1.8" />
          <g transform={`rotate(${Math.sin(envTick * 2.6) * 11} 1385 550)`}>
            <rect x="1334" y="544" width="102" height="10" rx="5" fill="#CDBBFF" stroke="#263052" strokeWidth="1.8" />
            <circle cx="1346" cy="540" r="6" fill="#FF6FAD" />
            <circle cx="1424" cy="540" r="6" fill="#75BDF5" />
          </g>
          <text x="1385" y="590" textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="6.5">SEESAW</text>
        </g>
        {/* Spinning Merry-Go-Round */}
        <g className="cursor-pointer interactive-hotspot" onClick={() => approachAttraction(PARK_ATTRACTIONS[7])}>
          <ellipse cx="1185" cy="754" rx="54" ry="24" fill="#FFE082" stroke="#263052" strokeWidth="2.5" />
          <g transform={`rotate(${(envTick * 45) % 360} 1185 754)`}>
            <line x1="1142" y1="754" x2="1228" y2="754" stroke="#FF6FAD" strokeWidth="4" />
            <line x1="1185" y1="734" x2="1185" y2="774" stroke="#75BDF5" strokeWidth="4" />
          </g>
          <circle cx="1185" cy="754" r="10" fill="#FFFDF9" stroke="#263052" strokeWidth="2" />
          <text x="1185" y="794" textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="6.5">MERRY-GO-ROUND</text>
        </g>
        {/* Pastel Climbing Frame */}
        <g className="cursor-pointer interactive-hotspot" onClick={() => approachAttraction(PARK_ATTRACTIONS[8])}>
          <path d="M 1395 774 Q 1445 684 1495 774" fill="none" stroke="#75BDF5" strokeWidth="6" />
          <path d="M 1412 774 Q 1445 712 1478 774" fill="none" stroke="#FF9FCB" strokeWidth="5" />
          <line x1="1410" y1="744" x2="1480" y2="744" stroke="#FFE082" strokeWidth="4" />
          <line x1="1424" y1="722" x2="1466" y2="722" stroke="#CDBBFF" strokeWidth="4" />
          <text x="1445" y="794" textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="6.5">CLIMBING FRAME</text>
        </g>

        {/* ==================== ZONE 4: BLOSSOM FLOWER GARDEN (x: 1560..2020) ==================== */}
        <rect x="1645" y="416" width="290" height="28" rx="12" fill="#58C482" stroke="#FFFDF9" strokeWidth="2.5" pointerEvents="none" />
        <text x="1790" y="434" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="8.5" pointerEvents="none">
          🌷 BLOSSOM FLOWER GARDEN ♡
        </text>
        {/* Tiered Flower Beds (Roses, Tulips, Sunflowers, Daisies, Lavender) */}
        <g className="cursor-pointer interactive-hotspot" onClick={() => approachAttraction(PARK_ATTRACTIONS[9])}>
          <rect x="1584" y="486" width="256" height="104" rx="18" fill="#FFF8F0" stroke="#DFC088" strokeWidth="3" />
          {[
            { x: 1612, e: '🌹' },
            { x: 1656, e: '🌷' },
            { x: 1700, e: '🌻' },
            { x: 1744, e: '🌼' },
            { x: 1788, e: '🪻' },
          ].map((fl, i) => (
            <g key={fl.x} transform={`translate(0, ${Math.sin(envTick * 2.5 + i) * 2})`}>
              <text x={fl.x} y="534" fontSize="26">{fl.e}</text>
              <text x={fl.x} y="572" fontSize="22">{fl.e}</text>
            </g>
          ))}
        </g>
        {/* Floral Arch with Animated Butterflies & Bees (Clickable -> Catch Butterflies) */}
        <g className="cursor-pointer interactive-hotspot" onClick={() => approachAttraction(PARK_ATTRACTIONS[10])}>
          <path d="M 1868 584 Q 1922 456 1976 584" fill="none" stroke="#FF85B8" strokeWidth="10" />
          <text x={1905 + Math.sin(envTick * 3) * 20} y={502 + Math.cos(envTick * 4) * 10} fontSize="22">🦋</text>
          <text x={1942 + Math.cos(envTick * 3.5) * 16} y={534 + Math.sin(envTick * 4.2) * 8} fontSize="18">🐝</text>
          <text x="1922" y="598" textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="6.5">BUTTERFLIES</text>
        </g>
        {/* Blossom Bench */}
        <g className="cursor-pointer interactive-hotspot" onClick={() => approachAttraction(PARK_ATTRACTIONS[11])}>
          <rect x="1760" y="736" width="90" height="24" rx="6" fill="#FFFDF9" stroke="#58C482" strokeWidth="2.5" />
          <text x="1805" y="751" textAnchor="middle" fill="#2F855A" fontFamily="'Silkscreen', monospace" fontSize="6">BLOSSOM BENCH</text>
        </g>

        {/* ==================== ZONE 5: PASTEL PICNIC AREA (x: 2030..2430) ==================== */}
        <g className="cursor-pointer interactive-hotspot" onClick={() => approachAttraction(PARK_ATTRACTIONS[12])}>
          <rect x="2105" y="416" width="250" height="28" rx="12" fill="#F2A365" stroke="#FFFDF9" strokeWidth="2.5" />
          <text x="2230" y="434" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="8.5">
            🧺 PASTEL PICNIC LAWN ♡
          </text>
          {/* Checkered Picnic Blanket, Cushions, Basket, Cake & Drinks */}
          <rect x="2082" y="704" width="296" height="120" rx="18" fill="#FFE6F2" stroke="#FF85B8" strokeWidth="3" />
          <rect x="2104" y="720" width="252" height="88" rx="12" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2" />
          <text x="2152" y="772" fontSize="30">🧺</text>
          <text x="2216" y="772" fontSize="30">🍰</text>
          <text x="2280" y="772" fontSize="30">🧋</text>
          {/* Outdoor Dining Table above Promenade */}
          <rect x="2142" y="504" width="176" height="66" rx="14" fill="#FFFDF9" stroke="#DFC088" strokeWidth="3" />
          <text x="2230" y="544" textAnchor="middle" fontSize="22">🥪 🍹 🍓</text>
        </g>

        {/* ==================== ZONE 6: MINI CARNIVAL (x: 2440..3080) ==================== */}
        <rect x="2610" y="416" width="300" height="28" rx="12" fill="#8E6DE0" stroke="#FFFDF9" strokeWidth="2.5" pointerEvents="none" />
        <text x="2760" y="434" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="8.5" pointerEvents="none">
          🎡 SRIYA MINI CARNIVAL ♡
        </text>
        {/* Giant Rotating Pastel Ferris Wheel */}
        <g className="cursor-pointer interactive-hotspot" onClick={() => approachAttraction(PARK_ATTRACTIONS[13])}>
          <line x1="2510" y1="538" x2="2564" y2="338" stroke="#DFC088" strokeWidth="6" />
          <line x1="2618" y1="538" x2="2564" y2="338" stroke="#DFC088" strokeWidth="6" />
          <circle cx="2564" cy="338" r="108" fill="none" stroke="#FF6FAD" strokeWidth="5" />
          <circle cx="2564" cy="338" r="72" fill="none" stroke="#A8D8FF" strokeWidth="2.5" />
          {Array.from({ length: 8 }, (_, i) => {
            const rad = ((ferrisAngle + i * 45) * Math.PI) / 180;
            const gx = 2564 + Math.cos(rad) * 108;
            const gy = 338 + Math.sin(rad) * 108;
            return (
              <g key={i}>
                <line x1="2564" y1="338" x2={gx} y2={gy} stroke="#CDBBFF" strokeWidth="2.2" />
                <rect x={gx - 12} y={gy - 8} width="24" height="18" rx="6" fill={['#FF9FCB', '#A8D8FF', '#FFE082', '#7CE0B8'][i % 4]} stroke="#263052" strokeWidth="1.5" />
              </g>
            );
          })}
          <circle cx="2564" cy="338" r="12" fill="#FFE082" stroke="#263052" strokeWidth="2" />
          <rect x="2494" y="520" width="140" height="24" rx="8" fill="#FF6FAD" />
          <text x="2564" y="536" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="6.8">
            🎡 FERRIS WHEEL
          </text>
        </g>

        {/* Animated Carousel with Bobbing Pastel Horses */}
        <g className="cursor-pointer interactive-hotspot" onClick={() => approachAttraction(PARK_ATTRACTIONS[14])}>
          <polygon points="2700,458 2784,398 2868,458" fill="#FF9FCB" stroke="#DFC088" strokeWidth="3" />
          <rect x="2708" y="458" width="152" height="72" fill="#FFFDF9" opacity="0.88" stroke="#DFC088" strokeWidth="2.5" />
          {[2732, 2766, 2802, 2836].map((hx, i) => (
            <g key={hx}>
              <line x1={hx} y1="458" x2={hx} y2="528" stroke="#DFC088" strokeWidth="2.5" />
              <text x={hx - 10} y={504 + Math.sin(envTick * 3.8 + i * 1.4) * 7} fontSize="20">🎠</text>
            </g>
          ))}
          <rect x="2700" y="524" width="168" height="20" rx="8" fill="#8E6DE0" />
          <text x="2784" y="537" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="6.5">
            🎠 CAROUSEL
          </text>
        </g>

        {/* Free Cotton Candy & Popcorn Stall */}
        <g className="cursor-pointer interactive-hotspot" onClick={() => approachAttraction(PARK_ATTRACTIONS[15])}>
          <rect x="2912" y="454" width="144" height="90" rx="12" fill="#FFF4F8" stroke="#FF6FAD" strokeWidth="2.8" />
          <rect x="2904" y="446" width="160" height="22" rx="8" fill="#FF6FAD" />
          <text x="2984" y="461" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="6.5">
            🍿 FREE TREATS ♡
          </text>
          <text x="2984" y="514" textAnchor="middle" fontSize="26">☁️ 🍿 🥤</text>
        </g>

        {/* Animated Mini Pastel Train Chugging Along Track */}
        <g pointerEvents="none">
          <line x1="2460" y1="846" x2="3060" y2="846" stroke="#DFC088" strokeWidth="5" strokeDasharray="12 6" />
          <g transform={`translate(${Math.round(trainX)}, 816)`}>
            <rect x="0" y="0" width="44" height="24" rx="6" fill="#FF6FAD" stroke="#263052" strokeWidth="1.8" />
            <rect x="-42" y="4" width="38" height="20" rx="5" fill="#A8D8FF" stroke="#263052" strokeWidth="1.8" />
            <circle cx="10" cy="26" r="5" fill="#263052" />
            <circle cx="34" cy="26" r="5" fill="#263052" />
            <circle cx="-24" cy="26" r="5" fill="#263052" />
          </g>
        </g>

        {/* Carnival Mini-Game Booths (Ring Toss / Balloons & Mini Bowling / Memory) */}
        <g className="cursor-pointer interactive-hotspot" onClick={() => approachAttraction(PARK_ATTRACTIONS[16])}>
          <rect x="2568" y="704" width="154" height="74" rx="14" fill="#FFFDF9" stroke="#FF6FAD" strokeWidth="2.8" />
          <text x="2645" y="736" textAnchor="middle" fontSize="22">⭕ 🎈</text>
          <text x="2645" y="762" textAnchor="middle" fill="#C8437C" fontFamily="'Silkscreen', monospace" fontSize="6.5">RING TOSS &amp; POP</text>
        </g>
        <g className="cursor-pointer interactive-hotspot" onClick={() => approachAttraction(PARK_ATTRACTIONS[17])}>
          <rect x="2838" y="704" width="154" height="74" rx="14" fill="#FFFDF9" stroke="#8E6DE0" strokeWidth="2.8" />
          <text x="2915" y="736" textAnchor="middle" fontSize="22">🎳 🃏</text>
          <text x="2915" y="762" textAnchor="middle" fill="#6E53B8" fontFamily="'Silkscreen', monospace" fontSize="6.5">BOWLING &amp; MEMORY</text>
        </g>

        {/* ==================== ZONE 7: PASTEL PET PLAYGROUND (x: 3090..3460) ==================== */}
        <g className="cursor-pointer interactive-hotspot" onClick={() => approachAttraction(PARK_ATTRACTIONS[18])}>
          <rect x="3135" y="416" width="280" height="28" rx="12" fill="#FF85B8" stroke="#FFFDF9" strokeWidth="2.5" />
          <text x="3275" y="434" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="8.5">
            🐶 PASTEL PET PLAYGROUND ♡
          </text>
          <rect x="3110" y="486" width="330" height="114" rx="18" fill="#E8FAEE" stroke="#FF9FCB" strokeWidth="3" strokeDasharray="10 5" />
          {/* Agility Tunnel, Bouncing Ball & Water Bowls */}
          <rect x="3150" y="514" width="96" height="44" rx="22" fill="#CDBBFF" stroke="#263052" strokeWidth="2.2" />
          <circle cx="3154" cy="536" r="18" fill="#8E6DE0" stroke="#263052" strokeWidth="2" />
          <text x={3290 + Math.sin(envTick * 3.5) * 18} y={548 - Math.abs(Math.sin(envTick * 5)) * 16} fontSize="24">🎾</text>
          <text x="3370" y="556" fontSize="24">🐶 🐱</text>
          <ellipse cx="3360" cy="580" rx="16" ry="6" fill="#75BDF5" stroke="#263052" strokeWidth="1.5" />
          <ellipse cx="3402" cy="580" rx="16" ry="6" fill="#FF9FCB" stroke="#263052" strokeWidth="1.5" />
        </g>

        {/* ==================== ZONE 8: OUTDOOR FITNESS ZONE (x: 3470..3800) ==================== */}
        <g className="cursor-pointer interactive-hotspot" onClick={() => approachAttraction(PARK_ATTRACTIONS[19])}>
          <rect x="3505" y="416" width="260" height="28" rx="12" fill="#4FB8A0" stroke="#FFFDF9" strokeWidth="2.5" />
          <text x="3635" y="434" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="8.5">
            🧘‍♀️ OUTDOOR FITNESS ZONE ♡
          </text>
          <rect x="3495" y="486" width="280" height="114" rx="18" fill="#F5EBDC" stroke="#DFC088" strokeWidth="3" />
          {/* Pastel Yoga Mats, Skipping Rope & Stretching Bar */}
          <rect x="3518" y="516" width="66" height="32" rx="8" fill="#FF9FCB" stroke="#263052" strokeWidth="1.6" />
          <rect x="3602" y="516" width="66" height="32" rx="8" fill="#A8D8FF" stroke="#263052" strokeWidth="1.6" />
          <rect x="3686" y="516" width="66" height="32" rx="8" fill="#CDBBFF" stroke="#263052" strokeWidth="1.6" />
          <text x="3635" y="582" textAnchor="middle" fontSize="20">🧘‍♀️ 🪢 ✨</text>
        </g>

        {/* Flying Pastel Birds & Ambient Butterflies */}
        {[460, 1280, 2180, 3140].map((bx, i) => (
          <text
            key={bx}
            x={bx + Math.sin(envTick * 0.9 + i) * 65}
            y={170 + Math.cos(envTick * 1.6 + i) * 18}
            fontSize="18"
            pointerEvents="none"
          >
            {i % 2 === 0 ? '🕊️' : '🦋'}
          </text>
        ))}

        {/* Glowing Nighttime Fireflies */}
        {(isNight || isEvening) &&
          Array.from({ length: 24 }, (_, i) => (
            <circle
              key={i}
              cx={140 + i * 155 + Math.sin(envTick * 1.7 + i) * 26}
              cy={510 + Math.cos(envTick * 2.1 + i) * 44}
              r={3.5}
              fill="#FFE082"
              opacity={0.45 + Math.sin(envTick * 4 + i) * 0.45}
              pointerEvents="none"
            />
          ))}

        {/* Guided Destination Beacon from Park Map */}
        {guidedZone && (
          <g pointerEvents="none">
            <circle
              cx={guidedZone.guideX}
              cy={guidedZone.guideY}
              r={26 + Math.sin(envTick * 5) * 6}
              fill="none"
              stroke="#FFE082"
              strokeWidth="4"
            />
            <text x={guidedZone.guideX} y={guidedZone.guideY - 36} textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="9">
              ▼ {guidedZone.shortName.toUpperCase()}
            </text>
          </g>
        )}

        {/* Click Ripple Marker */}
        {clickRipple && (
          <circle
            key={clickRipple.id}
            cx={clickRipple.x}
            cy={clickRipple.y}
            r="16"
            fill="none"
            stroke="#FF6FAD"
            strokeWidth="3"
            className="click-ripple-ring"
            pointerEvents="none"
          />
        )}

        {/* Depth-Sorted Sriya, Pet Companion & Friendly Park Visitors */}
        {depthEntities.map((d) => d.render())}
      </svg>

      {/* Active Spot Bar (Stand Up / Leave Pool / Playground) OR Clickable Nearby Pill */}
      {!anyModalOpen && !activeNpc && (
        activeSpotMode ? (
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 bg-[#FFFDF9]/95 border-2 border-[#DFC088] px-4 py-2 rounded-2xl shadow-xl">
            <span className="text-xs font-bold text-[#263052]">✨ {activeSpotMode.label}</span>
            <button
              type="button"
              onClick={standUpFromSpot}
              className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[8px]"
            >
              STAND UP / WALK
            </button>
          </div>
        ) : nearestAttraction ? (
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30">
            <button
              type="button"
              onClick={() => approachAttraction(nearestAttraction)}
              className="px-4 py-2 rounded-2xl bg-[#FFFDF9]/95 border-2 border-[#DFC088] shadow-xl flex items-center gap-2 hover:scale-[1.02] transition"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF6FAD] shrink-0" />
              <span className="text-xs font-bold">
                {nearestAttraction.icon} {nearestAttraction.label}
              </span>
            </button>
          </div>
        ) : null
      )}

      {/* Friendly Park Visitor Dialogue Card */}
      {activeNpc && !anyModalOpen && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[92vw] max-w-md rounded-3xl bg-[#FFFDF9] border-2 border-[#DFC088] shadow-2xl p-4">
          <div className="flex items-center justify-between">
            <p className="font-pixel text-[10px] flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-[#FF6FAD]" /> {activeNpc.name.toUpperCase()} · {activeNpc.role}
            </p>
            <button type="button" onClick={() => setActiveNpc(null)} className="p-1 rounded-lg bg-[#FFF0F7]">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs mt-2">“{activeNpc.greeting}”</p>
        </div>
      )}

      {/* Mobile Touch Controls */}
      {shouldShowTouchControls && !anyModalOpen && (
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
                if (dx !== 0 || dy !== 0) {
                  targetRef.current = null;
                  pendingActionRef.current = null;
                }
                joyRef.current = { x: dx, y: dy };
              }}
            />
          </div>
          <div className="pointer-events-auto">
            <MobileActionControls
              onInteract={() => nearestAttraction && approachAttraction(nearestAttraction)}
              onAction={() => (activeSpotMode ? standUpFromSpot() : setMapOpen(true))}
              onRunChange={(r) => {
                shiftRef.current = r;
              }}
              onOpenPhone={() => setMapOpen(true)}
              onOpenInventory={() => setGameModal({ open: true, gameId: null })}
            />
          </div>
        </div>
      )}

      {/* Contextual Attraction Interaction Modals */}
      {modalKind && (
        <SriyaParkAttractionModals
          modalKind={modalKind}
          state={parkState}
          onToggleSwimwear={() => {
            commitPark((p) => ({ ...p, swimwearOn: !p.swimwearOn }));
            pushToast('👙', !parkState.swimwearOn ? 'Changed into pastel swimwear ♡' : 'Changed back into park outfit ✨');
          }}
          onPoolAction={handlePoolAction}
          onWaterFlower={(name) => {
            playChime(760);
            commitPark((p) => ({ ...p, flowersWatered: p.flowersWatered + 1 }));
            triggerTransient('WATERING', 1400);
            pushToast('💧', `Watered ${name} in SRIYA PARK ♡ Blossom Garden!`);
          }}
          onCraftBouquet={(name, flowers) => {
            playChime(920);
            commitPark((p) => ({
              ...p,
              craftedBouquets: [
                { id: `pbq-${Date.now()}`, name, flowers, createdAt: new Date().toISOString() },
                ...p.craftedBouquets,
              ],
            }));
            createBouquet(name, ['rose', 'tulip', 'lavender'], 'pastel-wrap', '#FFE6F2');
            collectBouquet(name);
            pushToast('💐', `Crafted "${name}" FREE! Added to Sriya's Inventory ♡`);
          }}
          onEnjoyTreat={(treatName, kind) => {
            playChime(840);
            commitPark((p) => ({ ...p, snacksEnjoyed: p.snacksEnjoyed + 1 }));
            triggerTransient(kind === 'drink' ? 'DRINKING' : 'EATING', 2000);
            pushToast(kind === 'drink' ? '🧋' : '🍰', `Enjoying free ${treatName} in SRIYA PARK ♡!`);
          }}
          onSwitchPet={(kind) => {
            const petName = kind === 'puppy' ? 'Mochi' : 'Luna';
            commitPark((p) => ({ ...p, petCompanion: kind, petName }));
            pushToast(kind === 'puppy' ? '🐶' : '🐱', `${petName} is now happily following Sriya!`);
          }}
          onPetInteract={(act) => {
            playChime(880);
            triggerTransient('CELEBRATING', 1800);
            const msg =
              act === 'pet'
                ? `Cuddled ${parkState.petName} — happy hearts everywhere! 💕`
                : act === 'treat'
                  ? `Shared free treats & fresh water with ${parkState.petName}! 🦴`
                  : `${parkState.petName} zoomed happily through the pastel agility tunnel! 🌈`;
            pushToast('🐾', msg);
          }}
          onOutdoorWorkout={(kind) => {
            playChime(820);
            commitPark((p) => ({ ...p, outdoorWorkouts: p.outdoorWorkouts + 1 }));
            const label =
              kind === 'yoga'
                ? 'Outdoor Garden Yoga Flow 🧘‍♀️'
                : kind === 'skipping'
                  ? 'Skipping Rope Cardio 🪢'
                  : 'Garden Full-Body Stretching ✨';
            addTodayExercise({
              name: label,
              muscleGroup: kind === 'skipping' ? 'Cardio' : 'Stretching',
              equipment: 'SRIYA PARK ♡ Outdoor Fitness Zone',
              sets: 1,
              reps: '10 min',
              restSeconds: 30,
              notes: 'Outdoor session in SRIYA PARK ♡',
            });
            posRef.current = { x: 3635, y: 545 };
            setPlayerX(3635);
            setPlayerY(545);
            const workoutAnim: CharacterAnimState =
              kind === 'yoga' ? 'YOGA' : kind === 'skipping' ? 'SKIPPING_ROPE' : 'STRETCHING';
            setActiveSpotMode({ kind: 'fitness', label, x: 3635, y: 545, anim: workoutAnim });
            pushToast('🧘‍♀️', `Started ${label} — logged to Fitness Tracker!`);
          }}
          onSnapRomanticPhoto={handleSnapPhoto}
          onOpenGame={(gid) => {
            setModalKind(null);
            setGameModal({ open: true, gameId: gid });
          }}
          onClose={() => setModalKind(null)}
        />
      )}

      {/* All 10 Playable Park Games & Rides Modal */}
      {gameModal.open && (
        <SriyaParkMiniGamesModal
          initialGameId={gameModal.gameId}
          state={parkState}
          onRecordScore={handleRecordGameScore}
          onSnapRidePhoto={handleSnapPhoto}
          onClose={() => setGameModal({ open: false, gameId: null })}
        />
      )}

      {/* Interactive Guided Park Map Modal (Walks Sriya smoothly — never teleports!) */}
      {mapOpen && (
        <SriyaParkMapModal
          playerX={playerX}
          guidedZoneId={guidedZone?.id ?? null}
          onGuideToZone={(z) => {
            setMapOpen(false);
            setActiveSpotMode(null);
            setGuidedZone(z);
            pendingActionRef.current = null;
            targetRef.current = { x: z.guideX, y: z.guideY };
            spawnRipple(z.guideX, z.guideY);
            pushToast(z.icon, `Guiding Sriya along the promenade to ${z.name} ♡`);
          }}
          onClose={() => setMapOpen(false)}
        />
      )}
    </div>
  );
};
