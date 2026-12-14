import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LogOut } from 'lucide-react';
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
import { RectCollider, WalkBounds } from '../../engine/collisionSystem';
import { MobileActionControls } from '../../mobile/MobileActionControls';
import { useMobile } from '../../mobile/MobileContext';
import { VirtualJoystick } from '../../mobile/VirtualJoystick';
import { CharacterFacing } from '../../types/apartment';
import { InteriorNpcAgent, stepInteriorNpcAgents } from '../NPCActivityController';

export interface StoreHotspot {
  id: string;
  label: string;
  x: number;
  y: number;
  radius?: number;
  onActivate: () => void;
}

export interface StoreSeatOption {
  id: string;
  label: string;
  seatX: number;
  seatY: number;
  standX: number;
  standY: number;
  facing?: CharacterFacing;
  anim?: CharacterAnimState;
}

interface StoreInteriorShellProps {
  title: string;
  icon: string;
  accentColor: string;
  bgColor: string;
  exitLabel?: string;
  bounds?: WalkBounds;
  colliders: RectCollider[];
  hotspots: StoreHotspot[];
  initialNpcs: InteriorNpcAgent[];
  modalOpen: boolean;
  carryingAnim?: CharacterAnimState | null;
  transientAnim?: CharacterAnimState | null;
  activeSeat?: StoreSeatOption | null;
  onStandUpSeat?: () => void;
  onExit: () => void;
  headerActions?: React.ReactNode;
  bottomBar?: React.ReactNode;
  renderSvgScene: (ctx: {
    pos: { x: number; y: number };
    handleFloorClick: (e: React.MouseEvent<SVGRectElement>) => void;
    activeSeat: StoreSeatOption | null;
  }) => React.ReactNode;
  children?: React.ReactNode;
}

const DEFAULT_STORE_BOUNDS: WalkBounds = {
  minX: 108,
  maxX: 1332,
  minY: 636,
  maxY: 842,
};

/**
 * Shared 60fps walkable 2D interior engine for all City Street businesses.
 * Guarantees uniform WASD/Arrows/Shift/E/Space/Click-to-Walk/Mobile Joystick controls,
 * slim non-trapping collisions, animated interior NPCs, seated support & glass exit doors.
 */
export const StoreInteriorShell: React.FC<StoreInteriorShellProps> = ({
  title,
  icon,
  accentColor,
  bgColor,
  exitLabel = 'Exit to City Street',
  bounds = DEFAULT_STORE_BOUNDS,
  colliders,
  hotspots,
  initialNpcs,
  modalOpen,
  carryingAnim = null,
  transientAnim = null,
  activeSeat = null,
  onStandUpSeat,
  onExit,
  headerActions,
  bottomBar,
  renderSvgScene,
  children,
}) => {
  const { activePanel, setActivePanel, pushToast } = useApartment();
  const { appearance } = useCharacterState();
  const { settings: mobileSettings, shouldShowTouchControls, mobileHubOpen } = useMobile();

  const [pos, setPos] = useState({ x: 720, y: 792 });
  const [facing, setFacing] = useState<CharacterFacing>('back');
  const [isMoving, setIsMoving] = useState(false);
  const [isSprinting, setIsSprinting] = useState(false);
  const [clickTarget, setClickTarget] = useState<{ x: number; y: number } | null>(null);
  const [npcs, setNpcs] = useState<InteriorNpcAgent[]>(initialNpcs);

  const heldKeysRef = useRef<Set<NormalizedMoveKey>>(new Set());
  const touchDirRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const touchRunRef = useRef(false);
  const posRef = useRef(pos);
  const clickTargetRef = useRef(clickTarget);
  const activeSeatRef = useRef(activeSeat);

  const uiLocked = activePanel !== null || mobileHubOpen || modalOpen;
  const uiLockedRef = useRef(uiLocked);

  posRef.current = pos;
  clickTargetRef.current = clickTarget;
  activeSeatRef.current = activeSeat;
  uiLockedRef.current = uiLocked;

  const animCtrlRef = useRef(new CharacterAnimationController());
  const [animTick, setAnimTick] = useState({ frame: 0, blinking: false });

  // Sync Sriya's position cleanly when sitting or standing up
  useEffect(() => {
    if (activeSeat) {
      setClickTarget(null);
      setPos({ x: activeSeat.seatX, y: activeSeat.seatY });
      setFacing(activeSeat.facing ?? 'front');
    }
  }, [activeSeat]);

  const handleStandUp = () => {
    if (!activeSeat || !onStandUpSeat) return;
    const safe = findNearestWalkablePoint(
      activeSeat.standX,
      activeSeat.standY,
      bounds,
      colliders,
      APARTMENT_FOOT_SPEC
    );
    setPos(safe);
    setFacing('front');
    onStandUpSeat();
  };

  // Clear stuck keys when menus open / release trapped focus when menus close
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

  // Nearest hotspot or exit door
  const nearestPrompt = useMemo(() => {
    if (activeSeat) {
      return {
        label: 'Click to Stand Up',
        onActivate: handleStandUp,
      };
    }
    if (Math.hypot(pos.x - 720, pos.y - 838) < 76) {
      return {
        label: `${exitLabel}`,
        onActivate: onExit,
      };
    }
    let best: StoreHotspot | null = null;
    let bestDist = Infinity;
    for (const h of hotspots) {
      const r = h.radius ?? 120;
      const d = Math.hypot(pos.x - h.x, pos.y - h.y);
      if (d < r && d < bestDist) {
        bestDist = d;
        best = h;
      }
    }
    if (best) {
      return {
        label: `${best.label}`,
        onActivate: best.onActivate,
      };
    }
    return null;
  }, [pos.x, pos.y, activeSeat, hotspots, exitLabel, onExit]);

  const triggerInteract = () => {
    if (nearestPrompt) {
      nearestPrompt.onActivate();
    } else {
      pushToast(icon, `Walk close to any display, counter, or seat in ${title}!`);
    }
  };

  // Dedicated Keyboard Handler (disabled automatically while modals/inputs are active)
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
      if (uiLockedRef.current || isInput(e.target)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const k = e.key.toLowerCase();
      if (activeSeatRef.current) {
        if (k === ' ' || k === 'e' || e.key === 'Escape') {
          e.preventDefault();
          e.stopImmediatePropagation();
          handleStandUp();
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
  }, [nearestPrompt]);

  // 60fps Walk, Collision & Interior NPC Loop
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
            bounds,
            colliders,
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
              bounds,
              colliders,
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

      const desiredAnim: CharacterAnimState =
        transientAnim ??
        (activeSeatRef.current
          ? activeSeatRef.current.anim ?? 'SITTING'
          : carryingAnim
          ? carryingAnim
          : movingNow
          ? sprintNow
            ? 'RUNNING'
            : 'WALKING'
          : 'IDLE');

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
  }, [bounds, colliders, carryingAnim, transientAnim]);

  const handleFloorClick = (e: React.MouseEvent<SVGRectElement>) => {
    if (activeSeat) {
      handleStandUp();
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
      x: Math.max(bounds.minX, Math.min(bounds.maxX, loc.x)),
      y: Math.max(bounds.minY, Math.min(bounds.maxY, loc.y)),
    });
  };

  const currentAnimState: CharacterAnimState =
    transientAnim ??
    (activeSeat
      ? activeSeat.anim ?? 'SITTING'
      : carryingAnim
      ? carryingAnim
      : isMoving
      ? isSprinting
        ? 'RUNNING'
        : 'WALKING'
      : 'IDLE');

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center overflow-hidden"
      style={{ backgroundColor: bgColor }}
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full select-none"
        role="img"
        aria-label={title}
      >
        {/* Store-specific interior architecture, displays & interactive zones */}
        {renderSvgScene({ pos, handleFloorClick, activeSeat })}

        {/* Live Animated Interior NPCs */}
        {npcs.map((npc) => (
          <g key={npc.id} transform={`translate(${Math.round(npc.x)}, ${Math.round(npc.y)})`}>
            <ellipse cx="0" cy="4" rx="18" ry="6" fill="#303B60" opacity="0.18" />
            <rect
              x="-14"
              y="-36"
              width="28"
              height="34"
              rx="8"
              fill={npc.outfitColor}
              stroke="#303B60"
              strokeWidth="1.5"
            />
            <rect x="-10" y={npc.step === 0 ? -4 : -2} width="8" height="10" rx="2" fill="#303B60" />
            <rect x="2" y={npc.step === 1 ? -4 : -2} width="8" height="10" rx="2" fill="#303B60" />
            <rect
              x="-16"
              y="-66"
              width="32"
              height="32"
              rx="10"
              fill={npc.hairColor}
              stroke="#303B60"
              strokeWidth="1.5"
            />
            <rect x="-11" y="-58" width="22" height="20" rx="6" fill="#FFE0C8" />
            <circle cx={npc.facingLeft ? -6 : -3} cy="-48" r="2" fill="#303B60" />
            <circle cx={npc.facingLeft ? 3 : 6} cy="-48" r="2" fill="#303B60" />
            {npc.chatBubble && (
              <g transform="translate(0, -86)">
                <rect
                  x="-90"
                  y="-12"
                  width="180"
                  height="20"
                  rx="10"
                  fill="#FFFFFF"
                  stroke={accentColor}
                  strokeWidth="1.3"
                />
                <text
                  x="0"
                  y="1"
                  textAnchor="middle"
                  fill="#303B60"
                  fontFamily="sans-serif"
                  fontSize="8"
                  fontWeight="bold"
                >
                  {npc.name}: {npc.chatBubble}
                </text>
              </g>
            )}
          </g>
        ))}

        {/* Playable Sriya Character */}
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

        {/* Glass Exit Door Back to City Street */}
        <g
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          onClick={onExit}
        >
          <rect
            x="634"
            y="832"
            width="172"
            height="58"
            rx="14"
            fill="#FFFDF9"
            stroke={accentColor}
            strokeWidth="3"
          />
          <text
            x="720"
            y="856"
            textAnchor="middle"
            fill={accentColor}
            fontFamily="'Silkscreen', monospace"
            fontSize="9"
            fontWeight="bold"
          >
            EXIT TO CITY
          </text>
          <text
            x="720"
            y="874"
            textAnchor="middle"
            fill="#303B60"
            fontFamily="sans-serif"
            fontSize="9"
            fontWeight="bold"
          >
            Blossom Street ↓
          </text>
        </g>

        {/* Proximity Prompt Pill */}
        {nearestPrompt && !uiLocked && (
          <g transform={`translate(${Math.round(pos.x)}, ${Math.round(pos.y - 165)})`}>
            <rect x="-134" y="-16" width="268" height="28" rx="14" fill="#303B60" opacity="0.93" />
            <text
              x="0"
              y="2"
              textAnchor="middle"
              fill="#FFF8F5"
              fontFamily="'Silkscreen', monospace"
              fontSize="8"
            >
              {nearestPrompt.label}
            </text>
          </g>
        )}
      </svg>

      {/* Top Floating Store Bar */}
      <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40 flex flex-wrap items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-2xl glass-pastel border border-white shadow-lg max-w-[96vw]">
        <span className="font-pixel text-[9.5px] px-1.5" style={{ color: accentColor }}>
          {icon} {title.toUpperCase()}
        </span>
        {headerActions}
        <button
          type="button"
          onClick={onExit}
          className="px-3 py-1.5 rounded-xl bg-[#303B60] text-white font-pixel text-[9px] flex items-center gap-1"
        >
          <LogOut className="w-3 h-3" /> Exit
        </button>
      </div>

      {/* Optional Seated / Quick Action Bar */}
      {bottomBar && !uiLocked && bottomBar}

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
              onAction={() => hotspots[0]?.onActivate()}
              onRunChange={(running) => {
                touchRunRef.current = running;
                setIsSprinting(running);
              }}
              onOpenPhone={() => setActivePanel('iphone')}
              onOpenInventory={onExit}
            />
          </div>
        </div>
      )}

      {/* Store-specific interactive modals */}
      {children}
    </div>
  );
};
