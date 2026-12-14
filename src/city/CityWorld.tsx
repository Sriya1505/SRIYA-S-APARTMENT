import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence } from 'framer-motion';
import {
  Bike,
  Camera,
  ClipboardList,
  Home,
  Map as MapIcon,
  Navigation,
} from 'lucide-react';
import { CharacterAnimationController } from '../character/CharacterAnimationController';
import { CITY_FOOT_SPEC } from '../character/CharacterCollision';
import {
  NormalizedMoveKey,
  computeCharacterMovement,
  normalizeMovementKey,
  releaseTrappedFocus,
} from '../character/CharacterMovement';
import { CharacterSpriteSvg } from '../character/CharacterSprite';
import { useCharacterState } from '../character/CharacterStateManager';
import { useApartment } from '../context/ApartmentContext';
import { useCustomization } from '../editor/CustomizationContext';
import { CollisionDebugOverlay } from '../engine/CollisionDebugOverlay';
import { MobileActionControls } from '../mobile/MobileActionControls';
import { useMobile } from '../mobile/MobileContext';
import { VirtualJoystick } from '../mobile/VirtualJoystick';
import { usePersonal } from '../personal/PersonalContext';
import { CharacterFacing } from '../types/apartment';
import { CityBuilding } from './CityBuilding';
import { CITY_VIEW_H, CITY_VIEW_W, computeCityCamera } from './CityCamera';
import { CityCameraModal } from './CityCameraModal';
import { useCity } from './CityContext';
import { CityLocationModal } from './CityLocationModal';
import { CityMap } from './CityMap';
import { CityNPC } from './CityNPC';
import { CityStreetDecor } from './CityStreetDecor';
import {
  CITY_WALK_BOUNDS,
  getCityMoveSpeed,
  resolveCityMovement,
  resolveSafeCityPoint,
} from './CityPlayerController';
import { CityNpcDialogueModal, CityQuestModal } from './CityQuestNpcModal';
import {
  CITY_COLLIDERS,
  CITY_LOCATIONS,
  CITY_NPCS,
  CITY_QUESTS,
  CITY_WORLD_H,
  CITY_WORLD_W,
  getCityLocation,
} from './cityData';
import { CityLocationId, CityNpcDef } from './cityTypes';
import {
  LiveNpcState,
  LiveVehicleState,
  computeNpcPositions,
  createInitialVehicles,
  stepVehicles,
} from './NPCBehaviorSystem';
import { CafeInterior } from './cafe/CafeInterior';
import { CityGymEnvironment } from './citygym/CityGymEnvironment';
import { ShoppingMall } from './mall/ShoppingMall';
import { SakuraParkEnvironment } from './park/SakuraParkEnvironment';
import { ArtStationeryInterior } from './stores/ArtStationeryInterior';
import { BeautySalonInterior } from './stores/BeautySalonInterior';
import { BookstoreInterior } from './stores/BookstoreInterior';
import { CinemaArcadeInterior } from './stores/CinemaArcadeInterior';
import { FlowerShopInterior } from './stores/FlowerShopInterior';
import { FoodStreetInterior } from './stores/FoodStreetInterior';
import { GroceryInterior } from './stores/GroceryInterior';

export const CityWorld: React.FC = () => {
  const {
    state,
    activePanel,
    setActivePanel,
    navigateToRoom,
    debugCollisions,
    pushToast,
  } = useApartment();
  const { setShopOpen } = useCustomization();
  const { appearance } = useCharacterState();
  const { snapApartmentPhoto } = usePersonal();
  const {
    settings: mobileSettings,
    viewportWidth,
    viewportHeight,
    deviceLayout,
    shouldShowTouchControls,
    mobileHubOpen,
  } = useMobile();

  const {
    playerX,
    playerY,
    playerFacing,
    setPlayerPosition,
    discoveredLocations,
    discoverLocation,
    guidedDestination,
    setGuidedDestination,
    ownedTransports,
    activeTransport,
    setActiveTransport,
    carryingShoppingBags,
    carryingBouquet,
    placeBouquetAtHome,
    completedQuestIds,
  } = useCity();

  const [pos, setPos] = useState(() => resolveSafeCityPoint(playerX, playerY));
  const [facing, setFacing] = useState<CharacterFacing>(playerFacing);
  const [isMoving, setIsMoving] = useState(false);
  const [isSprinting, setIsSprinting] = useState(false);
  const [clickTarget, setClickTarget] = useState<{ x: number; y: number } | null>(null);

  // Active City Modals & Walkable Interiors (isolated from street movement!)
  const [activeInterior, setActiveInterior] = useState<
    | 'cafe'
    | 'mall'
    | 'bookstore'
    | 'grocery'
    | 'salon'
    | 'flower-shop'
    | 'cinema'
    | 'food-street'
    | 'tea-house'
    | 'park'
    | 'city-gym'
    | null
  >(null);
  const [carriedStreetDrink, setCarriedStreetDrink] = useState<string | null>(null);
  const [openLocationId, setOpenLocationId] = useState<CityLocationId | null>(null);
  const [openNpc, setOpenNpc] = useState<CityNpcDef | null>(null);
  const [showCityMap, setShowCityMap] = useState(false);
  const [showQuests, setShowQuests] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);

  // Live animated vehicles & NPCs
  const [vehicles, setVehicles] = useState<LiveVehicleState[]>(() => createInitialVehicles());
  const [npcs, setNpcs] = useState<LiveNpcState[]>(() => computeNpcPositions(0));

  const heldKeysRef = useRef<Set<NormalizedMoveKey>>(new Set());
  const touchDirRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const fingerDragRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const cityPointerRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    dragging: boolean;
  } | null>(null);
  const justDraggedCityRef = useRef(false);
  const touchRunRef = useRef(false);
  const posRef = useRef(pos);
  const facingRef = useRef(facing);
  const clickTargetRef = useRef(clickTarget);
  const pendingLocationRef = useRef<CityLocationId | null>(null);
  const activateLocationRef = useRef<(id: CityLocationId) => void>(() => {});
  const transportRef = useRef(activeTransport);
  const uiLocked =
    activePanel !== null ||
    mobileHubOpen ||
    activeInterior !== null ||
    openLocationId !== null ||
    openNpc !== null ||
    showCityMap ||
    showQuests ||
    showCameraModal;
  const uiLockedRef = useRef(uiLocked);

  posRef.current = pos;
  facingRef.current = facing;
  clickTargetRef.current = clickTarget;
  transportRef.current = activeTransport;
  uiLockedRef.current = uiLocked;

  const animCtrlRef = useRef(new CharacterAnimationController());
  const [animTick, setAnimTick] = useState({ frame: 0, blinking: false });

  // Clear stuck inputs when any modal opens & release trapped focus when modals close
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

  // Persist Sriya's city coordinates smoothly
  useEffect(() => {
    const id = window.setTimeout(() => {
      setPlayerPosition(Math.round(pos.x), Math.round(pos.y), facing);
    }, 260);
    return () => window.clearTimeout(id);
  }, [pos.x, pos.y, facing, setPlayerPosition]);

  // Nearest interactive building doorway
  const nearestLocation = useMemo(() => {
    let best: (typeof CITY_LOCATIONS)[number] | null = null;
    let bestDist = 115;
    for (const loc of CITY_LOCATIONS) {
      const d = Math.hypot(pos.x - loc.doorX, pos.y - loc.doorY);
      if (d < bestDist) {
        bestDist = d;
        best = loc;
      }
    }
    return best;
  }, [pos.x, pos.y]);

  // Nearest city NPC
  const nearestNpc = useMemo(() => {
    let best: CityNpcDef | null = null;
    let bestDist = 92;
    for (const live of npcs) {
      const d = Math.hypot(pos.x - live.x, pos.y - live.y);
      if (d < bestDist) {
        bestDist = d;
        best = CITY_NPCS.find((n) => n.id === live.id) ?? null;
      }
    }
    return best;
  }, [pos.x, pos.y, npcs]);

  // Automatically discover city locations as Sriya walks near them!
  useEffect(() => {
    for (const loc of CITY_LOCATIONS) {
      if (discoveredLocations.includes(loc.id)) continue;
      if (Math.hypot(pos.x - loc.doorX, pos.y - loc.doorY) < 190) {
        discoverLocation(loc.id);
        pushToast(loc.icon, `Discovered ${loc.name}!`);
      }
    }
    if (guidedDestination) {
      const g = getCityLocation(guidedDestination);
      if (Math.hypot(pos.x - g.doorX, pos.y - g.doorY) < 120) {
        setGuidedDestination(null);
        pushToast('🎉', `Arrived at ${g.shortName}!`);
      }
    }
  }, [pos.x, pos.y, discoveredLocations, discoverLocation, guidedDestination, setGuidedDestination, pushToast]);

  const handleReturnHome = () => {
    if (carryingBouquet) {
      placeBouquetAtHome();
      pushToast('💐', 'Placed your fresh bouquet in a pastel vase at home!');
    }
    pushToast('🏡', "Returning to Sriya's APT #15 ♡ Entrance!");
    navigateToRoom('exterior', { x: 1180, y: 740 });
  };

  const activateLocation = (id: CityLocationId) => {
    discoverLocation(id);
    if (id === 'apartment-gate') {
      handleReturnHome();
      return;
    }
    const walkableInteriors: Record<
      string,
      {
        key:
          | 'cafe'
          | 'mall'
          | 'bookstore'
          | 'grocery'
          | 'salon'
          | 'flower-shop'
          | 'cinema'
          | 'food-street'
          | 'tea-house'
          | 'park'
          | 'city-gym';
        icon: string;
        msg: string;
      }
    > = {
      cafe: { key: 'cafe', icon: '☁️', msg: 'Entered ☁️ SRIYA CLOUD CAFE ♡ — A little cloud of happiness in every cup!' },
      mall: { key: 'mall', icon: '🛍️', msg: 'Entered Dreamlight Luxury Mall — explore SRIYA BOUTIQUE ♡, NIKE ♡, ROLEX, SEPHORA & 8 more flagship stores! ✨' },
      bookstore: { key: 'bookstore', icon: '📚', msg: 'Entered Starlight Bookstore — browse shelves or sit in the reading corner! 📖' },
      grocery: { key: 'grocery', icon: '🥕', msg: 'Entered Blossom Fresh Supermarket — restock your Apartment Fridge & Pantry! 🛒' },
      salon: { key: 'salon', icon: '💇‍♀️', msg: 'Entered LUXURY SALON ♡ — enjoy complimentary hair, makeup, facial spa & nail styling! ✨' },
      'flower-shop': { key: 'flower-shop', icon: '💐', msg: 'Entered Petal & Bloom Flower Shop — craft custom bouquets & collect plants! 🌸' },
      cinema: { key: 'cinema', icon: '🎬', msg: 'Entered Pastel Cinema & Arcade — watch official YouTube or play 4 arcade games! 🎮' },
      'food-street': { key: 'food-street', icon: '🍛', msg: 'Entered Blossom Food Street — explore 8 sizzling stalls & lantern tables! 🏮' },
      'tea-house': { key: 'tea-house', icon: '🎨', msg: 'Entered Pastel Palette Art & Stationery Shop — supplies sync to Study Room! 🖌️' },
      park: { key: 'park', icon: '🎠', msg: 'Welcome to SRIYA PARK ♡ — swim, ride the Ferris wheel, play mini-games & explore!' },
      'city-gym': { key: 'city-gym', icon: '🏋️‍♀️', msg: 'Welcome to CAMEL CREW GYM! Owner & Head Trainer Khalid is ready for your workout 💪' },
    };

    const target = walkableInteriors[id];
    if (target) {
      setOpenLocationId(null);
      setActiveInterior(target.key);
      pushToast(target.icon, target.msg);
      return;
    }
    setOpenLocationId(id);
  };
  activateLocationRef.current = activateLocation;

  // Dedicated Open City Keyboard Listener (isolated when modals are open!)
  useEffect(() => {
    const isInput = (el: EventTarget | null) => {
      const n = el as HTMLElement | null;
      return !!n && (n.tagName === 'INPUT' || n.tagName === 'TEXTAREA' || n.tagName === 'SELECT');
    };

    const clearCityInputs = () => {
      heldKeysRef.current.clear();
      touchDirRef.current = { dx: 0, dy: 0 };
      touchRunRef.current = false;
      setIsSprinting(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (openLocationId) return setOpenLocationId(null);
        if (openNpc) return setOpenNpc(null);
        if (showCityMap) return setShowCityMap(false);
        if (showQuests) return setShowQuests(false);
        return;
      }
      if (uiLockedRef.current || isInput(e.target)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const moveKey = normalizeMovementKey(e);
      if (moveKey) {
        if (e.key.startsWith('Arrow')) e.preventDefault();
        if (moveKey !== 'shift') setClickTarget(null);
        heldKeysRef.current.add(moveKey);
        if (moveKey === 'shift') setIsSprinting(true);
        return;
      }

      const k = e.key.toLowerCase();
      if (k === 'e' && !e.repeat) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (nearestLocation) {
          activateLocation(nearestLocation.id);
        } else if (nearestNpc) {
          setOpenNpc(nearestNpc);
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

    const onVisibility = () => {
      if (document.hidden) clearCityInputs();
    };

    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearCityInputs);
    window.addEventListener('contextmenu', clearCityInputs);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearCityInputs);
      window.removeEventListener('contextmenu', clearCityInputs);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [openLocationId, openNpc, showCityMap, showQuests, nearestLocation, nearestNpc]);

  // Unified 60fps City Game Loop (Player movement + Collisions + NPCs + Moving Vehicles!)
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    let elapsedSec = 0;
    let npcAcc = 0;

    const tick = (now: number) => {
      const dtMs = Math.min(50, Math.max(1, now - last));
      const dt = dtMs / 1000;
      last = now;
      elapsedSec += dt;

      let movingNow = false;
      let sprintNow = false;

      if (!uiLockedRef.current) {
        const keys = heldKeysRef.current;
        let vx = touchDirRef.current.dx + fingerDragRef.current.dx;
        let vy = touchDirRef.current.dy + fingerDragRef.current.dy;
        const mag = Math.hypot(vx, vy);
        if (mag > 1) {
          vx /= mag;
          vy /= mag;
        }
        if (keys.has('left')) vx -= 1;
        if (keys.has('right')) vx += 1;
        if (keys.has('up')) vy -= 1;
        if (keys.has('down')) vy += 1;
        sprintNow = keys.has('shift') || touchRunRef.current;

        const speed = getCityMoveSpeed(transportRef.current, sprintNow);

        if (Math.abs(vx) > 0.01 || Math.abs(vy) > 0.01) {
          const move = computeCharacterMovement(
            { vx, vy, running: sprintNow, customSpeed: speed },
            dt
          );
          const res = resolveCityMovement(posRef.current.x, posRef.current.y, move.dx, move.dy);
          setPos({ x: res.x, y: res.y });
          if (move.direction) setFacing(move.direction);
          movingNow = true;
        } else if (clickTargetRef.current) {
          const target = clickTargetRef.current;
          const diffX = target.x - posRef.current.x;
          const diffY = target.y - posRef.current.y;
          const dist = Math.hypot(diffX, diffY);
          if (dist < 22) {
            setClickTarget(null);
            const pendingId = pendingLocationRef.current;
            if (pendingId) {
              pendingLocationRef.current = null;
              activateLocationRef.current(pendingId);
            }
          } else {
            const stepDist = Math.min(dist, speed * dt);
            const res = resolveCityMovement(
              posRef.current.x,
              posRef.current.y,
              (diffX / dist) * stepDist,
              (diffY / dist) * stepDist
            );
            setPos({ x: res.x, y: res.y });
            if (Math.abs(diffX) >= Math.abs(diffY)) {
              setFacing(diffX < 0 ? 'left' : 'right');
            } else {
              setFacing(diffY < 0 ? 'back' : 'front');
            }
            movingNow = true;
            if (res.blocked) {
              setClickTarget(null);
              const pendingId = pendingLocationRef.current;
              if (pendingId) {
                const targetLoc = getCityLocation(pendingId);
                if (Math.hypot(res.x - targetLoc.doorX, res.y - targetLoc.doorY) < 165) {
                  pendingLocationRef.current = null;
                  activateLocationRef.current(pendingId);
                } else {
                  pendingLocationRef.current = null;
                }
              }
            }
          }
        }
      }

      setIsMoving(movingNow);

      // Update Sriya's sprite frame
      const animState = movingNow
        ? sprintNow || transportRef.current !== 'walk'
          ? 'RUNNING'
          : 'WALKING'
        : 'IDLE';
      const nextTick = animCtrlRef.current.update(dtMs, animState);
      setAnimTick((prev) =>
        prev.frame === nextTick.frame && prev.blinking === nextTick.blinking ? prev : nextTick
      );

      // Step living city vehicles & patrol NPCs
      setVehicles((prev) => stepVehicles(prev, dt, posRef.current.x, posRef.current.y));
      npcAcc += dt;
      if (npcAcc >= 0.08) {
        npcAcc = 0;
        setNpcs(computeNpcPositions(elapsedSec));
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const cityAspect = Math.max(0.4, Math.min(2.4, viewportWidth / Math.max(1, viewportHeight)));
  const cityViewH =
    deviceLayout === 'mobile-landscape' ? 760 : CITY_VIEW_H;
  const cityViewW =
    deviceLayout === 'mobile-portrait'
      ? Math.max(460, Math.min(CITY_VIEW_W, Math.round(cityViewH * cityAspect)))
      : deviceLayout === 'mobile-landscape'
        ? Math.max(760, Math.min(CITY_VIEW_W, Math.round(cityViewH * cityAspect)))
        : deviceLayout === 'tablet' && cityAspect < 1.15
          ? Math.max(720, Math.min(CITY_VIEW_W, Math.round(cityViewH * cityAspect)))
          : CITY_VIEW_W;

  const { camX, camY } = computeCityCamera(pos.x, pos.y, cityViewW, cityViewH);
  const isNight = state.timeOfDay === 'night';
  const isEvening = state.timeOfDay === 'evening';
  const isRain = state.weather === 'rain';

  const cycleOwnedTransport = () => {
    const idx = ownedTransports.indexOf(activeTransport);
    const next = ownedTransports[(idx + 1) % ownedTransports.length];
    setActiveTransport(next);
    pushToast(
      next === 'scooter' ? '🛵' : next === 'bicycle' ? '🚲' : '🚶‍♀️',
      `Transport mode: ${next.toUpperCase()}`
    );
  };

  const clientToCitySvg = (svg: SVGSVGElement, clientX: number, clientY: number) => {
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    return ctm ? pt.matrixTransform(ctm.inverse()) : { x: posRef.current.x, y: posRef.current.y };
  };

  const handleCityPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (uiLockedRef.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    cityPointerRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      dragging: false,
    };
  };

  const handleCityPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const cp = cityPointerRef.current;
    if (!cp || cp.pointerId !== e.pointerId) return;
    if (uiLockedRef.current) {
      cityPointerRef.current = null;
      fingerDragRef.current = { dx: 0, dy: 0 };
      return;
    }
    if (!cp.dragging && Math.hypot(e.clientX - cp.startX, e.clientY - cp.startY) >= 14) {
      cp.dragging = true;
      setClickTarget(null);
      pendingLocationRef.current = null;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
    if (cp.dragging) {
      const loc = clientToCitySvg(e.currentTarget, e.clientX, e.clientY);
      const dx = loc.x - posRef.current.x;
      const dy = loc.y - posRef.current.y;
      const d = Math.hypot(dx, dy);
      fingerDragRef.current = d < 18 ? { dx: 0, dy: 0 } : { dx: dx / d, dy: dy / d };
    }
  };

  const endCityPointer = (e: React.PointerEvent<SVGSVGElement>) => {
    const cp = cityPointerRef.current;
    if (!cp || cp.pointerId !== e.pointerId) return;
    const wasDrag = cp.dragging;
    cityPointerRef.current = null;
    fingerDragRef.current = { dx: 0, dy: 0 };
    if (wasDrag) {
      justDraggedCityRef.current = true;
      window.setTimeout(() => {
        justDraggedCityRef.current = false;
      }, 120);
    }
  };

  const handleSvgGroundClick = (e: React.MouseEvent<SVGRectElement>) => {
    if (justDraggedCityRef.current) return;
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    const loc = clientToCitySvg(svg, e.clientX, e.clientY);
    pendingLocationRef.current = null;
    setClickTarget({ x: loc.x, y: loc.y });
  };

  // Prevent background page scroll while inside any dedicated full-screen venue
  useEffect(() => {
    if (!activeInterior) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [activeInterior]);

  // DEDICATED TRUE FULL-SCREEN PORTAL FOR ALL CITY VENUES
  // Completely unmounts/hides the outdoor city street so ZERO split-screen or city bleed-through can ever occur!
  if (activeInterior) {
    const interiorNode = (
      <div
        className="fixed inset-0 z-[45] w-[100vw] h-[100dvh] overflow-hidden"
        style={{ width: '100vw', height: '100dvh' }}
      >
        {activeInterior === 'cafe' && (
          <CafeInterior
            onExitToCity={(drinkName) => {
              setActiveInterior(null);
              setPos(resolveSafeCityPoint(570, 504));
              setFacing('front');
              if (drinkName) {
                setCarriedStreetDrink(drinkName);
                pushToast('☕', `Stepped onto Sakura Street carrying ${drinkName} ♡`);
              } else {
                pushToast('🌸', 'Stepped out onto Blossom City Street!');
              }
            }}
          />
        )}

        {activeInterior === 'mall' && (
          <ShoppingMall
            onExitToCity={() => {
              setActiveInterior(null);
              setPos(resolveSafeCityPoint(1065, 504));
              setFacing('front');
              pushToast(
                '🛍️',
                carryingShoppingBags
                  ? 'Stepped out of Dreamlight Mall with your pastel shopping bags! ♡'
                  : 'Stepped out onto Blossom City Street!'
              );
            }}
          />
        )}

        {activeInterior === 'bookstore' && (
          <BookstoreInterior
            onExitToCity={() => {
              setActiveInterior(null);
              setPos(resolveSafeCityPoint(1545, 504));
              setFacing('front');
              pushToast('📚', 'Stepped out of Starlight Bookstore onto Blossom Street!');
            }}
          />
        )}

        {activeInterior === 'grocery' && (
          <GroceryInterior
            onExitToCity={() => {
              setActiveInterior(null);
              setPos(resolveSafeCityPoint(1970, 504));
              setFacing('front');
              pushToast('🥕', 'Stepped out of Blossom Fresh Supermarket onto Blossom Street!');
            }}
          />
        )}

        {activeInterior === 'salon' && (
          <BeautySalonInterior
            onExitToCity={() => {
              setActiveInterior(null);
              setPos(resolveSafeCityPoint(2410, 504));
              setFacing('front');
              pushToast('💇‍♀️', 'Stepped out of LUXURY SALON ♡ looking radiant! ✨');
            }}
          />
        )}

        {activeInterior === 'flower-shop' && (
          <FlowerShopInterior
            onExitToCity={() => {
              setActiveInterior(null);
              setPos(resolveSafeCityPoint(1765, 804));
              setFacing('back');
              pushToast('💐', 'Stepped out of Petal & Bloom Flower Shop onto South Avenue!');
            }}
          />
        )}

        {activeInterior === 'cinema' && (
          <CinemaArcadeInterior
            onExitToCity={() => {
              setActiveInterior(null);
              setPos(resolveSafeCityPoint(1350, 804));
              setFacing('back');
              pushToast('🎬', 'Stepped out of Pastel Cinema & Arcade onto South Avenue!');
            }}
          />
        )}

        {activeInterior === 'food-street' && (
          <FoodStreetInterior
            onExitToCity={() => {
              setActiveInterior(null);
              setPos(resolveSafeCityPoint(2575, 804));
              setFacing('back');
              pushToast('🍛', 'Stepped out of Blossom Food Street onto South Avenue!');
            }}
          />
        )}

        {activeInterior === 'tea-house' && (
          <ArtStationeryInterior
            onExitToCity={() => {
              setActiveInterior(null);
              setPos(resolveSafeCityPoint(2150, 804));
              setFacing('back');
              pushToast('🎨', 'Stepped out of ART & STATIONERY ♡!');
            }}
          />
        )}

        {activeInterior === 'park' && (
          <SakuraParkEnvironment
            onExitToCity={() => {
              setActiveInterior(null);
              setPos(resolveSafeCityPoint(400, 800));
              setFacing('back');
              pushToast('🌸', 'Stepped out of SRIYA PARK ♡ onto Blossom Boulevard!');
            }}
          />
        )}

        {activeInterior === 'city-gym' && (
          <CityGymEnvironment
            onExitToCity={() => {
              setActiveInterior(null);
              setPos(resolveSafeCityPoint(925, 804));
              setFacing('back');
              pushToast('🏋️‍♀️', 'Stepped out of CAMEL CREW GYM feeling strong! Great session with Khalid 💪');
            }}
          />
        )}
      </div>
    );
    return typeof document !== 'undefined' ? createPortal(interiorNode, document.body) : interiorNode;
  }

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      {/* Main Scrollable Open City SVG Viewport (Responsive Portrait & Landscape Camera + Finger Drag) */}
      <svg
        viewBox={`${camX} ${camY} ${cityViewW} ${cityViewH}`}
        preserveAspectRatio="xMidYMid slice"
        onPointerDown={handleCityPointerDown}
        onPointerMove={handleCityPointerMove}
        onPointerUp={endCityPointer}
        onPointerCancel={endCityPointer}
        style={{ touchAction: 'none' }}
        className="w-full h-full select-none block"
        role="img"
        aria-label="Sriya's World Open Pastel City"
      >
        <defs>
          <linearGradient id="openCitySky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop
              offset="0%"
              stopColor={isNight ? '#151B3B' : isEvening ? '#FF9FCB' : '#9BD5FF'}
            />
            <stop
              offset="100%"
              stopColor={isNight ? '#2B3568' : isEvening ? '#FFE6D4' : '#EBF6FF'}
            />
          </linearGradient>
        </defs>

        {/* Sky & Neighborhood Background */}
        <rect x="0" y="0" width={CITY_WORLD_W} height="340" fill="url(#openCitySky)" />
        {/* Pastel Clouds */}
        {!isNight &&
          [260, 820, 1460, 2120, 2600].map((cx, i) => (
            <g key={cx} opacity="0.88" className="animate-welcome-cloud">
              <rect x={cx} y={54 + (i % 2) * 28} width="120" height="28" rx="14" fill="#FFF8F5" />
              <rect x={cx + 26} y={38 + (i % 2) * 28} width="66" height="26" rx="13" fill="#FFFFFF" />
            </g>
          ))}

        {/* Clickable Walkable Sidewalks & Grass Ground */}
        <rect
          x="0"
          y="330"
          width={CITY_WORLD_W}
          height={CITY_WORLD_H - 330}
          fill={isNight ? '#242B4F' : '#F6ECFB'}
          onClick={handleSvgGroundClick}
          style={{ cursor: 'pointer' }}
        />

        {/* North & South Pastel Sidewalks */}
        <rect
          x="0"
          y="464"
          width={CITY_WORLD_W}
          height="112"
          fill={isNight ? '#313966' : '#FFF8F5'}
          onClick={handleSvgGroundClick}
        />
        <rect
          x="0"
          y="742"
          width={CITY_WORLD_W}
          height="104"
          fill={isNight ? '#313966' : '#FFF8F5'}
          onClick={handleSvgGroundClick}
        />

        {/* Central Blossom Boulevard Road (y = 576..742) */}
        <rect
          x="0"
          y="576"
          width={CITY_WORLD_W}
          height="166"
          fill={isNight ? '#1D223D' : '#CBD5E1'}
          onClick={handleSvgGroundClick}
        />
        <line
          x1="0"
          y1="659"
          x2={CITY_WORLD_W}
          y2="659"
          stroke="#FFF8F5"
          strokeWidth="4"
          strokeDasharray="34 26"
        />

        {/* Pedestrian Crosswalks */}
        {[400, 1065, 1765, 2410].map((cwX) => (
          <g key={cwX} style={{ pointerEvents: 'none' }}>
            {[586, 612, 638, 668, 694, 720].map((cy) => (
              <rect key={cy} x={cwX - 30} y={cy} width="60" height="14" rx="3" fill="#FFF8F5" opacity="0.85" />
            ))}
          </g>
        ))}

        {/* Rain Puddles when raining */}
        {isRain &&
          [480, 920, 1480, 2040, 2480].map((px) => (
            <ellipse key={px} cx={px} cy="528" rx="34" ry="10" fill="#75BDF5" opacity="0.45" />
          ))}

        {/* Pastel Street Lamps & Glowing Night Cones */}
        {[340, 790, 1340, 1750, 2190, 2640].map((lx) => (
          <g key={lx} style={{ pointerEvents: 'none' }}>
            {isNight && <circle cx={lx} cy="500" r="56" fill="#FFE082" opacity="0.22" />}
            <rect x={lx - 3} y="492" width="6" height="58" fill="#303B60" />
            <circle cx={lx} cy="492" r="9" fill={isNight ? '#FFE082' : '#FF9FCB'} stroke="#FFF8F5" strokeWidth="2" />
          </g>
        ))}

        {/* Pastel Japanese-Inspired Open City Horizon, Lanterns, Traffic Lights, Cherry Blossoms & Rain */}
        <CityStreetDecor isNight={isNight} isEvening={isEvening} isRain={isRain} />

        {/* All 14 City Buildings, Sakura Park & Bus Stops */}
        {CITY_LOCATIONS.map((loc) => (
          <CityBuilding
            key={loc.id}
            loc={loc}
            isNear={nearestLocation?.id === loc.id}
            isGuided={guidedDestination === loc.id}
            isNight={isNight}
            onClick={() => {
              const dist = Math.hypot(pos.x - loc.doorX, pos.y - loc.doorY);
              if (dist < 155) {
                pendingLocationRef.current = null;
                activateLocation(loc.id);
              } else {
                pendingLocationRef.current = loc.id;
                setClickTarget({ x: loc.doorX, y: loc.doorY });
                pushToast('🚶‍♀️', `Walking to ${loc.shortName}...`);
              }
            }}
          />
        ))}

        {/* Moving Pastel Cars, Bus & Taxi on Boulevard */}
        {vehicles.map((v) => (
          <g key={v.id} transform={`translate(${Math.round(v.x)}, ${Math.round(v.y)})`} style={{ pointerEvents: 'none' }}>
            <rect
              x="0"
              y="0"
              width={v.w}
              height={v.h}
              rx="10"
              fill={
                v.kind === 'bus'
                  ? '#A8D8FF'
                  : v.kind === 'taxi'
                  ? '#FFD166'
                  : v.kind === 'car-pink'
                  ? '#FF9FCB'
                  : '#75BDF5'
              }
              stroke="#303B60"
              strokeWidth="2.5"
            />
            <rect x="10" y="6" width={v.w - 20} height="13" rx="4" fill="#FFF8F5" opacity="0.88" />
            <circle cx="18" cy={v.h} r="7" fill="#303B60" />
            <circle cx={v.w - 18} cy={v.h} r="7" fill="#303B60" />
          </g>
        ))}

        {/* All 8 Animated Living City NPCs */}
        {npcs.map((live) => {
          const def = CITY_NPCS.find((n) => n.id === live.id);
          if (!def) return null;
          return (
            <CityNPC
              key={def.id}
              def={def}
              live={live}
              isNear={nearestNpc?.id === def.id}
              onClick={() => setOpenNpc(def)}
            />
          );
        })}

        {/* Click-to-Walk Destination Ring */}
        {clickTarget && (
          <ellipse
            cx={clickTarget.x}
            cy={clickTarget.y}
            rx="16"
            ry="6"
            fill="none"
            stroke="#FF6FAD"
            strokeWidth="3"
            className="animate-hotspot-ring"
          />
        )}

        {/* Sriya's Bicycle or Scooter Sprite Underneath Her When Riding */}
        {activeTransport !== 'walk' && (
          <g transform={`translate(${Math.round(pos.x)}, ${Math.round(pos.y + 4)})`} style={{ pointerEvents: 'none' }}>
            <circle cx="-18" cy="0" r="10" fill="none" stroke="#303B60" strokeWidth="3" />
            <circle cx="18" cy="0" r="10" fill="none" stroke="#303B60" strokeWidth="3" />
            <rect
              x="-20"
              y="-14"
              width="40"
              height="10"
              rx="5"
              fill={activeTransport === 'scooter' ? '#FF9FCB' : '#A8D8FF'}
              stroke="#303B60"
              strokeWidth="2"
            />
          </g>
        )}

        {/* LIVE PLAYABLE SRIYA CHARACTER SPRITE */}
        <g style={{ pointerEvents: 'none' }}>
          <CharacterSpriteSvg
            x={pos.x}
            y={activeTransport === 'walk' ? pos.y : pos.y - 10}
            appearance={appearance}
            animState={
              carriedStreetDrink
                ? 'HOLDING_COFFEE'
                : carryingShoppingBags
                ? 'CARRYING_BAGS'
                : isMoving
                ? isSprinting
                  ? 'RUNNING'
                  : 'WALKING'
                : 'IDLE'
            }
            direction={facing}
            frame={animTick.frame}
            blinking={animTick.blinking}
            scale={1.85}
            showShadow={activeTransport === 'walk'}
          />
          {/* Shopping Bag & Custom Flower Bouquet Carried Visuals */}
          {carryingShoppingBags && (
            <g transform={`translate(${Math.round(pos.x + 22)}, ${Math.round(pos.y - 36)})`}>
              <rect x="0" y="4" width="14" height="16" rx="3" fill="#FF6FAD" stroke="#FFF8F5" strokeWidth="1.5" />
              <path d="M 3 4 Q 7 -2 11 4" fill="none" stroke="#FFF8F5" strokeWidth="1.5" />
            </g>
          )}
          {carryingBouquet && (
            <g transform={`translate(${Math.round(pos.x - 34)}, ${Math.round(pos.y - 44)})`}>
              <polygon points="4,18 14,18 11,4 7,4" fill="#FFF8F5" />
              <circle cx="6" cy="4" r="4" fill="#FF6FAD" />
              <circle cx="12" cy="4" r="4" fill="#A8D8FF" />
              <circle cx="9" cy="0" r="4" fill="#FFD166" />
            </g>
          )}
        </g>

        {/* Floating Proximity Prompt ("Click to enter ... / talk to ...") */}
        {(nearestLocation || nearestNpc) && !uiLocked && (
          <g
            transform={`translate(${Math.round(pos.x)}, ${Math.round(pos.y - 128)})`}
            className="interactive-hotspot"
            onClick={() => {
              if (nearestLocation) activateLocation(nearestLocation.id);
              else if (nearestNpc) setOpenNpc(nearestNpc);
            }}
          >
            <rect
              x="-118"
              y="-18"
              width="236"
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
              {nearestLocation
                ? `${nearestLocation.shortName}`
                : `Talk to ${nearestNpc?.name}`}
            </text>
          </g>
        )}
        {/* Developer-Only City Collision Debug Overlay (OFF during normal gameplay) */}
        {debugCollisions && (
          <CollisionDebugOverlay
            walkBounds={CITY_WALK_BOUNDS}
            colliders={CITY_COLLIDERS.map((r, i) => ({
              id: `city-col-${i}`,
              label: i < CITY_COLLIDERS.length - 1 ? `Building ${i + 1}` : 'Koi Pond',
              x: r.x,
              y: r.y,
              w: r.w,
              h: r.h,
              category: 'static',
            }))}
            doors={CITY_LOCATIONS.map((loc) => ({
              id: loc.id,
              label: loc.shortName,
              x: loc.doorX,
              y: loc.doorY - 18,
              spawnX: loc.doorX,
              spawnY: loc.doorY,
            }))}
            playerX={pos.x}
            playerY={pos.y}
            footSpec={CITY_FOOT_SPEC}
            legendOffsetX={Math.round(camX + 20)}
            legendOffsetY={Math.round(camY + 62)}
          />
        )}
      </svg>

      {/* FLOATING CITY CONTROLS BAR (Compact scrollable strip on narrow phones!) */}
      {activeInterior === null && (
      <div className="fixed top-14 sm:top-16 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl glass-pastel border border-white shadow-lg max-w-[96vw] overflow-x-auto flex-nowrap sm:flex-wrap sm:justify-center">
        <button
          onClick={() => setShowCityMap(true)}
          className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px] flex items-center gap-1 shadow-sm"
        >
          <MapIcon className="w-3.5 h-3.5" /> City Map ({discoveredLocations.length}/{CITY_LOCATIONS.length})
        </button>

        <button
          onClick={() => setShowQuests(true)}
          className="px-3 py-1.5 rounded-xl bg-white text-[#303B60] border border-[#CDBBFF] font-pixel text-[9px] flex items-center gap-1"
        >
          <ClipboardList className="w-3.5 h-3.5 text-[#8E6DE0]" /> Quests ({completedQuestIds.length}/{CITY_QUESTS.length})
        </button>

        <button
          onClick={cycleOwnedTransport}
          className="px-3 py-1.5 rounded-xl bg-[#D9EEFF] text-[#303B60] font-pixel text-[9px] flex items-center gap-1"
          title="Switch between walking, pastel bicycle, or scooter!"
        >
          <Bike className="w-3.5 h-3.5 text-[#5BA4E6]" /> {activeTransport.toUpperCase()}
        </button>

        <button
          onClick={() => setShowCameraModal(true)}
          className="px-2.5 py-1.5 rounded-xl bg-white text-[#303B60] border border-[#FF9FCB]/60 font-pixel text-[9px] flex items-center gap-1"
          title="Open iPhone 15 City Photography Camera"
        >
          <Camera className="w-3.5 h-3.5 text-[#FF6FAD]" /> Camera
        </button>

        <button
          onClick={handleReturnHome}
          className="px-3 py-1.5 rounded-xl bg-[#303B60] text-white font-pixel text-[9px] flex items-center gap-1"
        >
          <Home className="w-3.5 h-3.5" /> APT #15 ♡
        </button>

        {guidedDestination && (
          <span className="px-2.5 py-1 rounded-xl bg-[#FFF0F7] text-[#FF6FAD] text-[10px] font-bold flex items-center gap-1">
            <Navigation className="w-3 h-3" /> Follow ★ {getCityLocation(guidedDestination).shortName}
          </span>
        )}
      </div>
      )}

      {/* Mobile Contextual Building Door Enter Button */}
      {shouldShowTouchControls && !uiLocked && nearestLocation && (
        <div
          style={{ bottom: 'calc(8.6rem + env(safe-area-inset-bottom, 0px))' }}
          className="fixed left-1/2 -translate-x-1/2 z-30 pointer-events-auto"
        >
          <button
            type="button"
            onClick={() => activateLocation(nearestLocation.id)}
            className="px-4 py-2 rounded-full bg-gradient-to-r from-[#FF6FAD] via-[#FF8EBF] to-[#75BDF5] text-white border-2 border-white shadow-xl font-pixel text-[9px] flex items-center gap-1.5 active:scale-95 transition"
          >
            <span>ENTER {nearestLocation.shortName.toUpperCase()} ♡</span>
          </button>
        </div>
      )}

      {/* Mobile Touch Controls for Open City World */}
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
              onInteract={() => {
                if (nearestLocation) {
                  activateLocation(nearestLocation.id);
                } else if (nearestNpc) {
                  setOpenNpc(nearestNpc);
                } else {
                  pushToast('🏙️', 'Walk close to a shop doorway or NPC to interact!');
                }
              }}
              onAction={cycleOwnedTransport}
              onRunChange={(running) => {
                touchRunRef.current = running;
                setIsSprinting(running);
              }}
              onOpenPhone={() => setActivePanel('iphone')}
              onOpenInventory={() => setShowCityMap(true)}
              interactLabel={nearestLocation ? 'Enter ♡' : nearestNpc ? 'Talk' : 'Interact'}
            />
          </div>
        </div>
      )}

      {/* Interactive City Modals */}
      <AnimatePresence>
        {openLocationId && (
          <CityLocationModal
            locationId={openLocationId}
            onClose={() => setOpenLocationId(null)}
            onOpenGroceryFull={() => {
              setOpenLocationId(null);
              setActivePanel('kitchen-grocery');
            }}
            onOpenShopFull={() => {
              setOpenLocationId(null);
              setShopOpen(true);
            }}
            onRideTransitTo={(destId) => {
              const dest = getCityLocation(destId);
              if (destId === 'apartment-gate') {
                handleReturnHome();
              } else {
                setPos({ x: dest.doorX, y: dest.doorY });
                discoverLocation(destId);
              }
            }}
          />
        )}

        {openNpc && <CityNpcDialogueModal npc={openNpc} onClose={() => setOpenNpc(null)} />}
        {showCityMap && <CityMap onClose={() => setShowCityMap(false)} />}
        {showQuests && <CityQuestModal onClose={() => setShowQuests(false)} />}
        {showCameraModal && (
          <CityCameraModal
            locationLabel={nearestLocation?.shortName ?? 'Sakura Blossom Boulevard'}
            timeOfDay={state.timeOfDay}
            weather={state.weather}
            appearance={appearance}
            onCapture={(caption, accent) => {
              snapApartmentPhoto({
                roomName: nearestLocation?.name ?? 'Pastel Blossom City',
                timeOfDay: state.timeOfDay,
                weather: state.weather,
                caption,
                accent,
              });
              pushToast('📸', 'Saved City Photo to Sriya’s Blue iPhone 15 Gallery!');
            }}
            onClose={() => setShowCameraModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
