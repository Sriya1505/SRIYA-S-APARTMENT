import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Camera,
  Coffee,
  LogOut,
  Smartphone,
  Sparkles,
  UserPlus,
  Utensils,
} from 'lucide-react';
import { CharacterAnimationController } from '../../character/CharacterAnimationController';
import {
  APARTMENT_FOOT_SPEC,
  findNearestWalkablePoint,
  resolveCharacterCollision,
} from '../../character/CharacterCollision';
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
import { RectCollider } from '../../engine/collisionSystem';
import { MobileActionControls } from '../../mobile/MobileActionControls';
import { useMobile } from '../../mobile/MobileContext';
import { VirtualJoystick } from '../../mobile/VirtualJoystick';
import { usePersonal } from '../../personal/PersonalContext';
import { CharacterFacing } from '../../types/apartment';
import { useWorld } from '../../world/WorldContext';
import { useCity } from '../CityContext';
import {
  InteriorNpcAgent,
  createCafeNpcAgents,
  stepInteriorNpcAgents,
} from '../NPCActivityController';
import { CafeCounter } from './CafeCounter';
import {
  ActiveCafeOrder,
  CafeCategory,
  CafeMenuItem,
  CafeOrderCustomization,
} from './CafeData';
import { CafeMenu } from './CafeMenu';
import { CAFE_SEAT_SPOTS, CafeSeatSpot, CafeSeating } from './CafeSeating';
import { CoffeePreparationSystem } from './CoffeePreparationSystem';

interface CafeInteriorProps {
  onExitToCity: (carryingDrinkName?: string | null) => void;
}

const CAFE_BOUNDS = { minX: 118, maxX: 1322, minY: 636, maxY: 842 };

const CAFE_COLLIDERS: RectCollider[] = [
  { id: 'cafe-main-counter', label: 'Café Counter', x: 238, y: 598, w: 710, h: 20 },
  { id: 'cafe-window-bar', label: 'Window Bar', x: 1086, y: 598, w: 236, h: 20 },
  { id: 'cafe-table-left', label: 'Round Table', x: 232, y: 736, w: 52, h: 22 },
  { id: 'cafe-sofa-table', label: 'Sofa Table', x: 462, y: 756, w: 76, h: 22 },
  { id: 'cafe-booth-table', label: 'Booth Table', x: 1024, y: 726, w: 60, h: 30 },
];

const INVITABLE_FRIENDS = ['Maya', 'Chloe', 'Arjun'];

export const CafeInterior: React.FC<CafeInteriorProps> = ({ onExitToCity }) => {
  const { state, activePanel, setActivePanel, pushToast } = useApartment();
  const { appearance } = useCharacterState();
  const { snapApartmentPhoto } = usePersonal();
  const { unlockAchievement, logWorldActivity } = useWorld();
  const { collectCityItem, completeCityQuest } = useCity();
  const { settings: mobileSettings, shouldShowTouchControls, mobileHubOpen } = useMobile();

  const [pos, setPos] = useState({ x: 720, y: 794 });
  const [facing, setFacing] = useState<CharacterFacing>('back');
  const [isMoving, setIsMoving] = useState(false);
  const [isSprinting, setIsSprinting] = useState(false);
  const [clickTarget, setClickTarget] = useState<{ x: number; y: number } | null>(null);

  // Café Gameplay States
  const [menuOpenCat, setMenuOpenCat] = useState<CafeCategory | null>(null);
  const [brewingOrder, setBrewingOrder] = useState<{
    item: CafeMenuItem;
    customization: CafeOrderCustomization;
  } | null>(null);
  const [carriedOrder, setCarriedOrder] = useState<ActiveCafeOrder | null>(null);
  const [activeSeat, setActiveSeat] = useState<CafeSeatSpot | null>(null);
  const [invitedFriend, setInvitedFriend] = useState<string | null>(null);
  const [transientAnim, setTransientAnim] = useState<{
    anim: CharacterAnimState;
    until: number;
  } | null>(null);

  // Live NPC Customers inside the Café
  const [npcs, setNpcs] = useState<InteriorNpcAgent[]>(() => createCafeNpcAgents());

  const heldKeysRef = useRef<Set<NormalizedMoveKey>>(new Set());
  const touchDirRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const touchRunRef = useRef(false);
  const posRef = useRef(pos);
  const clickTargetRef = useRef(clickTarget);
  const activeSeatRef = useRef(activeSeat);

  const uiLocked =
    activePanel !== null || mobileHubOpen || menuOpenCat !== null || brewingOrder !== null;
  const uiLockedRef = useRef(uiLocked);

  posRef.current = pos;
  clickTargetRef.current = clickTarget;
  activeSeatRef.current = activeSeat;
  uiLockedRef.current = uiLocked;

  const animCtrlRef = useRef(new CharacterAnimationController());
  const [animTick, setAnimTick] = useState({ frame: 0, blinking: false });

  const playLocalAnim = (anim: CharacterAnimState, ms = 1800) => {
    setTransientAnim({ anim, until: performance.now() + ms });
  };

  // Clear inputs on modal open / release focus on close
  useEffect(() => {
    heldKeysRef.current.clear();
    touchDirRef.current = { dx: 0, dy: 0 };
    touchRunRef.current = false;
    setIsMoving(false);
    setIsSprinting(false);
    if (uiLocked) {
      setClickTarget(null);
    } else {
      releaseTrappedFocus();
    }
  }, [uiLocked]);

  // Nearest interactive hotspot inside Café
  const nearestTarget = useMemo(() => {
    if (activeSeat) {
      return { kind: 'seated' as const, label: 'Click to Stand Up' };
    }
    const distExit = Math.hypot(pos.x - 720, pos.y - 836);
    if (distExit < 76) {
      return { kind: 'exit' as const, label: 'Click to Exit to City Street' };
    }
    const distCounter = Math.hypot(pos.x - 560, pos.y - 636);
    const distPastry = Math.hypot(pos.x - 675, pos.y - 636);
    const distTakeaway = Math.hypot(pos.x - 865, pos.y - 636);
    if (pos.y < 678 && pos.x > 250 && pos.x < 940) {
      if (distTakeaway < distPastry && distTakeaway < distCounter) {
        return { kind: 'takeaway' as const, label: 'Click for Takeaway & Order Counter' };
      }
      if (distPastry < distCounter) {
        return { kind: 'pastry' as const, label: 'Click to browse Pastry Display' };
      }
      return { kind: 'counter' as const, label: 'Click to Open Café Menu & Order' };
    }

    let bestSeat: CafeSeatSpot | null = null;
    let bestDist = 110;
    for (const s of CAFE_SEAT_SPOTS) {
      const d = Math.hypot(pos.x - s.seatX, pos.y - s.seatY);
      if (d < bestDist) {
        bestDist = d;
        bestSeat = s;
      }
    }
    if (bestSeat) {
      return {
        kind: 'seat' as const,
        seat: bestSeat,
        label: `Click to sit at ${bestSeat.label}`,
      };
    }
    return null;
  }, [pos.x, pos.y, activeSeat]);

  const sitAtSeat = (seat: CafeSeatSpot) => {
    setClickTarget(null);
    setActiveSeat(seat);
    setPos({ x: seat.seatX, y: seat.seatY });
    setFacing(seat.kind === 'window' ? 'back' : 'front');
    pushToast(
      '🪑',
      carriedOrder
        ? `Sat at ${seat.label} & placed ${carriedOrder.item.name} on the table ♡`
        : `Relaxing at ${seat.label} ☕`
    );
  };

  const standUp = () => {
    if (!activeSeat) return;
    const safe = findNearestWalkablePoint(
      activeSeat.standX,
      activeSeat.standY,
      CAFE_BOUNDS,
      CAFE_COLLIDERS,
      APARTMENT_FOOT_SPEC
    );
    setActiveSeat(null);
    setInvitedFriend(null);
    setPos(safe);
    setFacing('front');
  };

  const triggerInteract = () => {
    if (!nearestTarget) {
      pushToast('☕', 'Walk up to the Café Counter, a Table, or the Glass Exit Door!');
      return;
    }
    if (nearestTarget.kind === 'seated') {
      standUp();
    } else if (nearestTarget.kind === 'exit') {
      onExitToCity(carriedOrder?.item.name ?? null);
    } else if (nearestTarget.kind === 'pastry') {
      setMenuOpenCat('food');
    } else if (nearestTarget.kind === 'counter' || nearestTarget.kind === 'takeaway') {
      setMenuOpenCat('coffee');
    } else if (nearestTarget.kind === 'seat') {
      sitAtSeat(nearestTarget.seat);
    }
  };

  // Dedicated Keyboard Handler (WASD / Arrows / Shift / E / Space / Esc)
  useEffect(() => {
    const isInput = (el: EventTarget | null) => {
      const n = el as HTMLElement | null;
      return !!n && (n.tagName === 'INPUT' || n.tagName === 'TEXTAREA' || n.tagName === 'SELECT');
    };
    const clearInputs = () => {
      heldKeysRef.current.clear();
      touchDirRef.current = { dx: 0, dy: 0 };
      touchRunRef.current = false;
      setIsSprinting(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (brewingOrder) return setBrewingOrder(null);
        if (menuOpenCat) return setMenuOpenCat(null);
        if (activeSeatRef.current) return standUp();
        return;
      }
      if (uiLockedRef.current || isInput(e.target)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const k = e.key.toLowerCase();
      if (activeSeatRef.current) {
        if (k === ' ' || k === 'e') {
          e.preventDefault();
          e.stopImmediatePropagation();
          standUp();
        }
        return;
      }

      const moveKey = normalizeMovementKey(e);
      if (moveKey) {
        if (e.key.startsWith('Arrow')) e.preventDefault();
        if (moveKey !== 'shift') setClickTarget(null);
        heldKeysRef.current.add(moveKey);
        if (moveKey === 'shift') setIsSprinting(true);
        return;
      }

      if (k === 'e' && !e.repeat) {
        e.preventDefault();
        e.stopImmediatePropagation();
        triggerInteract();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const moveKey = normalizeMovementKey(e);
      if (moveKey) {
        heldKeysRef.current.delete(moveKey);
        if (moveKey === 'shift') setIsSprinting(false);
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearInputs);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearInputs);
    };
  }, [menuOpenCat, brewingOrder, nearestTarget]);

  // 60fps Café Game Loop (Movement + Collisions + NPCs + Sprite Anim)
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;
    let npcAcc = 0;

    const tick = (now: number) => {
      const dtMs = Math.min(50, Math.max(1, now - last));
      const dt = dtMs / 1000;
      last = now;
      elapsed += dt;

      let movingNow = false;
      let sprintNow = false;

      if (!uiLockedRef.current && !activeSeatRef.current) {
        const keys = heldKeysRef.current;
        let vx = touchDirRef.current.dx;
        let vy = touchDirRef.current.dy;
        if (keys.has('left')) vx -= 1;
        if (keys.has('right')) vx += 1;
        if (keys.has('up')) vy -= 1;
        if (keys.has('down')) vy += 1;
        sprintNow = keys.has('shift') || touchRunRef.current;

        if (Math.abs(vx) > 0.01 || Math.abs(vy) > 0.01) {
          const move = computeCharacterMovement({ vx, vy, running: sprintNow }, dt);
          const res = resolveCharacterCollision(
            posRef.current.x,
            posRef.current.y,
            move.dx,
            move.dy,
            CAFE_BOUNDS,
            CAFE_COLLIDERS,
            APARTMENT_FOOT_SPEC
          );
          setPos({ x: res.x, y: res.y });
          if (move.direction) setFacing(move.direction);
          movingNow = true;
        } else if (clickTargetRef.current) {
          const t = clickTargetRef.current;
          const dx = t.x - posRef.current.x;
          const dy = t.y - posRef.current.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 12) {
            setClickTarget(null);
          } else {
            const step = Math.min(dist, WALK_SPEED_WORLD * dt);
            const res = resolveCharacterCollision(
              posRef.current.x,
              posRef.current.y,
              (dx / dist) * step,
              (dy / dist) * step,
              CAFE_BOUNDS,
              CAFE_COLLIDERS,
              APARTMENT_FOOT_SPEC
            );
            setPos({ x: res.x, y: res.y });
            setFacing(
              Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'back' : 'front'
            );
            movingNow = true;
            if (res.blocked) setClickTarget(null);
          }
        }
      }

      setIsMoving(movingNow);

      // Resolve Sriya's active animation state cleanly
      let desiredAnim: CharacterAnimState = 'IDLE';
      if (transientAnim && now < transientAnim.until) {
        desiredAnim = transientAnim.anim;
      } else if (activeSeatRef.current) {
        desiredAnim = 'SITTING';
      } else if (carriedOrder && movingNow) {
        desiredAnim = 'HOLDING_COFFEE';
      } else if (movingNow) {
        desiredAnim = sprintNow ? 'RUNNING' : 'WALKING';
      } else if (carriedOrder) {
        desiredAnim = 'HOLDING_COFFEE';
      }

      const nextTick = animCtrlRef.current.update(dtMs, desiredAnim);
      setAnimTick((prev) =>
        prev.frame === nextTick.frame && prev.blinking === nextTick.blinking ? prev : nextTick
      );

      npcAcc += dt;
      if (npcAcc >= 0.06) {
        const stepDt = npcAcc;
        npcAcc = 0;
        setNpcs((prev) => stepInteriorNpcAgents(prev, stepDt, elapsed));
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [carriedOrder, transientAnim]);

  const handleFloorClick = (e: React.MouseEvent<SVGRectElement>) => {
    if (activeSeat) {
      standUp();
      return;
    }
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const loc = pt.matrixTransform(ctm.inverse());
    setClickTarget({
      x: Math.max(CAFE_BOUNDS.minX, Math.min(CAFE_BOUNDS.maxX, loc.x)),
      y: Math.max(CAFE_BOUNDS.minY, Math.min(CAFE_BOUNDS.maxY, loc.y)),
    });
  };

  const handleEnjoySipOrBite = () => {
    if (!carriedOrder) {
      pushToast('☕', 'Order a coffee or pastry at the counter first!');
      return;
    }
    playLocalAnim(carriedOrder.item.isDrink ? 'DRINKING' : 'EATING', 2000);
    const remaining = carriedOrder.bitesLeft - 1;
    if (remaining <= 0) {
      pushToast('✨', `Finished your delicious ${carriedOrder.item.name}! So cozy ♡`);
      setCarriedOrder(null);
    } else {
      pushToast(
        carriedOrder.item.emoji,
        carriedOrder.item.isDrink
          ? `Sipping ${carriedOrder.item.name}... (${remaining} sips left ♡)`
          : `Enjoying ${carriedOrder.item.name}... (${remaining} bites left ♡)`
      );
      setCarriedOrder({ ...carriedOrder, bitesLeft: remaining });
    }
  };

  const handleCafePhoto = () => {
    playLocalAnim('TAKING_PHOTO', 1600);
    snapApartmentPhoto({
      roomName: '☁️ SRIYA CLOUD CAFE ♡',
      timeOfDay: state.timeOfDay,
      weather: state.weather,
      caption: carriedOrder
        ? `Enjoying ${carriedOrder.item.name} at ☁️ SRIYA CLOUD CAFE ♡`
        : 'A little cloud of happiness in every cup at ☁️ SRIYA CLOUD CAFE ♡',
      accent: '#A8D8FF',
    });
    pushToast('📸', 'Snapped & saved a Café photo to Sriya’s Blue iPhone 15 Gallery!');
  };

  const handleInviteNpc = () => {
    const nextIdx = invitedFriend
      ? (INVITABLE_FRIENDS.indexOf(invitedFriend) + 1) % INVITABLE_FRIENDS.length
      : 0;
    const friend = INVITABLE_FRIENDS[nextIdx];
    setInvitedFriend(friend);
    pushToast('💬', `${friend} joined your café table for coffee & chat! ♡`);
  };

  const isNight = state.timeOfDay === 'night';
  const isEvening = state.timeOfDay === 'evening';

  const currentAnimState: CharacterAnimState =
    transientAnim && performance.now() < transientAnim.until
      ? transientAnim.anim
      : activeSeat
      ? 'SITTING'
      : carriedOrder
      ? 'HOLDING_COFFEE'
      : isMoving
      ? isSprinting
        ? 'RUNNING'
        : 'WALKING'
      : 'IDLE';

  return (
    <div className="fixed inset-0 z-30 bg-[#FFF5FA] flex items-center justify-center overflow-hidden">
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full select-none"
        role="img"
        aria-label="Sriya Cloud Cafe Interior"
      >
        <defs>
          <pattern id="cafeFloorTile" width="64" height="64" patternUnits="userSpaceOnUse">
            <rect width="64" height="64" fill={isNight ? '#2C2A4C' : '#FFFDF9'} />
            <rect width="32" height="32" fill={isNight ? '#38345E' : '#EAF5FF'} opacity="0.72" />
            <rect x="32" y="32" width="32" height="32" fill={isNight ? '#38345E' : '#FFEBF4'} opacity="0.68" />
          </pattern>
        </defs>

        {/* ==================== WALLS, CEILING, FLUFFY CLOUDS & HANGING PENDANT LIGHTS ==================== */}
        <rect x="0" y="0" width="1440" height="624" fill={isNight ? '#242548' : '#F4F9FF'} />
        {/* Soft Blush & Lavender Cloud Wainscoting Trim */}
        <rect x="0" y="450" width="1440" height="174" fill={isNight ? '#332E59' : '#FFEAF3'} />
        <line x1="0" y1="450" x2="1440" y2="450" stroke="#DFC088" strokeWidth="4" />

        {/* Dreamy Fluffy Cloud Wall Sculptures & Soft Pastel Accents */}
        {[120, 310, 910, 1290].map((cx, idx) => (
          <g key={`cloud-${cx}`} opacity={isNight ? 0.35 : 0.85} pointerEvents="none">
            <circle cx={cx - 24} cy={104 + (idx % 2) * 14} r="20" fill="#FFFFFF" />
            <circle cx={cx} cy={94 + (idx % 2) * 14} r="26" fill="#FFFFFF" />
            <circle cx={cx + 26} cy={104 + (idx % 2) * 14} r="20" fill="#FFFFFF" />
            <rect x={cx - 26} y={102 + (idx % 2) * 14} width="52" height="22" rx="10" fill="#FFFFFF" />
          </g>
        ))}

        {/* Patterned Café Floor Tiles (Click-to-Walk target) */}
        <rect
          x="0"
          y="624"
          width="1440"
          height="276"
          fill="url(#cafeFloorTile)"
          onClick={handleFloorClick}
          style={{ cursor: 'pointer' }}
        />

        {/* Warm Hanging Glass Pendant Lights */}
        {[240, 480, 720, 960, 1200].map((px, i) => (
          <g key={px}>
            <line x1={px} y1="0" x2={px} y2="74" stroke="#303B60" strokeWidth="2.5" />
            <circle cx={px} cy="88" r="36" fill="#FFE6B0" opacity={isNight ? 0.34 : 0.18} />
            <path
              d={`M ${px - 22} 92 Q ${px} 62 ${px + 22} 92 Z`}
              fill={i % 2 === 0 ? '#FF9FCB' : '#FFD1A9'}
              stroke="#303B60"
              strokeWidth="2"
            />
            <circle cx={px} cy="94" r="6" fill="#FFFDF5" />
          </g>
        ))}

        {/* Left Decorative Wall Art, Neon Sign & Hanging Indoor Plants */}
        <g>
          <rect x="52" y="138" width="144" height="104" rx="10" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="3" />
          <rect x="62" y="148" width="124" height="84" rx="6" fill="#FFEBF4" />
          <text x="124" y="182" textAnchor="middle" fontSize="24">
            ☁️☕
          </text>
          <text x="124" y="206" textAnchor="middle" fill="#303B60" fontFamily="'Silkscreen', monospace" fontSize="7.2">
            SRIYA CLOUD CAFE ♡
          </text>
          <text x="124" y="221" textAnchor="middle" fill="#C85D90" fontFamily="sans-serif" fontSize="6.5" fontStyle="italic" fontWeight="bold">
            Happiness in every cup
          </text>
          {/* Tall Potted Fiddle-Leaf Café Plant */}
          <rect x="76" y="544" width="52" height="58" rx="8" fill="#FF9FCB" stroke="#303B60" strokeWidth="2" />
          <circle cx="102" cy="516" r="32" fill="#58C482" />
          <circle cx="82" cy="532" r="22" fill="#7CE0B8" />
          <circle cx="122" cy="528" r="22" fill="#6BD490" />
          <circle cx="102" cy="494" r="14" fill="#FF9FCB" />
        </g>

        {/* ==================== LARGE PANORAMIC STREET-VIEW CAFÉ WINDOWS (RIGHT) ==================== */}
        <g>
          <rect x="1032" y="124" width="356" height="314" rx="14" fill="#FFFDF9" stroke="#303B60" strokeWidth="3" />
          {/* Outdoor City Street Sky View */}
          <rect
            x="1044"
            y="136"
            width="332"
            height="290"
            rx="8"
            fill={isNight ? '#1E254D' : isEvening ? '#FFB5C9' : '#BFE4FF'}
          />
          {/* Distant Pastel City Storefronts & Cherry Blossom Trees Outside */}
          <rect x="1044" y="346" width="332" height="80" fill={isNight ? '#2B3154' : '#DCE6F5'} />
          <rect x="1062" y="248" width="84" height="104" rx="4" fill="#FFE8F2" stroke="#FF9FCB" strokeWidth="2" />
          <rect x="1166" y="232" width="104" height="120" rx="4" fill="#F3F8FF" stroke="#A8D8FF" strokeWidth="2" />
          <circle cx="1322" cy="296" r="34" fill="#FFB3D9" />
          <rect x="1317" y="324" width="10" height="32" fill="#A67652" />
          {/* Window Mullion Bars & Reflection Shine */}
          <line x1="1210" y1="136" x2="1210" y2="426" stroke="#FFFDF9" strokeWidth="8" />
          <line x1="1044" y1="286" x2="1376" y2="286" stroke="#FFFDF9" strokeWidth="6" />
          <polygon points="1056,144 1094,144 1068,266 1048,266" fill="#FFFFFF" opacity="0.22" />
          {/* Hanging Ferns Above Window */}
          <circle cx="1116" cy="144" r="18" fill="#6BD490" />
          <circle cx="1306" cy="144" r="18" fill="#7CE0B8" />
        </g>

        {/* ==================== MAIN CAFÉ COUNTER, MACHINES & PASTRY CASE ==================== */}
        <CafeCounter
          isNight={isNight}
          isBrewing={brewingOrder !== null}
          hasPickupOrder={carriedOrder !== null}
          onOpenMenu={(cat) => setMenuOpenCat(cat ?? 'coffee')}
          onPickupClick={() => {
            if (carriedOrder) {
              pushToast('☕', `Carrying ${carriedOrder.item.name}! Walk to any seat to enjoy ♡`);
            } else {
              setMenuOpenCat('coffee');
            }
          }}
        />

        {/* ==================== CAFÉ SEATING BOOTHS, TABLES & WINDOW CHAIRS ==================== */}
        <CafeSeating
          activeSeatId={activeSeat?.id ?? null}
          placedOrder={activeSeat ? carriedOrder : null}
          invitedFriendName={invitedFriend}
          onSelectSeat={(seat) => sitAtSeat(seat)}
        />

        {/* ==================== LIVE FRIENDLY NPC CUSTOMERS ==================== */}
        {npcs.map((npc) => (
          <g key={npc.id} transform={`translate(${Math.round(npc.x)}, ${Math.round(npc.y)})`}>
            <ellipse cx="0" cy="4" rx="18" ry="6" fill="#303B60" opacity="0.18" />
            {/* Body */}
            <rect
              x="-14"
              y="-36"
              width="28"
              height="34"
              rx="8"
              fill={npc.outfitColor}
              stroke="#303B60"
              strokeWidth="1.6"
            />
            {/* Legs stepping */}
            <rect x="-10" y={npc.step === 0 ? -4 : -2} width="8" height="10" rx="2" fill="#303B60" />
            <rect x="2" y={npc.step === 1 ? -4 : -2} width="8" height="10" rx="2" fill="#303B60" />
            {/* Head */}
            <rect x="-16" y="-66" width="32" height="32" rx="10" fill={npc.hairColor} stroke="#303B60" strokeWidth="1.6" />
            <rect x="-11" y="-58" width="22" height="20" rx="6" fill="#FFE0C8" />
            <circle cx={npc.facingLeft ? -6 : -3} cy="-48" r="2" fill="#303B60" />
            <circle cx={npc.facingLeft ? 3 : 6} cy="-48" r="2" fill="#303B60" />
            {/* Name & Live Chat Bubble */}
            {npc.chatBubble && (
              <g transform="translate(0, -86)">
                <rect x="-78" y="-12" width="156" height="20" rx="10" fill="#FFFFFF" stroke="#FF9FCB" strokeWidth="1.3" />
                <text x="0" y="1" textAnchor="middle" fill="#303B60" fontFamily="sans-serif" fontSize="8" fontWeight="bold">
                  {npc.name}: {npc.chatBubble}
                </text>
              </g>
            )}
          </g>
        ))}

        {/* ==================== SRIYA PLAYABLE CHARACTER ==================== */}
        <CharacterSpriteSvg
          x={pos.x}
          y={pos.y}
          appearance={appearance}
          animState={currentAnimState}
          direction={facing}
          frame={animTick.frame}
          blinking={animTick.blinking}
          scale={2.8}
        />

        {/* ==================== GLASS EXIT DOOR BACK TO CITY STREET ==================== */}
        <g
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          onClick={() => onExitToCity(carriedOrder?.item.name ?? null)}
        >
          <rect x="646" y="832" width="148" height="58" rx="14" fill="#FFFDF9" stroke="#FF6FAD" strokeWidth="3" />
          <text
            x="720"
            y="856"
            textAnchor="middle"
            fill="#FF6FAD"
            fontFamily="'Silkscreen', monospace"
            fontSize="9.5"
            fontWeight="bold"
          >
            EXIT TO CITY
          </text>
          <text x="720" y="874" textAnchor="middle" fill="#303B60" fontFamily="sans-serif" fontSize="9" fontWeight="bold">
            Sakura Street ↓
          </text>
        </g>

        {/* Proximity Prompt Pill */}
        {nearestTarget && !uiLocked && (
          <g transform={`translate(${Math.round(pos.x)}, ${Math.round(pos.y - 165)})`}>
            <rect x="-122" y="-16" width="244" height="28" rx="14" fill="#303B60" opacity="0.92" />
            <text
              x="0"
              y="2"
              textAnchor="middle"
              fill="#FFF8F5"
              fontFamily="'Silkscreen', monospace"
              fontSize="8.5"
            >
              {nearestTarget.label}
            </text>
          </g>
        )}
      </svg>

      {/* ==================== TOP FLOATING CAFÉ BAR ==================== */}
      <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40 flex flex-wrap items-center justify-center gap-2 px-3.5 py-2 rounded-2xl glass-pastel border-2 border-[#DFC088] shadow-lg max-w-[95vw]">
        <div className="flex flex-col leading-tight">
          <span className="font-pixel text-[10px] text-[#303B60] flex items-center gap-1">
            <Coffee className="w-3.5 h-3.5 text-[#FF6FAD]" /> ☁️ SRIYA CLOUD CAFE ♡
          </span>
          <span className="text-[9px] italic text-[#7A6A94] hidden sm:inline">
            “A little cloud of happiness in every cup.”
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpenCat('coffee')}
          className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px] flex items-center gap-1 shadow-sm"
        >
          <Utensils className="w-3 h-3" /> Order Menu (Free)
        </button>

        {carriedOrder && (
          <span className="px-2.5 py-1 rounded-xl bg-[#FFF0F7] border border-[#FF9FCB] text-[10px] font-bold text-[#303B60]">
            Carrying: {carriedOrder.item.emoji} {carriedOrder.item.name} ({carriedOrder.bitesLeft}/{carriedOrder.maxBites})
          </span>
        )}

        <button
          type="button"
          onClick={handleCafePhoto}
          className="px-2.5 py-1.5 rounded-xl bg-white text-[#303B60] border border-[#FF9FCB]/60 font-pixel text-[9px] flex items-center gap-1"
        >
          <Camera className="w-3 h-3 text-[#FF6FAD]" /> Photo
        </button>

        <button
          type="button"
          onClick={() => onExitToCity(carriedOrder?.item.name ?? null)}
          className="px-3 py-1.5 rounded-xl bg-[#303B60] text-white font-pixel text-[9px] flex items-center gap-1"
        >
          <LogOut className="w-3 h-3" /> Exit Café
        </button>
      </div>

      {/* ==================== SEATED SOCIAL & DINING ACTION BAR ==================== */}
      {activeSeat && !uiLocked && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 flex flex-wrap items-center justify-center gap-2 px-4 py-2.5 rounded-3xl glass-pastel border-2 border-[#FF9FCB] shadow-2xl max-w-[95vw]">
          <span className="font-pixel text-[9px] text-[#FF6FAD] px-1">
            🪑 {activeSeat.label}
          </span>
          {carriedOrder && (
            <button
              type="button"
              onClick={handleEnjoySipOrBite}
              className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px] flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3" />
              {carriedOrder.item.isDrink ? 'Sip Drink' : 'Eat Bite'} ({carriedOrder.bitesLeft})
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              playLocalAnim('READING', 2200);
              setActivePanel('books');
            }}
            className="px-3 py-1.5 rounded-xl bg-white border border-[#CDBBFF] text-[#303B60] font-pixel text-[9px] flex items-center gap-1"
          >
            <BookOpen className="w-3 h-3 text-[#8E6DE0]" /> Read Book
          </button>
          <button
            type="button"
            onClick={() => {
              playLocalAnim('USING_PHONE', 1800);
              setActivePanel('iphone');
            }}
            className="px-3 py-1.5 rounded-xl bg-white border border-[#A8D8FF] text-[#303B60] font-pixel text-[9px] flex items-center gap-1"
          >
            <Smartphone className="w-3 h-3 text-[#3B82F6]" /> iPhone 15
          </button>
          <button
            type="button"
            onClick={handleCafePhoto}
            className="px-3 py-1.5 rounded-xl bg-white border border-[#FF9FCB] text-[#303B60] font-pixel text-[9px] flex items-center gap-1"
          >
            <Camera className="w-3 h-3 text-[#FF6FAD]" /> Snap Photo
          </button>
          <button
            type="button"
            onClick={handleInviteNpc}
            className="px-3 py-1.5 rounded-xl bg-[#EBF6FF] border border-[#75BDF5] text-[#303B60] font-pixel text-[9px] flex items-center gap-1"
          >
            <UserPlus className="w-3 h-3 text-[#5BA4E6]" />
            {invitedFriend ? `Switch Friend (${invitedFriend})` : 'Invite Friend'}
          </button>
          <button
            type="button"
            onClick={standUp}
            className="px-3 py-1.5 rounded-xl bg-[#303B60] text-white font-pixel text-[9px]"
          >
            Stand Up (SPACE)
          </button>
        </div>
      )}

      {/* Mobile Touch Controls */}
      {shouldShowTouchControls && !uiLocked && (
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
                if (dx !== 0 || dy !== 0) setClickTarget(null);
                touchDirRef.current = { dx, dy };
              }}
            />
          </div>
          <div className="pointer-events-auto">
            <MobileActionControls
              onInteract={triggerInteract}
              onAction={() => setMenuOpenCat('coffee')}
              onRunChange={(running) => {
                touchRunRef.current = running;
                setIsSprinting(running);
              }}
              onOpenPhone={() => setActivePanel('iphone')}
              onOpenInventory={() => onExitToCity(carriedOrder?.item.name ?? null)}
            />
          </div>
        </div>
      )}

      {/* Interactive Café Menu & Live Coffee Preparation System */}
      <AnimatePresence>
        {menuOpenCat && (
          <CafeMenu
            initialCategory={menuOpenCat}
            onClose={() => setMenuOpenCat(null)}
            onPlaceOrder={(item, customization) => {
              setMenuOpenCat(null);
              setBrewingOrder({ item, customization });
            }}
          />
        )}

        {brewingOrder && (
          <CoffeePreparationSystem
            item={brewingOrder.item}
            customization={brewingOrder.customization}
            onCancel={() => setBrewingOrder(null)}
            onComplete={() => {
              const { item, customization } = brewingOrder;
              setBrewingOrder(null);
              setCarriedOrder({
                id: `ord-${Date.now()}`,
                item,
                customization,
                prepared: true,
                bitesLeft: 4,
                maxBites: 4,
              });
              collectCityItem(item.name, '☁️ SRIYA CLOUD CAFE ♡');
              unlockAchievement('first-coffee');
              completeCityQuest('q-cafe');
              logWorldActivity(`Ordered & collected ${item.name} at ☁️ SRIYA CLOUD CAFE ♡`);
              pushToast(
                item.emoji,
                `Collected fresh ${item.name}! Walk to any table or window seat to sit & enjoy ♡`
              );
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
