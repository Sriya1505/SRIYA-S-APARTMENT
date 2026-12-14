import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  MessageCircle,
  ShoppingBag,
  Sparkles,
  UserPlus,
  UtensilsCrossed,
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
import { useKitchen } from '../../kitchen/CookingController';
import { MobileActionControls } from '../../mobile/MobileActionControls';
import { useMobile } from '../../mobile/MobileContext';
import { VirtualJoystick } from '../../mobile/VirtualJoystick';
import { usePersonal } from '../../personal/PersonalContext';
import { CharacterFacing } from '../../types/apartment';
import { useWorld } from '../../world/WorldContext';
import { useCity } from '../CityContext';
import {
  CartEntry,
  FOOD_STALLS,
  FoodInventoryItem,
  FoodStallSpec,
  FoodStreetEventMode,
  FoodStreetPersistedState,
  evaluateFoodAchievements,
  loadFoodStreetState,
  saveFoodStreetState,
} from './foodStreetData';
import { useFullViewportWidth } from '../useFullViewportWidth';
import { FoodInventoryAndEventsModal } from './FoodInventoryAndEventsModal';
import { FoodOrderModal } from './FoodOrderModal';
import {
  DINING_TABLES,
  DiningSeatSpec,
  DiningTableSpec,
  DiningTableSvg,
  FOOD_STREET_COLLIDERS,
  FOOD_STREET_WORLD_H,
  FOOD_STREET_WORLD_W,
  FoodStallSvg,
  MarketNpcAgent,
  MarketNpcSprite,
  createInitialMarketNpcs,
  stepMarketNpcs,
} from './FoodStreetScene';
import { PixelFoodSprite } from './PixelFoodArt';

interface BlossomFoodStreetProps {
  onExitToCity: () => void;
}

const MARKET_BOUNDS = {
  minX: 54,
  maxX: FOOD_STREET_WORLD_W - 54,
  minY: 554,
  maxY: 846,
};

export const BlossomFoodStreet: React.FC<BlossomFoodStreetProps> = ({ onExitToCity }) => {
  const { state, activePanel, setActivePanel, pushToast } = useApartment();
  const { appearance } = useCharacterState();
  const { addGroceryToKitchen } = useKitchen();
  const { snapApartmentPhoto } = usePersonal();
  const { collectCityItem, completeCityQuest } = useCity();
  const { logWorldActivity } = useWorld();
  const { settings: mobileSettings, shouldShowTouchControls, mobileHubOpen } = useMobile();

  // Persisted Food Street state (virtual coins, empty-start transactions, inventory, achievements, event theme)
  const [fsState, setFsState] = useState<FoodStreetPersistedState>(() => loadFoodStreetState());
  useEffect(() => {
    saveFoodStreetState(fsState);
  }, [fsState]);

  // UI & Dining States
  const [openStall, setOpenStall] = useState<FoodStallSpec | null>(null);
  const [bagModalTab, setBagModalTab] = useState<'inventory' | 'transactions' | 'events' | 'photo' | null>(null);
  const [talkingNpc, setTalkingNpc] = useState<MarketNpcAgent | null>(null);
  const [seatPickerTable, setSeatPickerTable] = useState<DiningTableSpec | null>(null);
  const [seatedState, setSeatedState] = useState<{
    table: DiningTableSpec;
    seat: DiningSeatSpec;
    placedFoodId: string | null;
    dirtyTable: boolean;
  } | null>(null);
  const [carriedItemId, setCarriedItemId] = useState<string | null>(null);
  const [invitedFriend, setInvitedFriend] = useState<MarketNpcAgent | null>(null);
  const [transientAnim, setTransientAnim] = useState<CharacterAnimState | null>(null);

  // Movement & NPC states
  const [pos, setPos] = useState({ x: 340, y: 626 });
  const [facing, setFacing] = useState<CharacterFacing>('back');
  const [isMoving, setIsMoving] = useState(false);
  const [isSprinting, setIsSprinting] = useState(false);
  const [walkTarget, setWalkTarget] = useState<{ x: number; y: number } | null>(null);
  const [npcs, setNpcs] = useState<MarketNpcAgent[]>(() => createInitialMarketNpcs());
  const [envTick, setEnvTick] = useState(0);

  const heldKeysRef = useRef<Set<NormalizedMoveKey>>(new Set());
  const touchDirRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const touchRunRef = useRef(false);
  const posRef = useRef(pos);
  const walkTargetRef = useRef(walkTarget);

  const anyModalOpen =
    activePanel !== null ||
    mobileHubOpen ||
    openStall !== null ||
    bagModalTab !== null ||
    talkingNpc !== null ||
    seatPickerTable !== null;
  const movementLocked = anyModalOpen || seatedState !== null;
  const movementLockedRef = useRef(movementLocked);

  posRef.current = pos;
  walkTargetRef.current = walkTarget;
  movementLockedRef.current = movementLocked;

  const animCtrlRef = useRef(new CharacterAnimationController());
  const [animTick, setAnimTick] = useState({ frame: 0, blinking: false });

  useEffect(() => {
    const id = window.setInterval(() => setEnvTick((t) => (t + 1) % 24), 260);
    return () => window.clearInterval(id);
  }, []);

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

  const carriedItem = useMemo(
    () => fsState.inventory.find((i) => i.id === carriedItemId) ?? fsState.inventory[0] ?? null,
    [fsState.inventory, carriedItemId]
  );

  const placedFoodItem = useMemo(
    () =>
      seatedState?.placedFoodId
        ? fsState.inventory.find((i) => i.id === seatedState.placedFoodId) ?? null
        : null,
    [seatedState?.placedFoodId, fsState.inventory]
  );

  // Achievement helper wrapper
  const commitFsUpdate = useCallback(
    (updater: (prev: FoodStreetPersistedState) => FoodStreetPersistedState) => {
      setFsState((prev) => {
        const updated = updater(prev);
        const { nextState, newlyUnlocked } = evaluateFoodAchievements(updated);
        for (const ach of newlyUnlocked) {
          window.setTimeout(
            () => pushToast('🏆', `Unlocked "${ach.title}" (${ach.unlocksText})!`),
            300
          );
        }
        return nextState;
      });
    },
    [pushToast]
  );

  // Confirm stall order (100% FREE — logs order & adds freshly cooked food to inventory!)
  const handleConfirmPurchase = useCallback(
    (params: {
      stall: FoodStallSpec;
      cart: CartEntry[];
      orderMode: 'dine-in' | 'takeaway';
    }): boolean => {
      const { stall, cart, orderMode } = params;
      if (cart.length === 0) return false;

      let firstNewId: string | null = null;
      const summaryText = cart.map((c) => `${c.item.name} ×${c.qty}`).join(', ');
      const totalCount = cart.reduce((s, c) => s + c.qty, 0);

      commitFsUpdate((prev) => {
        const nowIso = new Date().toISOString();

        const nextInventory = [...prev.inventory];
        for (const entry of cart) {
          const existingIdx = nextInventory.findIndex(
            (inv) => inv.dishId === entry.item.id && inv.orderMode === orderMode
          );
          if (existingIdx >= 0) {
            nextInventory[existingIdx] = {
              ...nextInventory[existingIdx],
              qty: nextInventory[existingIdx].qty + entry.qty,
            };
            if (!firstNewId) firstNewId = nextInventory[existingIdx].id;
          } else {
            const newId = `fs-inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
            if (!firstNewId) firstNewId = newId;
            nextInventory.unshift({
              id: newId,
              dishId: entry.item.id,
              stallId: stall.id,
              name: entry.item.name,
              spriteKey: entry.item.spriteKey,
              isDrink: Boolean(entry.item.isDrink),
              isVeg: entry.item.isVeg,
              qty: entry.qty,
              bitesLeft: 4,
              orderMode,
              linkedKitchenIngredient: entry.item.linkedKitchenIngredient,
              purchasedAt: nowIso,
            });
          }
        }

        const nextStalls = prev.orderedStallIds.includes(stall.id)
          ? prev.orderedStallIds
          : [...prev.orderedStallIds, stall.id];

        return {
          ...prev,
          inventory: nextInventory,
          orderedStallIds: nextStalls,
          transactions: [
            {
              id: `fs-tx-${Date.now()}`,
              dateISO: nowIso,
              stallId: stall.id,
              stallName: stall.name,
              orderMode,
              itemsSummary: summaryText,
              itemCount: totalCount,
              totalCoins: 0,
              balanceAfter: 0,
            },
            ...prev.transactions,
          ].slice(0, 100),
        };
      });

      if (firstNewId) setCarriedItemId(firstNewId);
      collectCityItem(summaryText, `Blossom Food Street · ${stall.name}`);
      completeCityQuest('q-food');
      logWorldActivity(`Ordered ${summaryText} at ${stall.name}`);
      pushToast('🏮', `Free order confirmed! Watching ${stall.vendorName} cook fresh... ♡`);
      return true;
    },
    [commitFsUpdate, collectCityItem, completeCityQuest, logWorldActivity, pushToast]
  );

  // Consume a bite/sip of a dish (updates food inventory & triggers EATING/DRINKING animation!)
  const handleConsumeBite = useCallback(
    (item: FoodInventoryItem) => {
      setTransientAnim(item.isDrink ? 'DRINKING' : 'EATING');
      window.setTimeout(() => setTransientAnim(null), 1500);

      const nextBites = item.bitesLeft - 1;
      if (nextBites <= 0) {
        commitFsUpdate((prev) => {
          const nextInv = prev.inventory
            .map((inv) => {
              if (inv.id !== item.id) return inv;
              if (inv.qty > 1) {
                return { ...inv, qty: inv.qty - 1, bitesLeft: 4 };
              }
              return null;
            })
            .filter((x): x is FoodInventoryItem => x !== null);

          const nextEaten = prev.eatenDishIds.includes(item.dishId)
            ? prev.eatenDishIds
            : [...prev.eatenDishIds, item.dishId];

          return {
            ...prev,
            inventory: nextInv,
            eatenDishIds: nextEaten,
            dinedWithFriendCount: invitedFriend
              ? prev.dinedWithFriendCount + 1
              : prev.dinedWithFriendCount,
          };
        });
        if (seatedState && seatedState.placedFoodId === item.id) {
          setSeatedState((prev) =>
            prev ? { ...prev, placedFoodId: null, dirtyTable: true } : null
          );
        }
        pushToast('✨', `Finished your delicious ${item.name}! So tasty ♡`);
      } else {
        setFsState((prev) => ({
          ...prev,
          inventory: prev.inventory.map((inv) =>
            inv.id === item.id ? { ...inv, bitesLeft: nextBites } : inv
          ),
        }));
        pushToast(
          item.isDrink ? '🥤' : '🍽️',
          `Enjoying ${item.name}... (${nextBites} ${item.isDrink ? 'sips' : 'bites'} left ♡)`
        );
      }
    },
    [commitFsUpdate, invitedFriend, seatedState, pushToast]
  );

  const handlePackToKitchen = useCallback(
    (item: FoodInventoryItem) => {
      addGroceryToKitchen(item.linkedKitchenIngredient, 2);
      setFsState((prev) => ({
        ...prev,
        inventory: prev.inventory
          .map((inv) => (inv.id === item.id ? (inv.qty > 1 ? { ...inv, qty: inv.qty - 1 } : null) : inv))
          .filter((x): x is FoodInventoryItem => x !== null),
      }));
      pushToast('🥡', `Packed ${item.name} takeaway to your Apartment Kitchen Fridge! ♡`);
    },
    [addGroceryToKitchen, pushToast]
  );

  // Sit on a selected table seat
  const sitAtSeat = useCallback(
    (table: DiningTableSpec, seat: DiningSeatSpec) => {
      setSeatPickerTable(null);
      setWalkTarget(null);
      setPos({ x: seat.seatX, y: seat.seatY });
      setFacing(seat.facing);
      setSeatedState({
        table,
        seat,
        placedFoodId: carriedItem ? carriedItem.id : null,
        dirtyTable: false,
      });
      pushToast('🪑', `Seated at ${table.name} (${seat.label}) ♡`);
    },
    [carriedItem, pushToast]
  );

  const standUpFromTable = useCallback(() => {
    if (!seatedState) return;
    setPos({ x: seatedState.seat.standX, y: seatedState.seat.standY });
    setFacing('front');
    setSeatedState(null);
  }, [seatedState]);

  // Nearest stall, dining table & NPC proximity checks
  const nearestStall = useMemo(() => {
    if (seatedState) return null;
    let best: { stall: FoodStallSpec; dist: number } | null = null;
    for (const st of FOOD_STALLS) {
      const cx = st.x + st.w / 2;
      const dist = Math.hypot(pos.x - cx, pos.y - 565);
      if (dist <= 130 && (!best || dist < best.dist)) {
        best = { stall: st, dist };
      }
    }
    return best?.stall ?? null;
  }, [pos.x, pos.y, seatedState]);

  const nearestTable = useMemo(() => {
    if (seatedState) return null;
    let best: { table: DiningTableSpec; dist: number } | null = null;
    for (const t of DINING_TABLES) {
      const cx = t.x + t.w / 2;
      const cy = t.y + t.h / 2;
      const dist = Math.hypot(pos.x - cx, pos.y - cy);
      if (dist <= 135 && (!best || dist < best.dist)) {
        best = { table: t, dist };
      }
    }
    return best?.table ?? null;
  }, [pos.x, pos.y, seatedState]);

  const nearestNpc = useMemo(() => {
    if (seatedState) return null;
    let best: { npc: MarketNpcAgent; dist: number } | null = null;
    for (const npc of npcs) {
      const dist = Math.hypot(pos.x - npc.x, pos.y - npc.y);
      if (dist <= 90 && (!best || dist < best.dist)) {
        best = { npc, dist };
      }
    }
    return best?.npc ?? null;
  }, [pos.x, pos.y, npcs, seatedState]);

  const triggerInteract = useCallback(() => {
    if (seatedState) {
      if (placedFoodItem) {
        handleConsumeBite(placedFoodItem);
      } else {
        standUpFromTable();
      }
      return;
    }
    if (nearestStall) {
      setOpenStall(nearestStall);
      return;
    }
    if (nearestTable) {
      setSeatPickerTable(nearestTable);
      return;
    }
    if (nearestNpc) {
      setTalkingNpc(nearestNpc);
      return;
    }
    pushToast('🏮', 'Walk up to any of the 8 food stalls, dining tables, or friends and click to interact!');
  }, [
    seatedState,
    placedFoodItem,
    handleConsumeBite,
    standUpFromTable,
    nearestStall,
    nearestTable,
    nearestNpc,
    pushToast,
  ]);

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
        if (talkingNpc) {
          setTalkingNpc(null);
          return;
        }
        if (seatPickerTable) {
          setSeatPickerTable(null);
          return;
        }
        if (bagModalTab) {
          setBagModalTab(null);
          return;
        }
        if (openStall) {
          setOpenStall(null);
          return;
        }
        if (seatedState) {
          standUpFromTable();
          return;
        }
        return;
      }

      if (isTyping(e.target)) return;
      if (anyModalOpen) return;

      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        if (seatedState) {
          standUpFromTable();
        } else if (carriedItem) {
          handleConsumeBite(carriedItem);
        }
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
    talkingNpc,
    seatPickerTable,
    bagModalTab,
    openStall,
    seatedState,
    anyModalOpen,
    carriedItem,
    handleConsumeBite,
    standUpFromTable,
    triggerInteract,
  ]);

  const currentAnimState: CharacterAnimState = transientAnim
    ? transientAnim
    : seatedState
    ? 'SITTING'
    : isMoving
    ? carriedItem
      ? 'HOLDING_COFFEE'
      : isSprinting
      ? 'RUNNING'
      : 'WALKING'
    : 'IDLE';

  const currentAnimRef = useRef(currentAnimState);
  currentAnimRef.current = currentAnimState;

  // Main 60fps Movement, Collision & Market NPC loop
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dtMs = Math.min(48, Math.max(8, now - last));
      const dtSec = dtMs / 1000;
      last = now;

      setNpcs((prev) => stepMarketNpcs(prev, dtSec));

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
            customSpeed: running ? WALK_SPEED_WORLD * 1.65 : WALK_SPEED_WORLD * 1.15,
          },
          dtSec
        );

        if (move.moving) {
          const resolved = resolveCharacterCollision(
            posRef.current.x,
            posRef.current.y,
            move.dx,
            move.dy,
            MARKET_BOUNDS,
            FOOD_STREET_COLLIDERS,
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
          if (dist < 12) {
            setWalkTarget(null);
            setIsMoving(false);
          } else {
            const step = Math.min(dist, WALK_SPEED_WORLD * 1.3 * dtSec);
            const resolved = resolveCharacterCollision(
              posRef.current.x,
              posRef.current.y,
              (dx / dist) * step,
              (dy / dist) * step,
              MARKET_BOUNDS,
              FOOD_STREET_COLLIDERS,
              APARTMENT_FOOT_SPEC
            );
            setPos({ x: resolved.x, y: resolved.y });
            if (Math.abs(dx) > Math.abs(dy)) setFacing(dx < 0 ? 'left' : 'right');
            else setFacing(dy < 0 ? 'back' : 'front');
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
  }, [isSprinting]);

  const viewportW = useFullViewportWidth(FOOD_STREET_WORLD_H, FOOD_STREET_WORLD_W);
  const camX = Math.max(0, Math.min(FOOD_STREET_WORLD_W - viewportW, pos.x - viewportW / 2));

  const handleFloorClick = (e: React.MouseEvent<SVGRectElement>) => {
    if (movementLocked) return;
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const wpt = pt.matrixTransform(ctm.inverse());
    setWalkTarget({
      x: Math.max(MARKET_BOUNDS.minX, Math.min(MARKET_BOUNDS.maxX, wpt.x)),
      y: Math.max(MARKET_BOUNDS.minY, Math.min(MARKET_BOUNDS.maxY, wpt.y)),
    });
  };

  // Dynamic Day/Afternoon/Evening/Night + Rain Atmosphere
  const isNight = state.timeOfDay === 'night';
  const isEvening = state.timeOfDay === 'evening';
  const isRaining = state.weather === 'rain';
  const skyTop = isNight ? '#171836' : isEvening ? '#4B366B' : '#A8D8FF';
  const skyMid = isNight ? '#2B2452' : isEvening ? '#E88CB4' : '#D9EEFF';
  const skyBot = isNight ? '#4A366F' : isEvening ? '#FFD19A' : '#FFF3F8';
  const totalInvQty = fsState.inventory.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="fixed inset-0 z-40 bg-[#141830] flex flex-col select-none overflow-hidden">
      {/* ==================== TOP NIGHT MARKET HUD BAR ==================== */}
      <div className="relative z-30 px-3 py-2 bg-gradient-to-r from-[#231F44]/95 via-[#332A5C]/95 to-[#231F44]/95 backdrop-blur-md border-b border-[#FF9FCB]/40 shadow-md flex flex-wrap items-center justify-between gap-2 text-white">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExitToCity}
            className="px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-pixel text-[8.5px] flex items-center gap-1 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Blossom City
          </button>

          <div className="hidden md:block">
            <p className="font-pixel text-[10px] text-[#FFE082] leading-tight">
              🏮 BLOSSOM FOOD STREET &amp; NIGHT MARKET
            </p>
            <p className="text-[10px] text-[#FFD9EB]">
              8 Gourmet Stalls · 8 Dining Zones · {fsState.activeEventMode.replace('-', ' ').toUpperCase()}
              {isRaining ? ' · 🌧️ Rain Shelter Ready' : ''}
            </p>
          </div>
        </div>

        {/* Quick Stall Jump Strip */}
        <div className="flex items-center gap-1 overflow-x-auto max-w-full">
          {FOOD_STALLS.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                if (seatedState) standUpFromTable();
                setPos({ x: st.x + st.w / 2, y: 586 });
                setFacing('back');
                setWalkTarget(null);
              }}
              className="px-2 py-1 rounded-lg bg-white/10 hover:bg-[#FF6FAD] text-[9.5px] font-bold whitespace-nowrap transition"
            >
              {st.name.split(' ')[0]}
            </button>
          ))}
        </div>

        {/* Food Bag, Events & Photo Controls (100% Free Night Market) */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setBagModalTab('inventory')}
            className="px-2.5 py-1.5 rounded-xl bg-[#FF6FAD] hover:bg-[#ef5b9b] text-white font-pixel text-[8.5px] flex items-center gap-1"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Food Bag ({totalInvQty})
          </button>
          <button
            type="button"
            onClick={() => setBagModalTab('events')}
            className="px-2.5 py-1.5 rounded-xl bg-[#8E6DE0] hover:bg-[#7b5ad1] text-white font-pixel text-[8.5px] flex items-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5" /> Events
          </button>
          <button
            type="button"
            onClick={() => setBagModalTab('photo')}
            className="px-2.5 py-1.5 rounded-xl bg-[#5BA4E6] hover:bg-[#4995db] text-white font-pixel text-[8.5px] flex items-center gap-1"
          >
            <Camera className="w-3.5 h-3.5" /> Photo
          </button>
        </div>
      </div>

      {/* ==================== PANORAMIC PASTEL NIGHT MARKET SCENE ==================== */}
      <div className="relative flex-1 w-full h-full overflow-hidden">
        <svg
          viewBox={`${camX} 0 ${viewportW} ${FOOD_STREET_WORLD_H}`}
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full pixel-crisp"
        >
          <defs>
            <linearGradient id="foodNightSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={skyTop} />
              <stop offset="58%" stopColor={skyMid} />
              <stop offset="100%" stopColor={skyBot} />
            </linearGradient>
            <pattern id="marketCobblestone" width="48" height="32" patternUnits="userSpaceOnUse">
              <rect width="48" height="32" fill={isNight ? '#353159' : '#E7DFF2'} />
              <rect x="2" y="2" width="20" height="12" rx="4" fill={isNight ? '#423D6E' : '#F4EEF9'} />
              <rect x="25" y="2" width="20" height="12" rx="4" fill={isNight ? '#3D3766' : '#EFE7F7'} />
              <rect x="12" y="17" width="22" height="12" rx="4" fill={isNight ? '#464175' : '#F8F2FC'} />
              <rect x="37" y="17" width="10" height="12" rx="4" fill={isNight ? '#3B3563' : '#EFE7F7'} />
            </pattern>
          </defs>

          {/* Layered Night/Evening/Day Sky */}
          <rect x="0" y="0" width={FOOD_STREET_WORLD_W} height="548" fill="url(#foodNightSky)" />

          {/* Twinkling Night Stars & Crescent Moon */}
          {(isNight || isEvening) && (
            <g>
              <circle cx="420" cy="82" r="24" fill="#FFF4C2" opacity="0.9" />
              <circle cx="430" cy="76" r="20" fill={skyTop} />
              {[140, 310, 620, 890, 1180, 1520, 1890, 2240, 2610, 2980].map((sx, idx) => (
                <circle
                  key={sx}
                  cx={sx}
                  cy={44 + (idx % 4) * 26}
                  r={envTick % 3 === idx % 3 ? 2.5 : 1.5}
                  fill="#FFF8F5"
                  opacity="0.85"
                />
              ))}
            </g>
          )}

          {/* Background Japanese + Modern Pastel Skyline Silhouette */}
          {[0, 480, 960, 1440, 1920, 2400, 2880].map((bx, i) => (
            <g key={bx} opacity={isNight ? 0.92 : 0.72}>
              <rect x={bx + 20} y="162" width="110" height="220" fill={isNight ? '#241F45' : '#CDBBFF'} />
              <rect x={bx + 150} y="128" width="136" height="254" fill={isNight ? '#1E1A3D' : '#B9CEFF'} />
              <rect x={bx + 305} y="178" width="140" height="204" fill={isNight ? '#2A234E' : '#FFC6E0'} />
              {/* Glowing skyline windows */}
              {[0, 1, 2, 3].map((wy) => (
                <g key={wy}>
                  <rect x={bx + 170} y={148 + wy * 28} width="18" height="14" rx="2" fill="#FFE082" opacity={isNight ? 0.75 : 0.35} />
                  <rect x={bx + 206} y={148 + wy * 28} width="18" height="14" rx="2" fill="#FF9FCB" opacity={isNight ? 0.7 : 0.3} />
                  <rect x={bx + 242} y={148 + wy * 28} width="18" height="14" rx="2" fill="#A8D8FF" opacity={isNight ? 0.75 : 0.35} />
                </g>
              ))}
              {/* Pagoda-inspired curved eaves on every other building */}
              {i % 2 === 0 && (
                <path
                  d={`M ${bx + 12} 166 Q ${bx + 75} 136 ${bx + 138} 166 Z`}
                  fill={isNight ? '#3D2E6B' : '#FF9FCB'}
                />
              )}
            </g>
          ))}

          {/* Cherry Blossom Trees Framing the Night Market */}
          {[36, 430, 800, 1168, 1580, 2024, 2392, 2760, 3145].map((tx, idx) => (
            <g key={tx}>
              <rect x={tx - 8} y="245" width="16" height="130" rx="5" fill="#6E473B" />
              <circle cx={tx - 24} cy="232" r="32" fill="#FFB3D9" />
              <circle cx={tx + 24} cy="228" r="34" fill="#FFC9E5" />
              <circle cx={tx} cy="204" r="38" fill="#FF9FCB" />
              {/* Animated Falling Cherry Blossom Petals */}
              <ellipse
                cx={tx - 16 + ((envTick * 5 + idx * 17) % 44)}
                cy={260 + ((envTick * 12 + idx * 31) % 210)}
                rx="4"
                ry="2.2"
                fill="#FFE0EE"
                opacity="0.85"
              />
            </g>
          ))}

          {/* Overhead Scalloped Fairy Lights + Glowing Pink/Blue/Lavender/Gold Lanterns */}
          {[0, 400, 800, 1200, 1600, 2000, 2400, 2800].map((gx) => (
            <g key={gx}>
              <path
                d={`M ${gx} 112 Q ${gx + 200} 188 ${gx + 400} 112`}
                fill="none"
                stroke="#FFE8A3"
                strokeWidth="2.5"
              />
              {[0.15, 0.32, 0.5, 0.68, 0.85].map((t, i) => {
                const lx = gx + 400 * t;
                const ly = 112 + Math.sin(t * Math.PI) * 38;
                const col = ['#FF6FAD', '#A8D8FF', '#CDBBFF', '#FFD166', '#FF9FCB'][i];
                const sway = envTick % 2 === i % 2 ? 1.5 : -1.5;
                return (
                  <g key={i} transform={`translate(${lx + sway}, ${ly})`}>
                    {/* Soft Lantern Glow Halo */}
                    <circle cx="0" cy="14" r="19" fill={col} opacity={isNight ? 0.24 : 0.12} />
                    <ellipse cx="0" cy="14" rx="10" ry="13" fill={col} stroke="#263052" strokeWidth="1.5" />
                    <ellipse cx="0" cy="14" rx="4.5" ry="7" fill="#FFF8D6" opacity="0.85" />
                    <rect x="-5" y="1" width="10" height="3" fill="#263052" />
                    <rect x="-5" y="25" width="10" height="3" fill="#263052" />
                  </g>
                );
              })}
            </g>
          ))}

          {/* Special Festival / Event Overhead Banner */}
          {fsState.activeEventMode !== 'night-market' && (
            <g>
              <rect x="1360" y="220" width="440" height="36" rx="18" fill="#1E254D" stroke="#FFE082" strokeWidth="2.5" />
              <text x="1580" y="242" textAnchor="middle" fill="#FFE082" fontFamily="'Silkscreen', monospace" fontSize="10.5">
                ✨ {fsState.activeEventMode.replace('-', ' ').toUpperCase()} LIVE! ✨
              </text>
            </g>
          )}

          {/* Cobblestone Walking Promenade */}
          <rect
            x="0"
            y="544"
            width={FOOD_STREET_WORLD_W}
            height={FOOD_STREET_WORLD_H - 544}
            fill="url(#marketCobblestone)"
            onClick={handleFloorClick}
            style={{ cursor: 'pointer' }}
          />
          {/* Warm Lantern Glow Reflections on Cobblestone */}
          {[240, 620, 980, 1340, 1840, 2200, 2580, 2940].map((rx) => (
            <ellipse
              key={rx}
              cx={rx}
              cy="610"
              rx="105"
              ry="24"
              fill={isNight ? '#FF9FCB' : '#FFF8F5'}
              opacity={isNight ? 0.14 : 0.1}
              style={{ pointerEvents: 'none' }}
            />
          ))}

          {/* Wooden Market Benches & Flower Pots */}
          {[362, 1060, 1986, 2722].map((bx) => (
            <g key={bx}>
              <rect x={bx} y="556" width="58" height="16" rx="5" fill="#E5B386" stroke="#263052" strokeWidth="1.5" />
              <circle cx={bx - 16} cy="560" r="10" fill="#58C482" stroke="#263052" strokeWidth="1.3" />
              <circle cx={bx - 16} cy="556" r="4" fill="#FF9FCB" />
            </g>
          ))}

          {/* ==================== ALL 8 INTERACTIVE FOOD STALLS ==================== */}
          {FOOD_STALLS.map((stall) => (
            <FoodStallSvg
              key={stall.id}
              stall={stall}
              isNearest={nearestStall?.id === stall.id}
              isCookingHere={openStall?.id === stall.id}
              tick={envTick}
              isNight={isNight}
              onSelect={(s) => setOpenStall(s)}
            />
          ))}

          {/* ==================== CENTRAL ILLUMINATED SAKURA FOUNTAIN ==================== */}
          <g>
            <ellipse cx="1580" cy="712" rx="78" ry="44" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="3.5" />
            <ellipse cx="1580" cy="710" rx="64" ry="34" fill="#75BDF5" opacity="0.82" />
            <ellipse cx="1580" cy="708" rx="28" ry="15" fill="#FFFDF9" stroke="#CDBBFF" strokeWidth="2" />
            {/* Animated sparkling fountain jets */}
            <path
              d={`M 1580 704 Q 1560 ${664 - (envTick % 2) * 5} 1546 708`}
              fill="none"
              stroke="#EBF6FF"
              strokeWidth="3"
            />
            <path
              d={`M 1580 704 Q 1600 ${664 - (envTick % 2) * 5} 1614 708`}
              fill="none"
              stroke="#EBF6FF"
              strokeWidth="3"
            />
            <circle cx="1580" cy={674 - (envTick % 3) * 3} r="5" fill="#FFFFFF" opacity="0.85" />
          </g>

          {/* ==================== ALL 8 DISTINCT INTERACTIVE DINING ENVIRONMENTS ==================== */}
          {DINING_TABLES.map((table) => (
            <DiningTableSvg
              key={table.id}
              table={table}
              isNearest={nearestTable?.id === table.id}
              isActiveTable={seatedState?.table.id === table.id}
              placedFood={seatedState?.table.id === table.id ? placedFoodItem : null}
              eventMode={fsState.activeEventMode}
              tick={envTick}
              isRaining={isRaining}
              onSelect={(t) => {
                if (seatedState) return;
                setSeatPickerTable(t);
              }}
            />
          ))}

          {/* ==================== ANIMATED MARKET NPCS ==================== */}
          {npcs
            .filter((n) => n.id !== invitedFriend?.id || !seatedState)
            .map((npc) => (
              <MarketNpcSprite
                key={npc.id}
                npc={npc}
                isNearest={nearestNpc?.id === npc.id}
                isRaining={isRaining}
                onTalk={(n) => setTalkingNpc(n)}
              />
            ))}

          {/* Invited Friend Sitting Right Next to Sriya at Her Table! */}
          {seatedState && invitedFriend && (
            <MarketNpcSprite
              npc={{
                ...invitedFriend,
                x: seatedState.table.friendSeat.x,
                y: seatedState.table.friendSeat.y,
                stepPhase: envTick * 0.5,
              }}
              isNearest={false}
              isRaining={isRaining && !seatedState.table.isSheltered}
              onTalk={(n) => setTalkingNpc(n)}
            />
          )}

          {/* Walk Target Marker */}
          {walkTarget && (
            <circle cx={walkTarget.x} cy={walkTarget.y} r="7" fill="#FF9FCB" opacity="0.55" />
          )}

          {/* ==================== SRIYA PLAYABLE CHARACTER SPRITE ==================== */}
          <CharacterSpriteSvg
            appearance={appearance}
            animState={currentAnimState}
            direction={facing}
            frame={animTick.frame}
            blinking={animTick.blinking}
            x={pos.x}
            y={pos.y}
            scale={1.82}
          />

          {/* Dynamic Rain Overlay Streaks */}
          {isRaining && (
            <g style={{ pointerEvents: 'none' }} opacity="0.45">
              {Array.from({ length: 42 }).map((_, i) => {
                const rx = (i * 82 + envTick * 18) % FOOD_STREET_WORLD_W;
                const ry = (i * 53 + envTick * 38) % FOOD_STREET_WORLD_H;
                return (
                  <line
                    key={i}
                    x1={rx}
                    y1={ry}
                    x2={rx - 10}
                    y2={ry + 24}
                    stroke="#D9EEFF"
                    strokeWidth="2"
                  />
                );
              })}
            </g>
          )}
        </svg>

        {/* ==================== SEATED DINING ACTION BAR ==================== */}
        {seatedState && (
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-[95vw] px-4 py-3 rounded-3xl bg-gradient-to-r from-[#FFF8F5]/95 via-[#FFF0F7]/95 to-[#EBF6FF]/95 border-2 border-[#FF9FCB] shadow-2xl flex flex-wrap items-center justify-center gap-2 text-[#263052]">
            <div className="flex items-center gap-1.5 pr-1">
              <UtensilsCrossed className="w-4 h-4 text-[#FF6FAD]" />
              <span className="font-pixel text-[8.5px] text-[#1E254D]">
                {seatedState.table.name}
                {invitedFriend ? ` · with ${invitedFriend.name} ♡` : ''}
              </span>
            </div>

            {placedFoodItem ? (
              <button
                type="button"
                onClick={() => handleConsumeBite(placedFoodItem)}
                className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] hover:bg-[#ef5b9b] text-white font-pixel text-[8.5px] flex items-center gap-1.5 shadow-sm"
              >
                <PixelFoodSprite spriteKey={placedFoodItem.spriteKey} size={20} />
                {placedFoodItem.isDrink ? 'Sip' : 'Eat'} {placedFoodItem.name.slice(0, 14)} (
                {placedFoodItem.bitesLeft})
              </button>
            ) : carriedItem ? (
              <button
                type="button"
                onClick={() =>
                  setSeatedState((prev) =>
                    prev ? { ...prev, placedFoodId: carriedItem.id, dirtyTable: false } : null
                  )
                }
                className="px-3 py-1.5 rounded-xl bg-[#5BA4E6] text-white font-pixel text-[8.5px]"
              >
                Place {carriedItem.name.slice(0, 14)} on Table
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setBagModalTab('inventory')}
                className="px-3 py-1.5 rounded-xl bg-[#F3EBFF] text-[#8E6DE0] font-pixel text-[8.5px]"
              >
                Pick Food from Bag
              </button>
            )}

            {seatedState.dirtyTable && (
              <button
                type="button"
                onClick={() => {
                  setSeatedState((prev) => (prev ? { ...prev, dirtyTable: false } : null));
                  pushToast('✨', 'Cleared the dining table neatly! Ready for dessert ♡');
                }}
                className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 font-pixel text-[8.5px]"
              >
                Clear Table ✨
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                const friends = npcs.filter((n) => n.canInviteToDine);
                const nextFriend =
                  friends[
                    (friends.findIndex((f) => f.id === invitedFriend?.id) + 1) % friends.length
                  ];
                setInvitedFriend(nextFriend);
                pushToast('💬', `${nextFriend.name} joined your table: "${nextFriend.diningQuote}"`);
              }}
              className="px-3 py-1.5 rounded-xl bg-[#EBF6FF] border border-[#75BDF5] text-[#1E254D] font-pixel text-[8.5px] flex items-center gap-1"
            >
              <UserPlus className="w-3 h-3 text-[#5BA4E6]" />
              {invitedFriend ? 'Switch Friend' : 'Invite Friend'}
            </button>

            <button
              type="button"
              onClick={() => setBagModalTab('photo')}
              className="px-2.5 py-1.5 rounded-xl bg-white border border-[#FF9FCB] text-[#FF6FAD] font-pixel text-[8.5px] flex items-center gap-1"
            >
              <Camera className="w-3 h-3" /> Snap
            </button>

            <button
              type="button"
              onClick={standUpFromTable}
              className="px-3 py-1.5 rounded-xl bg-[#1E254D] text-white font-pixel text-[8.5px]"
            >
              Stand Up
            </button>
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
                onAction={() => carriedItem && handleConsumeBite(carriedItem)}
                onRunChange={(running) => {
                  touchRunRef.current = running;
                  setIsSprinting(running);
                }}
                onOpenPhone={() => setActivePanel(activePanel === 'iphone' ? null : 'iphone')}
                onOpenInventory={() => setBagModalTab('inventory')}
              />
            </div>
          </div>
        )}
      </div>

      {/* ==================== MODALS ==================== */}
      {openStall && (
        <FoodOrderModal
          stall={openStall}
          unlockedAllEight={fsState.unlockedAchievementIds.includes('all-eight-stalls')}
          onConfirmPurchase={handleConfirmPurchase}
          onClose={() => setOpenStall(null)}
        />
      )}

      {bagModalTab && (
        <FoodInventoryAndEventsModal
          initialTab={bagModalTab}
          fsState={fsState}
          activeCarriedId={carriedItem?.id ?? null}
          invitedFriendName={invitedFriend?.name ?? null}
          onSelectCarryItem={(item) => {
            setCarriedItemId(item.id);
            if (seatedState) {
              setSeatedState((prev) => (prev ? { ...prev, placedFoodId: item.id } : null));
            }
            pushToast('🍽️', `Holding ${item.name}! Find a table to enjoy ♡`);
          }}
          onConsumeItemNow={handleConsumeBite}
          onPackToKitchen={handlePackToKitchen}
          onSelectEventMode={(mode: FoodStreetEventMode) => {
            setFsState((prev) => ({ ...prev, activeEventMode: mode }));
            pushToast('✨', `Switched Night Market decor to ${mode.replace('-', ' ')}!`);
          }}
          onSnapFoodPhoto={(caption) => {
            snapApartmentPhoto({
              roomName: 'Blossom Food Street & Night Market',
              timeOfDay: state.timeOfDay,
              weather: state.weather,
              caption,
              accent: '#FF9FCB',
            });
            commitFsUpdate((prev) => ({ ...prev, photosTaken: prev.photosTaken + 1 }));
            setTransientAnim('TAKING_PHOTO');
            window.setTimeout(() => setTransientAnim(null), 1200);
            pushToast('📸', 'Saved Night Market Foodie Photo to Sriya’s Blue iPhone 15 Gallery! ♡');
          }}
          onClose={() => setBagModalTab(null)}
        />
      )}

      {/* Select an Available Seat at Dining Table Modal */}
      {seatPickerTable && (
        <div
          className="fixed inset-0 z-50 bg-[#141830]/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSeatPickerTable(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#EBF6FF] border-2 border-white shadow-2xl overflow-hidden text-[#263052]"
          >
            <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/85 to-[#A8D8FF]/85 border-b border-white flex items-center justify-between">
              <h3 className="font-pixel text-xs">🪑 {seatPickerTable.name}</h3>
              <button
                type="button"
                onClick={() => setSeatPickerTable(null)}
                className="p-1.5 rounded-xl bg-white/90"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-2.5">
              <p className="text-xs text-[#6A739C]">
                Choose an available seat to sit down, place your dishes, eat &amp; enjoy the night market!
              </p>
              {seatPickerTable.seats.map((seat) => (
                <button
                  key={seat.id}
                  type="button"
                  onClick={() => sitAtSeat(seatPickerTable, seat)}
                  className="w-full py-2.5 px-4 rounded-2xl bg-white hover:bg-[#FFF0F7] border-2 border-[#FFE0EE] hover:border-[#FF6FAD] text-xs font-bold flex items-center justify-between transition"
                >
                  <span>{seat.label}</span>
                  <span className="font-pixel text-[8.5px] text-[#FF6FAD]">SIT HERE ▶</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* NPC Social Interaction Modal (Talk, Invite Friend to Dine, Snap Photo Together) */}
      {talkingNpc && (
        <div
          className="fixed inset-0 z-50 bg-[#141830]/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setTalkingNpc(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#EBF6FF] border-2 border-white shadow-2xl overflow-hidden text-[#263052]"
          >
            <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/85 via-[#CDBBFF]/75 to-[#A8D8FF]/85 border-b border-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-[#1E254D]" />
                <div>
                  <h3 className="font-pixel text-xs">{talkingNpc.name}</h3>
                  <p className="text-[10px] font-bold text-[#1E254D]/75">{talkingNpc.role}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTalkingNpc(null)}
                className="p-1.5 rounded-xl bg-white/90"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div className="p-3.5 rounded-2xl bg-white border border-[#FFE0EE] text-xs leading-relaxed">
                &ldquo;{talkingNpc.greeting}&rdquo;
              </div>
              <div className="flex flex-wrap gap-2">
                {talkingNpc.canInviteToDine && (
                  <button
                    type="button"
                    onClick={() => {
                      setInvitedFriend(talkingNpc);
                      setTalkingNpc(null);
                      pushToast(
                        '🌸',
                        `Invited ${talkingNpc.name} to dine! Sit at any table to eat together ♡`
                      );
                    }}
                    className="flex-1 py-2.5 rounded-2xl bg-[#FF6FAD] text-white font-pixel text-[8.5px] flex items-center justify-center gap-1.5"
                  >
                    <UserPlus className="w-3.5 h-3.5" /> Invite to Dine Together
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const who = talkingNpc.name;
                    setTalkingNpc(null);
                    snapApartmentPhoto({
                      roomName: 'Blossom Food Street & Night Market',
                      timeOfDay: state.timeOfDay,
                      weather: state.weather,
                      caption: `Night market selfie with ${who} 🏮✨`,
                      accent: '#FF9FCB',
                    });
                    commitFsUpdate((prev) => ({ ...prev, photosTaken: prev.photosTaken + 1 }));
                    pushToast('📸', `Snapped a night market photo with ${who}! Saved to iPhone ♡`);
                  }}
                  className="px-3.5 py-2.5 rounded-2xl bg-[#5BA4E6] text-white font-pixel text-[8.5px] flex items-center gap-1"
                >
                  <Camera className="w-3.5 h-3.5" /> Photo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
