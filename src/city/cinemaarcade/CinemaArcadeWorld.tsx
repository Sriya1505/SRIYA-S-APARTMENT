import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Gamepad2,
  Lightbulb,
  MessageCircle,
  Popcorn,
  Sliders,
  Ticket,
  Trophy,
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
import { RectCollider } from '../../engine/collisionSystem';
import { MobileActionControls } from '../../mobile/MobileActionControls';
import { useMobile } from '../../mobile/MobileContext';
import { VirtualJoystick } from '../../mobile/VirtualJoystick';
import { usePersonal } from '../../personal/PersonalContext';
import { useWorld } from '../../world/WorldContext';
import { useCity } from '../CityContext';
import { CinemaHubModal, CinemaHubTab } from './CinemaHubModal';
import { CinemaYouTubeScreen } from './CinemaYouTubeScreen';
import { useFullViewportWidth } from '../useFullViewportWidth';
import {
  ARCADE_CATALOG,
  ArcadeGameKey,
  CinemaArcadePersistedState,
  CinemaEventTheme,
  CinemaPurchaseRecord,
  CinemaSnackDef,
  CinemaTicketDef,
  evaluateCinemaAchievements,
  loadCinemaArcadeState,
  saveCinemaArcadeState,
} from './cinemaArcadeData';

interface CinemaArcadeWorldProps {
  onExitToCity: () => void;
}

const WORLD_W = 3200;
const WORLD_H = 900;
const FLOOR_BOUNDS = { minX: 54, maxX: WORLD_W - 54, minY: 562, maxY: 852 };

interface CinemaSeatSpec {
  id: string;
  row: 'A' | 'B' | 'C';
  num: number;
  x: number;
  y: number;
}

// 3 rows × 5 = 15 plush reclining cinema seats facing the giant 4K YouTube screen
const CINEMA_SEATS: CinemaSeatSpec[] = (['A', 'B', 'C'] as const).flatMap((row, rIdx) =>
  [0, 1, 2, 3, 4].map((cIdx) => ({
    id: `seat-${row}${cIdx + 1}`,
    row,
    num: cIdx + 1,
    x: 410 + cIdx * 136,
    y: 632 + rIdx * 66,
  }))
);

const ARCADE_CABINETS: {
  id: ArcadeGameKey;
  cabinetNo: 1 | 2 | 3 | 4;
  label: string;
  machineType: 'racing' | 'basketball' | 'claw' | 'retro';
  x: number;
  color: string;
}[] = [
  { id: 'pixel-adventure', cabinetNo: 1, label: 'RACING SIMULATOR', machineType: 'racing', x: 1760, color: '#FF6FAD' },
  { id: 'bubble-shooter', cabinetNo: 2, label: 'BASKETBALL HOOPS', machineType: 'basketball', x: 1960, color: '#75BDF5' },
  { id: 'whack-a-mole', cabinetNo: 3, label: 'PLUSHIE CLAW', machineType: 'claw', x: 2160, color: '#CDBBFF' },
  { id: 'space-shooter', cabinetNo: 4, label: 'RETRO CABINET', machineType: 'retro', x: 2360, color: '#58C482' },
];

const CINEMA_COLLIDERS: RectCollider[] = [
  { id: 'ca-ticket-counter', label: 'Ticket Counter', x: 58, y: 492, w: 164, h: 62 },
  { id: 'ca-snack-bar', label: 'Luxury Snack Bar', x: 1218, y: 492, w: 320, h: 62 },
  { id: 'ca-arcade-wall', label: 'Arcade Cabinets', x: 1825, y: 492, w: 1090, h: 58 },
];

interface CinemaNpc {
  id: string;
  name: string;
  role: string;
  hair: string;
  outfit: string;
  skin: string;
  x: number;
  y: number;
  waypoints: { x: number; y: number }[];
  wpIdx: number;
  pause: number;
  seated?: boolean;
  greeting: string;
  actionTab?: CinemaHubTab;
  actionGame?: ArcadeGameKey;
  actionLabel?: string;
}

function makeInitialNpcs(): CinemaNpc[] {
  return [
    {
      id: 'cn-lucas',
      name: 'Lucas',
      role: 'Cinema Host',
      hair: '#4A3728',
      outfit: '#A8D8FF',
      skin: '#F5D2BA',
      x: 140,
      y: 472,
      waypoints: [{ x: 140, y: 472 }],
      wpIdx: 0,
      pause: 99,
      greeting: 'Welcome to Pastel Cinema & Arcade! Paste any YouTube link on our 4K screen, grab popcorn & recline ♡',
      actionTab: 'tickets',
      actionLabel: 'Open Ticket & Event Counter',
    },
    {
      id: 'cn-maya',
      name: 'Maya',
      role: 'Movie Friend',
      hair: '#3E2723',
      outfit: '#FF9FCB',
      skin: '#F3C7AA',
      x: 546,
      y: 698,
      waypoints: [{ x: 546, y: 698 }],
      wpIdx: 0,
      pause: 99,
      seated: true,
      greeting: 'I saved the middle row recliners for us! Dim the cinema lights with the remote once you pick a YouTube video!',
      actionTab: 'snacks',
      actionLabel: 'Order Caramel Popcorn & Drinks',
    },
    {
      id: 'cn-kabir',
      name: 'Kabir',
      role: 'Concession Chef',
      hair: '#222431',
      outfit: '#FFE082',
      skin: '#DFAC8B',
      x: 1380,
      y: 472,
      waypoints: [{ x: 1380, y: 472 }],
      wpIdx: 0,
      pause: 99,
      greeting: 'Fresh butter, caramel & cheese popcorn just popped! We also serve loaded nachos, milkshakes & iced coffee.',
      actionTab: 'snacks',
      actionLabel: 'Open Luxury Snack Bar',
    },
    {
      id: 'cn-zoya',
      name: 'Zoya',
      role: 'Arcade Challenger',
      hair: '#2B2240',
      outfit: '#CDBBFF',
      skin: '#F8D8C2',
      x: 2150,
      y: 622,
      waypoints: [
        { x: 1920, y: 616 },
        { x: 2340, y: 622 },
        { x: 2660, y: 620 },
      ],
      wpIdx: 0,
      pause: 3,
      greeting: 'All 4 flagship cabinets and our 10-game arcade collection are warmed up! Want a Tic-Tac-Toe AI or Local 2P duel?',
      actionTab: 'arcade',
      actionGame: 'tic-tac-toe',
      actionLabel: 'Challenge Zoya (AI / Local 2P)',
    },
  ];
}

export const CinemaArcadeWorld: React.FC<CinemaArcadeWorldProps> = ({ onExitToCity }) => {
  const { activePanel, setActivePanel, pushToast } = useApartment();
  const { appearance } = useCharacterState();
  const { snapApartmentPhoto } = usePersonal();
  const { collectCityItem, completeCityQuest } = useCity();
  const { logWorldActivity } = useWorld();
  const { shouldShowTouchControls, settings: mobileSettings } = useMobile();

  const [state, setState] = useState<CinemaArcadePersistedState>(() => loadCinemaArcadeState());

  // Live Cinema YouTube & Remote Controls state
  const [powerOn, setPowerOn] = useState(true);
  const [videoId, setVideoId] = useState<string | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [volume, setVolume] = useState(75);
  const [muted, setMuted] = useState(false);
  const [screenMode, setScreenMode] = useState<'standard' | 'wide' | 'imax'>('standard');
  const [cinemaLighting, setCinemaLighting] = useState<'bright' | 'dim' | 'movie-night'>('bright');
  const [seatLightsOn, setSeatLightsOn] = useState(true);
  const [playToggleCounter, setPlayToggleCounter] = useState(0);
  const [remoteOpen, setRemoteOpen] = useState(false);

  // Seating & Reclining
  const [activeSeat, setActiveSeat] = useState<CinemaSeatSpec | null>(null);
  const [reclined, setReclined] = useState(true);

  // Hub modal & NPC conversation
  const [hubModal, setHubModal] = useState<{ tab: CinemaHubTab; gameId?: ArcadeGameKey | null } | null>(null);
  const [activeNpc, setActiveNpc] = useState<CinemaNpc | null>(null);

  // Player Movement, Animation, Camera & NPCs
  const [playerX, setPlayerX] = useState(760);
  const [playerY, setPlayerY] = useState(808);
  const [playerFacing, setPlayerFacing] = useState<CharacterDirection>('back');
  const [playerAnim, setPlayerAnim] = useState<CharacterAnimState>('IDLE');
  const [playerFrame, setPlayerFrame] = useState(0);
  const [playerBlinking, setPlayerBlinking] = useState(false);
  const [transientAnim, setTransientAnim] = useState<CharacterAnimState | null>(null);
  const [npcs, setNpcs] = useState<CinemaNpc[]>(() => makeInitialNpcs());
  const [pulseTick, setPulseTick] = useState(0);

  const posRef = useRef({ x: 760, y: 808 });
  const targetRef = useRef<{ x: number; y: number } | null>(null);
  const keysRef = useRef<Set<NormalizedMoveKey>>(new Set());
  const shiftRef = useRef(false);
  const joyRef = useRef({ x: 0, y: 0 });
  const animCtrlRef = useRef(new CharacterAnimationController());

  const commitState = useCallback(
    (updater: (prev: CinemaArcadePersistedState) => CinemaArcadePersistedState) => {
      setState((prev) => {
        const updated = updater(prev);
        const { nextState, newlyUnlocked } = evaluateCinemaAchievements(updated);
        saveCinemaArcadeState(nextState);
        newlyUnlocked.forEach((a) => pushToast(a.badge, `Achievement Unlocked: ${a.title} ♡`));
        return nextState;
      });
    },
    [pushToast]
  );

  // Auto-dim lights gently when a YouTube video begins playing!
  useEffect(() => {
    if (isVideoPlaying && cinemaLighting === 'bright') {
      setCinemaLighting('movie-night');
    }
  }, [isVideoPlaying, cinemaLighting]);

  const handleSelectVideoId = useCallback(
    (id: string | null) => {
      setVideoId(id);
      if (id) {
        completeCityQuest('q-cinema');
        commitState((prev) => ({
          ...prev,
          moviesWatchedCount: prev.moviesWatchedCount + 1,
          rewardPoints: prev.rewardPoints + 15,
        }));
        logWorldActivity('Started YouTube screening inside Pastel Cinema 4K Private Screen 🎬');
      }
    },
    [commitState, completeCityQuest, logWorldActivity]
  );

  const stations = useMemo(
    () => [
      {
        id: 'ticket-counter',
        label: 'VIP Passes, Themes & Free Lounge Decor',
        x: 140,
        y: 580,
        radius: 130,
        onActivate: () => setHubModal({ tab: 'tickets' }),
      },
      {
        id: 'snack-bar',
        label: 'Luxury Cinema Snack Bar (13 Free Treats)',
        x: 1378,
        y: 580,
        radius: 150,
        onActivate: () => setHubModal({ tab: 'snacks' }),
      },
      ...ARCADE_CABINETS.map((cab) => ({
        id: `cab-${cab.id}`,
        label: `Play ${cab.label} (FREE)`,
        x: cab.x + 76,
        y: 580,
        radius: 105,
        onActivate: () => setHubModal({ tab: 'arcade', gameId: cab.id }),
      })),
      {
        id: 'pinball-machine',
        label: 'Play Neon Pinball & Falling Blocks (FREE)',
        x: 2635,
        y: 580,
        radius: 110,
        onActivate: () => setHubModal({ tab: 'arcade', gameId: 'tetris' }),
      },
      {
        id: 'air-hockey-table',
        label: 'Play Air Hockey & Local 2P Console Lounge (FREE)',
        x: 2040,
        y: 720,
        radius: 135,
        onActivate: () => setHubModal({ tab: 'arcade', gameId: 'tic-tac-toe' }),
      },
      {
        id: 'dance-rhythm-pad',
        label: 'Play Dance Rhythm Pad Challenge (FREE)',
        x: 2470,
        y: 720,
        radius: 120,
        onActivate: () => setHubModal({ tab: 'arcade', gameId: 'memory-reflex' }),
      },
      {
        id: 'arcade-collection',
        label: '10-Game Arcade Collection Kiosk',
        x: 2700,
        y: 580,
        radius: 120,
        onActivate: () => setHubModal({ tab: 'arcade', gameId: null }),
      },
      {
        id: 'photo-booth',
        label: 'Cinema Photo Booth · Save to iPhone 15',
        x: 2945,
        y: 580,
        radius: 125,
        onActivate: () => setHubModal({ tab: 'photobooth' }),
      },
      {
        id: 'prize-counter',
        label: 'Prize Counter & Local Leaderboard',
        x: 2820,
        y: 748,
        radius: 135,
        onActivate: () => setHubModal({ tab: 'leaderboard' }),
      },
    ],
    []
  );

  const nearestStation = useMemo(() => {
    let best: (typeof stations)[number] | null = null;
    let bestDist = Infinity;
    for (const s of stations) {
      const d = Math.hypot(playerX - s.x, playerY - s.y);
      if (d <= s.radius && d < bestDist) {
        best = s;
        bestDist = d;
      }
    }
    return best;
  }, [playerX, playerY, stations]);

  const nearestSeat = useMemo(() => {
    let best: CinemaSeatSpec | null = null;
    let bestDist = Infinity;
    for (const seat of CINEMA_SEATS) {
      if (seat.id === 'seat-B2') continue; // Occupied by friend Maya
      const d = Math.hypot(playerX - seat.x, playerY - seat.y);
      if (d <= 68 && d < bestDist) {
        best = seat;
        bestDist = d;
      }
    }
    return best;
  }, [playerX, playerY]);

  const sitInSeat = useCallback(
    (seat: CinemaSeatSpec) => {
      posRef.current = { x: seat.x, y: seat.y };
      setPlayerX(seat.x);
      setPlayerY(seat.y);
      setPlayerFacing('back');
      setActiveSeat(seat);
      setReclined(true);
      targetRef.current = null;
      pushToast('🛋️', `Seated & reclined in Row ${seat.row} Seat ${seat.num}! Enjoy the 4K screen ♡`);
    },
    [pushToast]
  );

  const standUp = useCallback(() => {
    if (!activeSeat) return;
    posRef.current = { x: activeSeat.x, y: Math.min(840, activeSeat.y + 52) };
    setPlayerX(posRef.current.x);
    setPlayerY(posRef.current.y);
    setActiveSeat(null);
  }, [activeSeat]);

  // Keyboard Listeners (disabled whenever Hub Modal / Arcade game is open!)
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.key === 'Escape') {
          setHubModal(null);
          setActiveNpc(null);
          setRemoteOpen(false);
        }
        return;
      }
      if (e.key === 'Escape') {
        if (hubModal || activeNpc || remoteOpen) {
          setHubModal(null);
          setActiveNpc(null);
          setRemoteOpen(false);
        } else {
          onExitToCity();
        }
        return;
      }
      if (hubModal !== null) return;

      if (e.key === 'Shift') shiftRef.current = true;
      const norm = normalizeMovementKey(e);
      if (norm) {
        releaseTrappedFocus();
        if (activeSeat) setActiveSeat(null);
        keysRef.current.add(norm);
        targetRef.current = null;
        e.preventDefault();
        return;
      }
      if (e.key === 'e' || e.key === 'E' || e.key === ' ') {
        e.preventDefault();
        if (activeSeat) {
          standUp();
        } else if (nearestStation) {
          nearestStation.onActivate();
        } else if (nearestSeat) {
          sitInSeat(nearestSeat);
        }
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
  }, [hubModal, activeNpc, remoteOpen, onExitToCity, activeSeat, nearestStation, nearestSeat, sitInSeat, standUp]);

  // Game Loop
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dtSec = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPulseTick((t) => t + dtSec * 2.2);

      if (hubModal === null) {
        if (activeSeat) {
          const desired: CharacterAnimState = transientAnim ?? (reclined ? 'RECLINING' : 'SITTING');
          const out = animCtrlRef.current.update(dtSec * 1000, desired);
          setPlayerAnim(desired);
          setPlayerFrame(out.frame);
          setPlayerBlinking(out.blinking);
        } else {
          let vx = joyRef.current.x;
          let vy = joyRef.current.y;
          const k = keysRef.current;
          if (k.has('left')) vx -= 1;
          if (k.has('right')) vx += 1;
          if (k.has('up')) vy -= 1;
          if (k.has('down')) vy += 1;

          if (vx === 0 && vy === 0 && targetRef.current) {
            const dxT = targetRef.current.x - posRef.current.x;
            const dyT = targetRef.current.y - posRef.current.y;
            const d = Math.hypot(dxT, dyT);
            if (d > 10) {
              vx = dxT / d;
              vy = dyT / d;
            } else {
              targetRef.current = null;
            }
          }

          const move = computeCharacterMovement(
            { vx, vy, running: shiftRef.current, customSpeed: WALK_SPEED_WORLD * 1.08 },
            dtSec
          );
          if (move.moving) {
            const res = resolveCharacterCollision(
              posRef.current.x,
              posRef.current.y,
              move.dx,
              move.dy,
              FLOOR_BOUNDS,
              CINEMA_COLLIDERS,
              APARTMENT_FOOT_SPEC
            );
            posRef.current = { x: res.x, y: res.y };
            setPlayerX(res.x);
            setPlayerY(res.y);
            if (move.direction) setPlayerFacing(move.direction);
          }
          const desired: CharacterAnimState = move.moving ? move.animState : transientAnim ?? 'IDLE';
          const out = animCtrlRef.current.update(dtSec * 1000, desired);
          setPlayerAnim(desired);
          setPlayerFrame(out.frame);
          setPlayerBlinking(out.blinking);
        }

        // Step walking Arcade NPCs
        setNpcs((prev) =>
          prev.map((npc) => {
            if (npc.waypoints.length <= 1) return npc;
            if (npc.pause > 0) return { ...npc, pause: Math.max(0, npc.pause - dtSec) };
            const tgt = npc.waypoints[npc.wpIdx];
            const dx = tgt.x - npc.x;
            const dy = tgt.y - npc.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 8) return { ...npc, wpIdx: (npc.wpIdx + 1) % npc.waypoints.length, pause: 3 };
            const sp = 64 * dtSec;
            return { ...npc, x: npc.x + (dx / dist) * sp, y: npc.y + (dy / dist) * sp };
          })
        );
      }

      raf = window.requestAnimationFrame(frame);
    };
    raf = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(raf);
  }, [hubModal, activeSeat, reclined, transientAnim]);

  const viewportW = useFullViewportWidth(WORLD_H, WORLD_W);
  const cameraX = Math.max(0, Math.min(WORLD_W - viewportW, playerX - viewportW * 0.5));

  // Handlers for Hub actions
  const handleRecordGameScore = useCallback(
    (gameId: ArcadeGameKey, score: number) => {
      const def = ARCADE_CATALOG.find((g) => g.id === gameId);
      if (!def) return;
      commitState((prev) => {
        const prevBest = prev.highScores[gameId] ?? 0;
        const isNewBest = score > prevBest;
        const nextLeaderboard = [
          {
            id: `lb-${Date.now()}`,
            gameId,
            gameTitle: def.title,
            playerName: 'Sriya',
            score,
            dateISO: new Date().toISOString(),
          },
          ...prev.leaderboard,
        ]
          .sort((a, b) => b.score - a.score)
          .slice(0, 40);
        return {
          ...prev,
          gamesPlayed: prev.gamesPlayed + 1,
          highScores: isNewBest ? { ...prev.highScores, [gameId]: score } : prev.highScores,
          leaderboard: nextLeaderboard,
        };
      });
      pushToast('🕹️', `${def.title} complete! Scored ${score} pts ♡`);
    },
    [commitState, pushToast]
  );

  const handleConfirmSnackOrder = (
    items: { snack: CinemaSnackDef; qty: number }[]
  ): boolean => {
    if (items.length === 0) return false;
    const receiptNo = `PC-${String(Math.floor(10000 + Math.random() * 89999))}`;
    const summary = items.map((i) => `${i.qty}× ${i.snack.name}`).join(', ');
    const itemCount = items.reduce((s, i) => s + i.qty, 0);
    commitState((prev) => {
      const nextSnacks = [...prev.ownedSnacks];
      for (const entry of items) {
        const idx = nextSnacks.findIndex((x) => x.snackId === entry.snack.id);
        if (idx >= 0) nextSnacks[idx] = { ...nextSnacks[idx], qty: nextSnacks[idx].qty + entry.qty };
        else {
          nextSnacks.unshift({
            id: `os-${Date.now()}-${entry.snack.id}`,
            snackId: entry.snack.id,
            name: entry.snack.name,
            qty: entry.qty,
            isDrink: entry.snack.isDrink,
          });
        }
      }
      const rec: CinemaPurchaseRecord = {
        id: `cr-${Date.now()}`,
        receiptNo,
        dateISO: new Date().toISOString(),
        summary,
        itemCount,
        totalCoins: 0,
        balanceAfter: 0,
      };
      return {
        ...prev,
        ownedSnacks: nextSnacks,
        purchaseHistory: [rec, ...prev.purchaseHistory],
      };
    });
    collectCityItem(summary, 'Pastel Cinema Snack Bar');
    pushToast('🍿', `Collected ${summary} FREE (${receiptNo}) — enjoy in your reclining seat ♡`);
    return true;
  };

  const handleEatSnack = (snackId: string) => {
    const found = state.ownedSnacks.find((s) => s.snackId === snackId);
    if (!found) return;
    commitState((prev) => ({
      ...prev,
      ownedSnacks: prev.ownedSnacks
        .map((s) => (s.snackId === snackId ? { ...s, qty: s.qty - 1 } : s))
        .filter((s) => s.qty > 0),
    }));
    const anim: CharacterAnimState = found.isDrink ? 'DRINKING' : 'EATING_POPCORN';
    setTransientAnim(anim);
    window.setTimeout(() => setTransientAnim((c) => (c === anim ? null : c)), 2200);
    pushToast(found.isDrink ? '🥤' : '🍿', `Enjoying ${found.name} while watching the cinema screen ♡`);
  };

  const handleBuyTicket = (ticket: CinemaTicketDef): boolean => {
    const receiptNo = `PC-${String(Math.floor(10000 + Math.random() * 89999))}`;
    commitState((prev) => {
      const rec: CinemaPurchaseRecord = {
        id: `cr-${Date.now()}`,
        receiptNo,
        dateISO: new Date().toISOString(),
        summary: ticket.name,
        itemCount: 1,
        totalCoins: 0,
        balanceAfter: 0,
      };
      return {
        ...prev,
        activeEventTheme: ticket.grantsEvent ?? prev.activeEventTheme,
        ownedTickets: [
          { id: `ot-${Date.now()}`, ticketId: ticket.id, name: ticket.name, purchasedAt: new Date().toISOString() },
          ...prev.ownedTickets,
        ],
        purchaseHistory: [rec, ...prev.purchaseHistory],
      };
    });
    pushToast('🎟️', `Claimed ${ticket.name} FREE (${receiptNo}) ♡`);
    return true;
  };

  // Screen overlay rectangle mapped directly onto the Cinema Screen in the SVG world!
  const screenWorldX = 248;
  const screenWorldY = 104;
  const screenWorldW = screenMode === 'imax' ? 920 : screenMode === 'wide' ? 880 : 840;
  const screenWorldH = screenMode === 'imax' ? 378 : 352;
  const screenLeftPct = ((screenWorldX - cameraX) / viewportW) * 100;
  const screenWidthPct = (screenWorldW / viewportW) * 100;
  const screenTopPct = (screenWorldY / WORLD_H) * 100;
  const screenHeightPct = (screenWorldH / WORLD_H) * 100;
  const screenVisible = screenWorldX + screenWorldW > cameraX - 80 && screenWorldX < cameraX + viewportW + 80;

  const dimOpacity =
    cinemaLighting === 'movie-night' ? 0.42 : cinemaLighting === 'dim' ? 0.24 : 0;

  const hasNeonCrown = state.unlockedDecorIds.includes('dec-neon-crown');
  const hasStarCurtain = state.unlockedDecorIds.includes('dec-star-curtain');
  const hasVipCarpet = state.unlockedDecorIds.includes('dec-sakura-carpet');

  const depthEntities = [
    ...npcs.map((npc) => ({
      key: npc.id,
      y: npc.y,
      render: () => (
        <g key={npc.id} transform={`translate(${npc.x}, ${npc.y})`} className="cursor-pointer" onClick={() => setActiveNpc(npc)}>
          <ellipse cx={0} cy={4} rx={20} ry={7} fill="#090D1F" opacity="0.35" />
          <rect x={-15} y={-48} width={30} height={40} rx={8} fill={npc.outfit} stroke="#1B2142" strokeWidth="2" />
          <circle cx={0} cy={-64} r={16} fill={npc.hair} stroke="#1B2142" strokeWidth="2" />
          <rect x={-11} y={-70} width={22} height={20} rx={7} fill={npc.skin} />
          <circle cx={-4.5} cy={-61} r={2} fill="#1B2142" />
          <circle cx={4.5} cy={-61} r={2} fill="#1B2142" />
          <rect x={-30} y={-100} width={60} height={15} rx={6} fill="#1B2246" stroke="#DFC088" strokeWidth="1.2" />
          <text x={0} y={-90} textAnchor="middle" fill="#FFE6F2" fontFamily="'Silkscreen', monospace" fontSize="6.5">
            {npc.name.toUpperCase()}
          </text>
        </g>
      ),
    })),
    {
      key: 'player-sriya',
      y: playerY,
      render: () => (
        <CharacterSpriteSvg
          key="player-sriya"
          x={playerX}
          y={playerY}
          appearance={appearance}
          animState={playerAnim}
          direction={playerFacing}
          frame={playerFrame}
          blinking={playerBlinking}
          scale={3}
        />
      ),
    },
  ].sort((a, b) => a.y - b.y);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#131834] select-none text-white">
      {/* Top Luxury Cinema & Arcade HUD */}
      <div className="fixed top-2.5 left-2.5 right-2.5 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 bg-[#1A2146]/95 backdrop-blur-md px-3 py-1.5 rounded-2xl border-2 border-[#DFC088] shadow-xl">
          <button
            type="button"
            onClick={onExitToCity}
            className="px-2.5 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[8.5px] flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> BACK TO CITY
          </button>
          <div>
            <p className="font-pixel text-[10px] text-[#FFE6F2] leading-tight">🎬 LUXURY CINEMA &amp; ARCADE LOUNGE</p>
            <p className="text-[10px] text-[#B8C2EA] leading-tight">
              4K YouTube Theatre · 14 Playable Games · 100% Free
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-[#1A2146]/95 backdrop-blur-md px-2.5 py-1.5 rounded-2xl border-2 border-[#DFC088] shadow-xl">
          <button type="button" onClick={() => setRemoteOpen((v) => !v)} className="px-2.5 py-1.5 rounded-xl bg-[#CDBBFF] text-[#1D234A] font-pixel text-[8px] flex items-center gap-1">
            <Sliders className="w-3.5 h-3.5" /> Remote &amp; Lights
          </button>
          <button type="button" onClick={() => setHubModal({ tab: 'arcade', gameId: null })} className="px-2.5 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[8px] flex items-center gap-1">
            <Gamepad2 className="w-3.5 h-3.5" /> 14 Games
          </button>
          <button type="button" onClick={() => setHubModal({ tab: 'snacks' })} className="px-2.5 py-1.5 rounded-xl bg-[#FFE082] text-[#263052] font-pixel text-[8px] flex items-center gap-1">
            <Popcorn className="w-3.5 h-3.5" /> Snack Bar
          </button>
          <button type="button" onClick={() => setHubModal({ tab: 'tickets' })} className="px-2.5 py-1.5 rounded-xl bg-[#75BDF5] text-[#151D3D] font-pixel text-[8px] flex items-center gap-1">
            <Ticket className="w-3.5 h-3.5" /> Tickets
          </button>
          <button type="button" onClick={() => setHubModal({ tab: 'leaderboard' })} className="px-2.5 py-1.5 rounded-xl bg-[#273162] border border-[#DFC088] text-[#FFE082] font-pixel text-[8px] flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" /> Scores
          </button>
          <button type="button" onClick={() => setHubModal({ tab: 'photobooth' })} className="px-2.5 py-1.5 rounded-xl bg-[#58C482] text-white font-pixel text-[8px] flex items-center gap-1">
            <Camera className="w-3.5 h-3.5" /> Photo
          </button>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            title={muted ? 'Unmute Cinema Audio' : 'Mute Cinema Audio'}
            aria-label={muted ? 'Unmute Cinema Audio' : 'Mute Cinema Audio'}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-[#FFE6F2]"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 text-[#FF85B8]" /> : <Volume2 className="w-3.5 h-3.5 text-[#7CE0B8]" />}
          </button>
          <button
            type="button"
            onClick={onExitToCity}
            title="Close Cinema Arcade"
            aria-label="Close Cinema Arcade"
            className="p-1.5 rounded-xl bg-rose-500/80 hover:bg-rose-500 text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Panoramic Grand Luxury Cinema & Arcade SVG World */}
      <svg
        viewBox={`${cameraX} 0 ${viewportW} ${WORLD_H}`}
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block pixel-crisp"
      >
        <defs>
          <pattern id="cinemaCarpet" width="64" height="64" patternUnits="userSpaceOnUse">
            <rect width="64" height="64" fill="#1F244C" />
            <rect x="4" y="4" width="24" height="24" rx="4" fill="#292F61" opacity="0.7" />
            <circle cx="48" cy="48" r="5" fill="#FF85B8" opacity="0.22" />
            <circle cx="16" cy="48" r="3" fill="#DFC088" opacity="0.25" />
          </pattern>
        </defs>

        {/* Deep Navy & Champagne Decorative Wall */}
        <rect x="0" y="0" width={WORLD_W} height="558" fill="#161C3D" />
        {/* Glowing Wall LED Strips */}
        <rect x="0" y="64" width={WORLD_W} height="6" fill={state.activeEventTheme === 'birthday-party' ? '#FFE082' : '#FF85B8'} opacity="0.82" />
        <rect x="0" y="544" width={WORLD_W} height="8" fill="#CDBBFF" opacity="0.78" />

        {/* Decorative Wall Acoustic Panels & Movie Poster Frames */}
        {[128, 1188, 1600, 1720].map((px, i) => (
          <g key={px}>
            <rect x={px} y="164" width="84" height="122" rx="10" fill="#232A59" stroke="#DFC088" strokeWidth="3" />
            <rect x={px + 10} y="176" width="64" height="74" rx="6" fill={['#FF9FCB', '#A8D8FF', '#CDBBFF', '#FFE082'][i]} opacity="0.8" />
            <text x={px + 42} y="272" textAnchor="middle" fill="#FFE6F2" fontFamily="'Silkscreen', monospace" fontSize="6">
              {['SAKURA', 'STARLIGHT', 'PIXEL', 'MIDNIGHT'][i]}
            </text>
          </g>
        ))}

        {/* Ceiling Spotlights */}
        {[240, 680, 1120, 1560, 2000, 2440, 2880].map((sx) => (
          <g key={sx}>
            <rect x={sx - 20} y="18" width="40" height="12" rx="4" fill="#DFC088" />
            <polygon points={`${sx - 14},30 ${sx + 14},30 ${sx + 80},558 ${sx - 80},558`} fill="#FFE8B8" opacity={cinemaLighting === 'bright' ? 0.09 : 0.03} />
          </g>
        ))}

        {/* Illuminated Signage */}
        <rect x="470" y="24" width="400" height="44" rx="14" fill="#232A58" stroke="#DFC088" strokeWidth="3" />
        <text x="670" y="51" textAnchor="middle" fill="#FFE6F2" fontFamily="'Silkscreen', monospace" fontSize="13">
          ★ PASTEL 4K PRIVATE CINEMA ★
        </text>
        <rect x="2080" y="24" width="420" height="44" rx="14" fill="#232A58" stroke="#FF85B8" strokeWidth="3" />
        <text x="2290" y="51" textAnchor="middle" fill="#A8D8FF" fontFamily="'Silkscreen', monospace" fontSize="13">
          🕹️ NEON PASTEL ARCADE WING 🕹️
        </text>

        {/* Unlockable Decorations when unlocked */}
        {hasNeonCrown && (
          <text x="2290" y="102" textAnchor="middle" fill="#FF85B8" fontFamily="'Silkscreen', monospace" fontSize="14">
            👑 VIP ARCADE CHAMPION CROWN 👑
          </text>
        )}
        {hasStarCurtain && (
          <g>
            {[232, 1110].map((cx) => (
              <rect key={cx} x={cx} y="98" width="20" height="378" rx="8" fill="#FFE082" opacity="0.55" />
            ))}
          </g>
        )}

        {/* Screen Wall Backdrop Frame (Live YouTube Player sits directly on top of this frame!) */}
        <rect x={screenWorldX - 18} y={screenWorldY - 14} width={screenWorldW + 36} height={screenWorldH + 28} rx="20" fill="#0B0F24" stroke="#DFC088" strokeWidth="4" />
        {isVideoPlaying && (
          <rect
            x={screenWorldX - 36}
            y={screenWorldY - 26}
            width={screenWorldW + 72}
            height={screenWorldH + 52}
            rx="28"
            fill="#CDBBFF"
            opacity={0.14 + Math.sin(pulseTick) * 0.04}
          />
        )}

        {/* Soft Carpeted Cinema & Arcade Floor */}
        <rect
          x="0"
          y="558"
          width={WORLD_W}
          height={WORLD_H - 558}
          fill="url(#cinemaCarpet)"
          style={{ cursor: 'pointer' }}
          onClick={(e) => {
            const svg = e.currentTarget.ownerSVGElement;
            if (!svg) return;
            const rect = svg.getBoundingClientRect();
            const wx = cameraX + ((e.clientX - rect.left) / rect.width) * viewportW;
            const wy = ((e.clientY - rect.top) / rect.height) * WORLD_H;
            if (activeSeat) setActiveSeat(null);
            targetRef.current = {
              x: Math.max(FLOOR_BOUNDS.minX, Math.min(FLOOR_BOUNDS.maxX, wx)),
              y: Math.max(FLOOR_BOUNDS.minY, Math.min(FLOOR_BOUNDS.maxY, wy)),
            };
          }}
        />

        {/* VIP Sakura Carpet if unlocked */}
        {hasVipCarpet && (
          <rect x="260" y="792" width="2680" height="44" rx="14" fill="#FF6FAD" opacity="0.35" stroke="#DFC088" strokeWidth="2" pointerEvents="none" />
        )}

        {/* Ticket Counter (Far Left) */}
        <g className="cursor-pointer" onClick={() => setHubModal({ tab: 'tickets' })}>
          <rect x="58" y="454" width="164" height="100" rx="12" fill="#2A3163" stroke="#DFC088" strokeWidth="3" />
          <rect x="70" y="470" width="140" height="24" rx="6" fill="#FF6FAD" />
          <text x="140" y="486" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="7.5">
            🎟️ TICKET COUNTER
          </text>
        </g>

        {/* Luxury Cinema Snack Bar (Between Theatre & Arcade) */}
        <g className="cursor-pointer" onClick={() => setHubModal({ tab: 'snacks' })}>
          <rect x="1218" y="440" width="320" height="114" rx="14" fill="#2A3163" stroke="#DFC088" strokeWidth="3" />
          <rect x="1236" y="454" width="284" height="26" rx="8" fill="#FFE082" />
          <text x="1378" y="471" textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="8">
            🍿 LUXURY SNACK &amp; POPCORN BAR
          </text>
          {[1260, 1320, 1380, 1440, 1495].map((sx, i) => (
            <rect key={sx} x={sx} y="492" width="34" height="42" rx="6" fill={['#FFE082', '#E8A857', '#FF9FCB', '#8CCBFF', '#CDBBFF'][i]} stroke="#1B2142" strokeWidth="1.5" />
          ))}
        </g>

        {/* LUXURY PRIVATE ARCADE LOUNGE MACHINES (Racing Sim, Basketball, Claw Plushies, Retro Cabinet, Pinball, Air Hockey, Dance Pad, Console Sofa!) */}
        {/* 1. RACING SIMULATOR MACHINE (Steering Wheel + Bucket Seat + Neon Racetrack Screen) */}
        <g className="cursor-pointer" onClick={() => setHubModal({ tab: 'arcade', gameId: 'pixel-adventure' })}>
          <rect x="1752" y="324" width="164" height="230" rx="16" fill="#232A5A" stroke="#FF6FAD" strokeWidth="3.5" />
          <rect x="1768" y="336" width="132" height="22" rx="6" fill="#FF6FAD" />
          <text x="1834" y="351" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="6.8">
            🏎️ RACING SIMULATOR
          </text>
          {/* Curved Racetrack Screen */}
          <rect x="1770" y="366" width="128" height="72" rx="8" fill="#0E142E" stroke="#A8D8FF" strokeWidth="2" />
          <polygon points="1814,436 1854,436 1842,390 1826,390" fill="#3A437A" />
          <line x1="1834" y1="394" x2="1834" y2="432" stroke="#FFE082" strokeWidth="2" strokeDasharray="5 4" />
          <rect x={1822 + Math.sin(pulseTick) * 14} y="414" width="24" height="13" rx="4" fill="#FF6FAD" stroke="#FFFDF9" strokeWidth="1.2" />
          {/* Steering Wheel & Pedals Dashboard */}
          <rect x="1776" y="446" width="116" height="34" rx="8" fill="#181F44" stroke="#DFC088" strokeWidth="1.8" />
          <circle cx="1834" cy="462" r="13" fill="none" stroke="#FF9FCB" strokeWidth="3.5" />
          <circle cx="1834" cy="462" r="4" fill="#DFC088" />
          {/* Bucket Racing Seat */}
          <rect x="1798" y="488" width="72" height="54" rx="14" fill="#FF85B8" stroke="#DFC088" strokeWidth="2.2" />
          <rect x="1810" y="496" width="48" height="24" rx="7" fill="#FFD4E7" />
        </g>

        {/* 2. BASKETBALL ARCADE SHOOTING MACHINE (Backboard, Hoop, Net & Basketballs) */}
        <g className="cursor-pointer" onClick={() => setHubModal({ tab: 'arcade', gameId: 'bubble-shooter' })}>
          <rect x="1952" y="294" width="164" height="260" rx="16" fill="#202854" stroke="#75BDF5" strokeWidth="3.5" />
          <rect x="1966" y="306" width="136" height="22" rx="6" fill="#75BDF5" />
          <text x="2034" y="321" textAnchor="middle" fill="#151D3D" fontFamily="'Silkscreen', monospace" fontSize="6.8">
            🏀 BASKETBALL ARCADE
          </text>
          {/* Digital Scoreboard & Backboard */}
          <rect x="1992" y="336" width="84" height="20" rx="4" fill="#0B0F24" stroke="#FFE082" strokeWidth="1.5" />
          <text x="2034" y="350" textAnchor="middle" fill="#FF85B8" fontFamily="'Silkscreen', monospace" fontSize="8">
            88 : 00
          </text>
          <rect x="1984" y="362" width="100" height="62" rx="6" fill="#FFFDF9" stroke="#FF6FAD" strokeWidth="2.4" />
          <rect x="2016" y="384" width="36" height="24" rx="2" fill="none" stroke="#FF6FAD" strokeWidth="2" />
          {/* Rim & Net */}
          <ellipse cx="2034" cy="410" rx="20" ry="5" fill="none" stroke="#FF8A3D" strokeWidth="3.2" />
          <polygon points="2016,412 2052,412 2046,438 2022,438" fill="#FFFDF9" opacity="0.55" stroke="#A8D8FF" strokeWidth="1.2" />
          {/* Ball Return Ramp with 3 Basketballs */}
          <rect x="1968" y="454" width="132" height="86" rx="10" fill="#171D3E" stroke="#75BDF5" strokeWidth="2" />
          {[1996, 2034, 2072].map((bx) => (
            <g key={bx}>
              <circle cx={bx} cy="496" r="14" fill="#FF8A3D" stroke="#263052" strokeWidth="1.5" />
              <line x1={bx - 13} y1="496" x2={bx + 13} y2="496" stroke="#263052" strokeWidth="1.2" />
              <line x1={bx} y1="482" x2={bx} y2="510" stroke="#263052" strokeWidth="1.2" />
            </g>
          ))}
        </g>

        {/* 3. PASTEL CLAW MACHINE (Glass Case with Visible Pastel Plushies + Descending Claw!) */}
        <g className="cursor-pointer" onClick={() => setHubModal({ tab: 'arcade', gameId: 'whack-a-mole' })}>
          <rect x="2152" y="308" width="164" height="246" rx="16" fill="#2D265A" stroke="#CDBBFF" strokeWidth="3.5" />
          <rect x="2166" y="320" width="136" height="22" rx="6" fill="#FF9FCB" />
          <text x="2234" y="335" textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="6.8">
            🧸 PLUSHIE CLAW
          </text>
          {/* Glass Showcase Window */}
          <rect x="2168" y="350" width="132" height="122" rx="8" fill="#E6F5FF" opacity="0.92" stroke="#DFC088" strokeWidth="2.2" />
          {/* Animated Descending Metal Claw */}
          <line x1={2234 + Math.sin(pulseTick) * 26} y1="352" x2={2234 + Math.sin(pulseTick) * 26} y2="394" stroke="#6E789C" strokeWidth="2.5" />
          <path d={`M ${2222 + Math.sin(pulseTick) * 26} 406 L ${2234 + Math.sin(pulseTick) * 26} 392 L ${2246 + Math.sin(pulseTick) * 26} 406`} fill="none" stroke="#263052" strokeWidth="2.5" />
          {/* Cute Pastel Plushie Bunnies & Bears inside Glass */}
          {[
            { cx: 2194, col: '#FFB3D9' },
            { cx: 2234, col: '#FFE082' },
            { cx: 2274, col: '#A8D8FF' },
          ].map((pl) => (
            <g key={pl.cx}>
              <circle cx={pl.cx - 6} cy="436" r="5" fill={pl.col} stroke="#263052" strokeWidth="1.2" />
              <circle cx={pl.cx + 6} cy="436" r="5" fill={pl.col} stroke="#263052" strokeWidth="1.2" />
              <circle cx={pl.cx} cy="450" r="14" fill={pl.col} stroke="#263052" strokeWidth="1.4" />
              <circle cx={pl.cx - 4} cy="448" r="1.8" fill="#263052" />
              <circle cx={pl.cx + 4} cy="448" r="1.8" fill="#263052" />
            </g>
          ))}
          {/* Controls & Prize Chute */}
          <rect x="2170" y="482" width="128" height="24" rx="6" fill="#1C224A" />
          <circle cx="2200" cy="494" r="6" fill="#FF6FAD" />
          <circle cx="2254" cy="494" r="6" fill="#FFE082" />
          <rect x="2186" y="514" width="44" height="28" rx="6" fill="#121633" stroke="#CDBBFF" strokeWidth="1.6" />
        </g>

        {/* 4. CLASSIC RETRO ARCADE CABINET (Space Shooter / Match-3 / Snake) */}
        <g className="cursor-pointer" onClick={() => setHubModal({ tab: 'arcade', gameId: 'space-shooter' })}>
          <rect x="2352" y="318" width="156" height="236" rx="14" fill="#252C5C" stroke="#58C482" strokeWidth="3.5" />
          <rect x="2366" y="330" width="128" height="24" rx="6" fill="#58C482" />
          <text x="2430" y="346" textAnchor="middle" fill="#161C3D" fontFamily="'Silkscreen', monospace" fontSize="6.8">
            🚀 RETRO ARCADE
          </text>
          <rect x="2370" y="364" width="120" height="82" rx="8" fill="#0E142E" stroke="#8EEBC6" strokeWidth="2" />
          {/* Spaceship & Pixel Invaders on Screen */}
          <polygon points={`${2430 + Math.sin(pulseTick) * 24},422 ${2420 + Math.sin(pulseTick) * 24},436 ${2440 + Math.sin(pulseTick) * 24},436`} fill="#75BDF5" />
          {[2392, 2418, 2444, 2468].map((ix) => (
            <rect key={ix} x={ix} y="378" width="12" height="10" rx="2" fill="#FF85B8" />
          ))}
          <rect x="2370" y="458" width="120" height="26" rx="6" fill="#1B2246" />
          <circle cx="2398" cy="471" r="6" fill="#FF6FAD" />
          <circle cx="2442" cy="471" r="5" fill="#FFE082" />
          <circle cx="2462" cy="471" r="5" fill="#8EEBC6" />
          <text x="2430" y="534" textAnchor="middle" fill="#FFE6F2" fontFamily="'Silkscreen', monospace" fontSize="6.5">
            SPACE · SNAKE · FREE
          </text>
        </g>

        {/* 5. NEON PINBALL MACHINE (Backglass Scoreboard + Angled Glass Bumper Table) */}
        <g className="cursor-pointer" onClick={() => setHubModal({ tab: 'arcade', gameId: 'tetris' })}>
          <rect x="2550" y="316" width="170" height="238" rx="14" fill="#2A275C" stroke="#FFE082" strokeWidth="3.5" />
          <rect x="2564" y="328" width="142" height="58" rx="8" fill="#171B3E" stroke="#FF85B8" strokeWidth="2" />
          <text x="2635" y="352" textAnchor="middle" fill="#FFE082" fontFamily="'Silkscreen', monospace" fontSize="8">
            ⚡ PINBALL
          </text>
          <text x="2635" y="372" textAnchor="middle" fill="#A8D8FF" fontFamily="'Silkscreen', monospace" fontSize="6.5">
            14 FREE GAMES
          </text>
          {/* Pinball Playfield with Glowing Bumpers & Flippers */}
          <polygon points="2568,396 2702,396 2712,516 2558,516" fill="#1C2452" stroke="#DFC088" strokeWidth="2.4" />
          <circle cx="2610" cy="428" r="11" fill="#FF6FAD" stroke="#FFFDF9" strokeWidth="1.8" />
          <circle cx="2660" cy="428" r="11" fill="#75BDF5" stroke="#FFFDF9" strokeWidth="1.8" />
          <circle cx="2635" cy="454" r="12" fill="#FFE082" stroke="#FFFDF9" strokeWidth="1.8" />
          <line x1="2594" y1="494" x2="2624" y2="504" stroke="#FF9FCB" strokeWidth="5" strokeLinecap="round" />
          <line x1="2676" y1="494" x2="2646" y2="504" stroke="#FF9FCB" strokeWidth="5" strokeLinecap="round" />
        </g>

        {/* 6. Cinema Photo Booth */}
        <g className="cursor-pointer" onClick={() => setHubModal({ tab: 'photobooth' })}>
          <rect x="2855" y="330" width="180" height="224" rx="16" fill="#32285F" stroke="#FF9FCB" strokeWidth="3.5" />
          <rect x="2872" y="346" width="146" height="26" rx="8" fill="#FF6FAD" />
          <text x="2945" y="363" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="7.5">
            📸 PHOTO BOOTH
          </text>
          <rect x="2886" y="388" width="118" height="148" rx="10" fill="#181D3F" stroke="#DFC088" strokeWidth="2" />
          <text x="2945" y="472" textAnchor="middle" fontSize="36">✨</text>
        </g>

        {/* FOREGROUND LUXURY ARCADE LOUNGE: Air Hockey Table + Dance Rhythm Pad + Gaming Sofas & Plants */}
        {/* 7. Glowing Neon Air Hockey Table */}
        <g className="cursor-pointer" onClick={() => setHubModal({ tab: 'arcade', gameId: 'tic-tac-toe' })}>
          <rect x="1900" y="684" width="280" height="100" rx="18" fill="#1E2754" stroke="#75BDF5" strokeWidth="3.5" />
          <rect x="1918" y="698" width="244" height="72" rx="12" fill="#DDF3FF" stroke="#FF85B8" strokeWidth="2.5" />
          <line x1="2040" y1="698" x2="2040" y2="770" stroke="#FF6FAD" strokeWidth="2.5" />
          <circle cx="2040" cy="734" r="18" fill="none" stroke="#75BDF5" strokeWidth="2.5" />
          {/* Mallets & Puck */}
          <circle cx="1952" cy="734" r="11" fill="#FF6FAD" stroke="#263052" strokeWidth="1.8" />
          <circle cx="2128" cy="734" r="11" fill="#75BDF5" stroke="#263052" strokeWidth="1.8" />
          <circle cx={2040 + Math.sin(pulseTick * 2) * 32} cy="734" r="6" fill="#263052" />
          <text x="2040" y="802" textAnchor="middle" fill="#A8D8FF" fontFamily="'Silkscreen', monospace" fontSize="7">
            🏒 AIR HOCKEY &amp; 2P CONSOLE TABLE
          </text>
        </g>

        {/* 8. Dance Rhythm Pad Machine + Plush Pastel Gaming Sofas & Bean Bags */}
        <g className="cursor-pointer" onClick={() => setHubModal({ tab: 'arcade', gameId: 'memory-reflex' })}>
          <rect x="2380" y="682" width="180" height="104" rx="16" fill="#232959" stroke="#CDBBFF" strokeWidth="3" />
          {[
            { x: 2450, y: 694, col: '#FF6FAD', label: '▲' },
            { x: 2450, y: 746, col: '#75BDF5', label: '▼' },
            { x: 2404, y: 720, col: '#FFE082', label: '◀' },
            { x: 2496, y: 720, col: '#58C482', label: '▶' },
          ].map((pad) => (
            <g key={pad.label}>
              <rect x={pad.x} y={pad.y} width="40" height="30" rx="6" fill={pad.col} opacity="0.88" stroke="#FFFDF9" strokeWidth="1.6" />
              <text x={pad.x + 20} y={pad.y + 20} textAnchor="middle" fill="#161C3D" fontSize="12" fontWeight="bold">
                {pad.label}
              </text>
            </g>
          ))}
          <text x="2470" y="802" textAnchor="middle" fill="#FFE6F2" fontFamily="'Silkscreen', monospace" fontSize="7">
            💃 DANCE RHYTHM PAD
          </text>
        </g>

        {/* Plush Gaming Sofa, Bean Bags & Potted Palms */}
        <g className="cursor-pointer" onClick={() => setHubModal({ tab: 'arcade', gameId: null })}>
          <rect x="2640" y="694" width="210" height="72" rx="22" fill="#FFB3D9" stroke="#DFC088" strokeWidth="3" />
          <rect x="2656" y="704" width="178" height="28" rx="10" fill="#FF85B8" />
          <ellipse cx="2904" cy="744" rx="34" ry="24" fill="#CDBBFF" stroke="#DFC088" strokeWidth="2.5" />
          <ellipse cx="2978" cy="744" rx="34" ry="24" fill="#A8D8FF" stroke="#DFC088" strokeWidth="2.5" />
          <text x="2745" y="788" textAnchor="middle" fill="#FFE082" fontFamily="'Silkscreen', monospace" fontSize="7">
            🎮 VIP CONSOLE GAMING LOUNGE
          </text>
        </g>

        {/* 3 Rows × 5 = 15 Plush Reclining Cinema Seats */}
        {CINEMA_SEATS.map((seat) => {
          const occupied = activeSeat?.id === seat.id;
          return (
            <g
              key={seat.id}
              className="cursor-pointer"
              onClick={() => seat.id !== 'seat-B2' && sitInSeat(seat)}
            >
              {seatLightsOn && (
                <ellipse cx={seat.x} cy={seat.y + 16} rx={36} ry={8} fill="#FF85B8" opacity="0.28" />
              )}
              <rect
                x={seat.x - 32}
                y={seat.y - 24}
                width="64"
                height="38"
                rx="12"
                fill={occupied ? '#FF6FAD' : '#7B467C'}
                stroke="#DFC088"
                strokeWidth={occupied ? 3 : 2}
              />
              <rect x={seat.x - 24} y={seat.y - 18} width="48" height="16" rx="6" fill={occupied ? '#FF9FCB' : '#9B5E9E'} />
              <text x={seat.x} y={seat.y + 8} textAnchor="middle" fill="#FFFDF9" fontFamily="'Silkscreen', monospace" fontSize="6">
                {seat.row}{seat.num}
              </text>
            </g>
          );
        })}

        {/* Depth-Sorted Sriya + Friendly Cinema/Arcade NPCs */}
        {depthEntities.map((d) => d.render())}

        {/* Dynamic Cinema Dimming Lighting Layer */}
        {dimOpacity > 0 && (
          <rect x="0" y="0" width={WORLD_W} height={WORLD_H} fill="#080B1D" opacity={dimOpacity} pointerEvents="none" />
        )}
      </svg>

      {/* LIVE 4K EMBEDDED YOUTUBE PLAYER — Positioned directly inside the Cinema Screen Wall! */}
      {screenVisible && (
        <div
          style={{
            position: 'absolute',
            left: `${screenLeftPct}%`,
            top: `${screenTopPct}%`,
            width: `${screenWidthPct}%`,
            height: `${screenHeightPct}%`,
            zIndex: 20,
          }}
        >
          <CinemaYouTubeScreen
            powerOn={powerOn}
            videoId={videoId}
            volume={volume}
            muted={muted}
            screenMode={screenMode}
            playToggleCounter={playToggleCounter}
            onSelectVideoId={handleSelectVideoId}
            onPlaybackChange={setIsVideoPlaying}
            onTogglePower={() => setPowerOn((p) => !p)}
            onVolumeChange={setVolume}
            onToggleMute={() => setMuted((m) => !m)}
          />
        </div>
      )}

      {/* Functional Cinema Remote & Lighting Controls Drawer */}
      {remoteOpen && (
        <div className="fixed top-20 right-3 z-40 w-72 rounded-3xl bg-[#1A2146]/98 border-2 border-[#DFC088] shadow-2xl p-4 space-y-3 text-white">
          <div className="flex items-center justify-between">
            <p className="font-pixel text-[9px] text-[#FFE082] flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5" /> CINEMA REMOTE &amp; LIGHTS
            </p>
            <button type="button" onClick={() => setRemoteOpen(false)} className="p-1 rounded-lg bg-white/10">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setPowerOn((p) => !p)} className={`py-2 rounded-xl font-pixel text-[8px] ${powerOn ? 'bg-emerald-500' : 'bg-rose-500'}`}>
              POWER {powerOn ? 'ON' : 'OFF'}
            </button>
            <button type="button" onClick={() => setPlayToggleCounter((c) => c + 1)} className="py-2 rounded-xl bg-[#FF6FAD] font-pixel text-[8px]">
              PLAY / PAUSE
            </button>
          </div>
          <div>
            <p className="text-[10px] text-[#B8C2EA] mb-1">Volume: {muted ? 'Muted' : `${volume}%`}</p>
            <div className="flex items-center gap-2">
              <input type="range" min={0} max={100} value={muted ? 0 : volume} onChange={(e) => { setMuted(false); setVolume(Number(e.target.value)); }} className="flex-1 accent-[#FF85B8]" />
              <button type="button" onClick={() => setMuted((m) => !m)} className="px-2 py-1 rounded-lg bg-white/15 text-[10px] font-bold">
                {muted ? 'Unmute' : 'Mute'}
              </button>
            </div>
          </div>
          <div>
            <p className="text-[10px] text-[#B8C2EA] mb-1">Screen Mode</p>
            <div className="grid grid-cols-3 gap-1.5">
              {(['standard', 'wide', 'imax'] as const).map((m) => (
                <button key={m} type="button" onClick={() => setScreenMode(m)} className={`py-1.5 rounded-xl text-[9px] font-pixel uppercase ${screenMode === m ? 'bg-[#DFC088] text-[#1A2146]' : 'bg-white/10'}`}>
                  {m}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[10px] text-[#B8C2EA] mb-1">Cinema Lighting &amp; Movie-Night Mode</p>
            <div className="grid grid-cols-3 gap-1.5">
              {(['bright', 'dim', 'movie-night'] as const).map((l) => (
                <button key={l} type="button" onClick={() => setCinemaLighting(l)} className={`py-1.5 rounded-xl text-[8px] font-pixel uppercase ${cinemaLighting === l ? 'bg-[#CDBBFF] text-[#1A2146]' : 'bg-white/10'}`}>
                  {l === 'movie-night' ? 'NIGHT' : l}
                </button>
              ))}
            </div>
          </div>
          <button type="button" onClick={() => setSeatLightsOn((s) => !s)} className="w-full py-2 rounded-xl bg-white/10 border border-[#FF9FCB]/50 text-[10px] font-bold">
            Seat LED Lighting: {seatLightsOn ? 'ON ✨' : 'OFF'}
          </button>
        </div>
      )}

      {/* Seated Movie Controls Bar OR Contextual Proximity Prompt */}
      {hubModal === null && !activeNpc && (
        activeSeat ? (
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex flex-wrap items-center gap-2 bg-[#1A2146]/95 border-2 border-[#DFC088] px-4 py-2 rounded-2xl shadow-2xl">
            <span className="text-xs font-bold text-[#FFE6F2]">
              🛋️ Row {activeSeat.row} Seat {activeSeat.num} ({reclined ? 'Reclined' : 'Upright'})
            </span>
            <button type="button" onClick={() => setReclined((r) => !r)} className="px-2.5 py-1 rounded-xl bg-[#CDBBFF] text-[#1A2146] font-pixel text-[8px]">
              {reclined ? 'UPRIGHT' : 'RECLINE'}
            </button>
            {state.ownedSnacks.length > 0 && (
              <button
                type="button"
                onClick={() => handleEatSnack(state.ownedSnacks[0].snackId)}
                className="px-2.5 py-1 rounded-xl bg-[#FFE082] text-[#263052] font-pixel text-[8px]"
              >
                🍿 EAT {state.ownedSnacks[0].name.toUpperCase()}
              </button>
            )}
            <button type="button" onClick={standUp} className="px-2.5 py-1 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[8px]">
              STAND UP
            </button>
          </div>
        ) : (nearestStation || nearestSeat) ? (
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30">
            <button
              type="button"
              onClick={() => (nearestStation ? nearestStation.onActivate() : nearestSeat && sitInSeat(nearestSeat))}
              className="px-4 py-2 rounded-2xl bg-[#1A2146]/95 border-2 border-[#DFC088] shadow-2xl flex items-center gap-2 hover:scale-[1.02] transition"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF6FAD] shrink-0" />
              <span className="text-xs font-bold">
                {nearestStation ? nearestStation.label : `Sit & Recline in Row ${nearestSeat!.row} Seat ${nearestSeat!.num}`}
              </span>
            </button>
          </div>
        ) : null
      )}

      {/* Friendly NPC Dialogue Card */}
      {activeNpc && hubModal === null && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[92vw] max-w-lg rounded-3xl bg-[#1A2146]/98 border-2 border-[#DFC088] shadow-2xl p-4 text-white">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#FF9FCB]" />
              <p className="font-pixel text-[10px] text-[#FFE6F2]">{activeNpc.name.toUpperCase()} · {activeNpc.role}</p>
            </div>
            <button type="button" onClick={() => setActiveNpc(null)} className="p-1 rounded-lg bg-white/10"><X className="w-3.5 h-3.5" /></button>
          </div>
          <p className="text-xs mt-2 text-[#DCE2FA]">“{activeNpc.greeting}”</p>
          {activeNpc.actionTab && activeNpc.actionLabel && (
            <button
              type="button"
              onClick={() => {
                const t = activeNpc.actionTab!;
                const g = activeNpc.actionGame ?? null;
                setActiveNpc(null);
                setHubModal({ tab: t, gameId: g });
              }}
              className="mt-3 w-full py-2 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px]"
            >
              {activeNpc.actionLabel} →
            </button>
          )}
        </div>
      )}

      {/* Mobile Touch Controls */}
      {shouldShowTouchControls && hubModal === null && (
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
            <VirtualJoystick onVectorChange={(dx, dy) => { if (dx || dy) targetRef.current = null; joyRef.current = { x: dx, y: dy }; }} />
          </div>
          <div className="pointer-events-auto">
            <MobileActionControls
              onInteract={() => (activeSeat ? standUp() : nearestStation ? nearestStation.onActivate() : nearestSeat && sitInSeat(nearestSeat))}
              onAction={() => setHubModal({ tab: 'arcade', gameId: null })}
              onRunChange={(r) => { shiftRef.current = r; }}
              onOpenPhone={() => setActivePanel(activePanel === 'iphone' ? null : 'iphone')}
              onOpenInventory={() => setHubModal({ tab: 'snacks' })}
            />
          </div>
        </div>
      )}

      {/* Cinema & Arcade Hub Modal (14 Playable Games, Snack Bar, Tickets, Leaderboard, Photo Booth) */}
      {hubModal && (
        <CinemaHubModal
          initialTab={hubModal.tab}
          initialGameId={hubModal.gameId ?? null}
          state={state}
          onRecordGameScore={handleRecordGameScore}
          onConfirmSnackOrder={handleConfirmSnackOrder}
          onEatSnack={handleEatSnack}
          onBuyTicket={handleBuyTicket}
          onSetEventTheme={(theme: CinemaEventTheme) => {
            commitState((p) => ({ ...p, activeEventTheme: theme }));
            pushToast('✨', `Activated ${theme.replace('-', ' ')} cinema atmosphere ♡`);
          }}
          onUnlockDecor={(decorId) => {
            if (state.unlockedDecorIds.includes(decorId)) return;
            commitState((p) => ({
              ...p,
              unlockedDecorIds: [...p.unlockedDecorIds, decorId],
            }));
            pushToast('✨', 'Unlocked & illuminated new luxury arcade/cinema decoration FREE! ♡');
          }}
          onSnapPhoto={(frameName, caption, accent) => {
            snapApartmentPhoto({
              roomName: `Pastel Cinema · ${frameName}`,
              timeOfDay: 'night',
              weather: 'clear',
              caption,
              accent,
            });
            commitState((p) => ({ ...p, photosTaken: p.photosTaken + 1 }));
            pushToast('📸', 'Saved Cinema Photo Booth snapshot to Sriya’s Blue iPhone 15 Gallery ♡');
          }}
          onClose={() => setHubModal(null)}
        />
      )}
    </div>
  );
};
