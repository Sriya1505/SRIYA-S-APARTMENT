import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Compass,
  MessageCircle,
  Music,
  ShoppingBag,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useBeautyStudio } from '../../beauty/BeautyStudioContext';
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
import { useCustomization } from '../../editor/CustomizationContext';
import { RectCollider } from '../../engine/collisionSystem';
import { useKitchen } from '../../kitchen/CookingController';
import { MobileActionControls } from '../../mobile/MobileActionControls';
import { useMobile } from '../../mobile/MobileContext';
import { VirtualJoystick } from '../../mobile/VirtualJoystick';
import { usePersonal } from '../../personal/PersonalContext';
import { TimeOfDay } from '../../types/apartment';
import { useWorld } from '../../world/WorldContext';
import { useCity } from '../CityContext';
import { FlagshipProductArtGroup, NikeSwooshPath } from './FlagshipStoreProductArt';
import { LuxuryStoreInteriorView } from './LuxuryStoreInteriorView';
import { useFullViewportWidth } from '../useFullViewportWidth';
import { MallDirectoryAndBagModal, MallModalTab } from './MallDirectoryAndBagModal';
import { PixelMallProductArtGroup } from './PixelMallProductArt';
import {
  DreamlightMallPersistedState,
  LUXURY_MALL_STORES,
  LuxuryMallFloor,
  LuxuryMallProduct,
  LuxuryStoreSpec,
  MallCartEntry,
  MallEventId,
  MallReceiptRecord,
  evaluateMallAchievements,
  loadDreamlightMallState,
  saveDreamlightMallState,
} from './luxuryMallData';

interface ShoppingMallProps {
  onExitToCity: () => void;
}

const WORLD_W = 3200;
const WORLD_H = 900;
const CONCOURSE_BOUNDS = { minX: 60, maxX: WORLD_W - 60, minY: 562, maxY: 852 };

const ATRIUM_COLLIDERS_F1: RectCollider[] = [
  { id: 'dm-fountain', label: 'Grand Atrium Fountain', x: 1490, y: 694, w: 220, h: 74 },
  { id: 'dm-bench-left', label: 'Velvet Lounge Bench', x: 1090, y: 742, w: 120, h: 34 },
  { id: 'dm-bench-right', label: 'Velvet Lounge Bench', x: 1990, y: 742, w: 120, h: 34 },
];

const ATRIUM_COLLIDERS_UPPER: RectCollider[] = [
  { id: 'dm-balcony-rail', label: 'Glass Atrium Balcony', x: 1420, y: 696, w: 360, h: 68 },
  { id: 'dm-bench-left', label: 'Velvet Lounge Bench', x: 1090, y: 742, w: 120, h: 34 },
  { id: 'dm-bench-right', label: 'Velvet Lounge Bench', x: 1990, y: 742, w: 120, h: 34 },
];

interface MallNpc {
  id: string;
  name: string;
  role: string;
  floor: LuxuryMallFloor;
  hair: string;
  outfit: string;
  skin: string;
  carryingBag?: boolean;
  x: number;
  y: number;
  waypoints: { x: number; y: number }[];
  wpIdx: number;
  pause: number;
  greeting: string;
}

function makeInitialMallNpcs(): MallNpc[] {
  return [
    { id: 'mn-riya', name: 'Riya', role: 'Shopping Friend', floor: 1, hair: '#3B2520', outfit: '#FF9FCB', skin: '#F5D2BA', carryingBag: true, x: 640, y: 640, waypoints: [{ x: 320, y: 634 }, { x: 960, y: 642 }, { x: 1320, y: 648 }], wpIdx: 0, pause: 3, greeting: 'The new SRIYA BOUTIQUE ♡ couture gowns & NIKE Air Force 1s are unreal! Want to shop together today? ♡' },
    { id: 'mn-arjun', name: 'Officer Dev', role: 'Mall Security', floor: 1, hair: '#1E2233', outfit: '#33416E', skin: '#E5B493', x: 1370, y: 612, waypoints: [{ x: 1350, y: 612 }, { x: 1850, y: 612 }], wpIdx: 0, pause: 4, greeting: 'Good day Sriya! Escalators and the glass elevator to Floors 2 & 3 are right beside the Grand Fountain.' },
    { id: 'mn-cleaning', name: 'Sanjay', role: 'Cleaning Staff', floor: 1, hair: '#2A2A35', outfit: '#8CCBFF', skin: '#DDA988', x: 1120, y: 790, waypoints: [{ x: 980, y: 792 }, { x: 1450, y: 796 }, { x: 1960, y: 792 }], wpIdx: 0, pause: 3.2, greeting: 'Polishing our ivory marble concourse until it sparkles like a Parisian palace! Watch your step & enjoy shopping ♡' },
    { id: 'mn-couple-a', name: 'Aarav', role: 'Couple Shopper', floor: 1, hair: '#252630', outfit: '#A8D8FF', skin: '#E2B496', carryingBag: true, x: 2290, y: 642, waypoints: [{ x: 2080, y: 636 }, { x: 2640, y: 646 }], wpIdx: 0, pause: 3.5, greeting: 'Diya and I are picking a luxury rose perfume at Jardin de Parfum for our anniversary!' },
    { id: 'mn-couple', name: 'Diya', role: 'Couple Shopper', floor: 1, hair: '#4D3226', outfit: '#CDBBFF', skin: '#F2C6A8', carryingBag: true, x: 2345, y: 646, waypoints: [{ x: 2135, y: 640 }, { x: 2695, y: 650 }], wpIdx: 0, pause: 3.5, greeting: 'Jardin de Parfum just launched Sakura Dawn — it smells like Paris in spring!' },
    { id: 'mn-tech', name: 'Kabir', role: 'Tech & Watch Visitor', floor: 2, hair: '#252630', outfit: '#A8D8FF', skin: '#DFAC8B', carryingBag: true, x: 460, y: 640, waypoints: [{ x: 280, y: 634 }, { x: 880, y: 638 }], wpIdx: 0, pause: 3, greeting: 'Checking out ROLEX Boutique & Lumina Tech Studio on Floor 2 — the curved glass balconies look stunning!' },
    { id: 'mn-family', name: 'Meera', role: 'Beauty Shopper', floor: 2, hair: '#3E2723', outfit: '#FFE082', skin: '#F4CEB4', carryingBag: true, x: 2220, y: 646, waypoints: [{ x: 2040, y: 636 }, { x: 2620, y: 646 }], wpIdx: 0, pause: 4, greeting: 'SEPHORA and Jardin de Parfum on Floor 2 have the dreamiest Dior, Rare Beauty & Tom Ford displays!' },
    { id: 'mn-family-kid', name: 'Tara', role: 'Plush Shopper', floor: 3, hair: '#3E2723', outfit: '#FF9FCB', skin: '#F4CEB4', carryingBag: true, x: 960, y: 650, waypoints: [{ x: 640, y: 640 }, { x: 1180, y: 650 }], wpIdx: 0, pause: 4, greeting: 'Mom let me pick a Giant 6ft Ribbon Teddy Bear from Cloud Plush & Toys on Floor 3!! 🧸✨' },
    { id: 'mn-cafe', name: 'Hana', role: 'Home & Dining Guest', floor: 3, hair: '#2B2240', outfit: '#A7E8C2', skin: '#FAE1CE', x: 580, y: 640, waypoints: [{ x: 320, y: 636 }, { x: 960, y: 644 }], wpIdx: 0, pause: 3.5, greeting: 'Maison Luxury Home’s room vignettes sync straight to your apartment, and Gelato Cloud has 18 flavours!' },
    { id: 'mn-spa', name: 'Zoya', role: 'Fine Dining Guest', floor: 3, hair: '#4A2F27', outfit: '#FFD4E7', skin: '#F6D3BC', carryingBag: true, x: 2560, y: 644, waypoints: [{ x: 2140, y: 638 }, { x: 2860, y: 642 }], wpIdx: 0, pause: 3, greeting: 'Chef Arjun at Étoile Five-Star Dining just served truffle risotto & molten lava cake under the chandeliers ♡' },
  ];
}

export const ShoppingMall: React.FC<ShoppingMallProps> = ({ onExitToCity }) => {
  const { state: aptState, activePanel, setActivePanel, pushToast } = useApartment();
  const { appearance, setOutfit, setShoes, applyAppearance, saveCurrentOutfit } = useCharacterState();
  const { addItemToHome } = useCustomization();
  const { spritzPerfume, applyMakeupProduct, refillProduct } = useBeautyStudio();
  const { addGroceryToKitchen } = useKitchen();
  const { snapApartmentPhoto } = usePersonal();
  const { logWorldActivity } = useWorld();
  const {
    setCarryingShoppingBags,
    collectCityItem,
    collectBouquet,
    collectCosmetic,
    completeCityQuest,
  } = useCity();
  const { shouldShowTouchControls, settings: mobileSettings } = useMobile();

  const [mallState, setMallState] = useState<DreamlightMallPersistedState>(() =>
    loadDreamlightMallState()
  );
  const viewportW = useFullViewportWidth(WORLD_H, WORLD_W);
  const [floor, setFloor] = useState<LuxuryMallFloor>(1);
  const [bag, setBag] = useState<MallCartEntry[]>([]);
  const [enteredStore, setEnteredStore] = useState<LuxuryStoreSpec | null>(null);
  const [storeSectionMemory, setStoreSectionMemory] = useState<Record<string, string>>({});
  const [modalTab, setModalTab] = useState<MallModalTab | null>(null);
  const [guidedStore, setGuidedStore] = useState<LuxuryStoreSpec | null>(null);
  const [activeNpc, setActiveNpc] = useState<MallNpc | null>(null);
  const [shoppingWithFriend, setShoppingWithFriend] = useState(false);

  // Separate Music & Sound FX Controls
  const [mallMusicOn, setMallMusicOn] = useState(false);
  const [sfxOn, setSfxOn] = useState(true);
  const musicCtxRef = useRef<AudioContext | null>(null);

  const playChime = useCallback(
    (freq = 660) => {
      if (!sfxOn) return;
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.26);
        window.setTimeout(() => ctx.close().catch(() => {}), 350);
      } catch {
        // ignore audio restriction
      }
    },
    [sfxOn]
  );

  useEffect(() => {
    if (!mallMusicOn) {
      if (musicCtxRef.current) {
        musicCtxRef.current.close().catch(() => {});
        musicCtxRef.current = null;
      }
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    musicCtxRef.current = ctx;
    const chord = [440, 554.37, 659.25, 880, 739.99, 659.25];
    let i = 0;
    const id = window.setInterval(() => {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = chord[i % chord.length];
      i++;
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.02, ctx.currentTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0006, ctx.currentTime + 1.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.25);
    }, 1250);
    return () => {
      window.clearInterval(id);
      ctx.close().catch(() => {});
      musicCtxRef.current = null;
    };
  }, [mallMusicOn]);

  const commitMall = useCallback(
    (updater: (prev: DreamlightMallPersistedState) => DreamlightMallPersistedState) => {
      setMallState((prev) => {
        const updated = updater(prev);
        const { nextState, newlyUnlocked } = evaluateMallAchievements(updated);
        saveDreamlightMallState(nextState);
        newlyUnlocked.forEach((a) => pushToast('🏆', `Mall Achievement Unlocked: ${a.title} ♡`));
        return nextState;
      });
    },
    [pushToast]
  );

  // Player Movement, Camera & NPCs
  const [playerX, setPlayerX] = useState(1600);
  const [playerY, setPlayerY] = useState(812);
  const [facing, setFacing] = useState<CharacterDirection>('back');
  const [anim, setAnim] = useState<CharacterAnimState>('IDLE');
  const [frame, setFrame] = useState(0);
  const [blinking, setBlinking] = useState(false);
  const [npcs, setNpcs] = useState<MallNpc[]>(() => makeInitialMallNpcs());
  const [shimmerTick, setShimmerTick] = useState(0);

  const posRef = useRef({ x: 1600, y: 812 });
  const targetRef = useRef<{ x: number; y: number } | null>(null);
  const keysRef = useRef<Set<NormalizedMoveKey>>(new Set());
  const shiftRef = useRef(false);
  const joyRef = useRef({ x: 0, y: 0 });
  const animCtrlRef = useRef(new CharacterAnimationController());

  const floorStores = useMemo(
    () => LUXURY_MALL_STORES.filter((s) => s.floor === floor),
    [floor]
  );

  const changeFloor = useCallback(
    (nextFloor: LuxuryMallFloor, via: string) => {
      setFloor(nextFloor);
      playChime(780);
      pushToast('✨', `Arrived on Floor ${nextFloor} via ${via} ♡`);
    },
    [playChime, pushToast]
  );

  const enterStore = useCallback(
    (store: LuxuryStoreSpec) => {
      playChime(880);
      setEnteredStore(store);
      if (guidedStore?.id === store.id) setGuidedStore(null);
      commitMall((prev) => ({
        ...prev,
        visitedStoreIds: prev.visitedStoreIds.includes(store.id)
          ? prev.visitedStoreIds
          : [...prev.visitedStoreIds, store.id],
      }));
    },
    [commitMall, guidedStore, playChime]
  );

  const stations = useMemo(
    () => [
      ...floorStores.map((st) => ({
        id: `store-${st.id}`,
        label: `Enter ${st.name}`,
        x: st.x + st.w / 2,
        y: 576,
        radius: 120,
        onActivate: () => enterStore(st),
      })),
      {
        id: 'escalator-up',
        label: floor < 3 ? `Take Golden Escalator UP to Floor ${floor + 1}` : 'Take Golden Escalator DOWN to Floor 2',
        x: 1380,
        y: 584,
        radius: 95,
        onActivate: () => changeFloor(floor < 3 ? ((floor + 1) as LuxuryMallFloor) : 2, 'Golden Escalator'),
      },
      {
        id: 'glass-elevator',
        label: `Glass Panorama Elevator (Cycle Floor 1 → 2 → 3)`,
        x: 1600,
        y: 584,
        radius: 95,
        onActivate: () => changeFloor(((floor % 3) + 1) as LuxuryMallFloor, 'Glass Panorama Elevator'),
      },
      {
        id: 'escalator-down',
        label: floor > 1 ? `Take Marble Staircase / Escalator DOWN to Floor ${floor - 1}` : 'Take Grand Escalator UP to Floor 2',
        x: 1820,
        y: 584,
        radius: 95,
        onActivate: () => changeFloor(floor > 1 ? ((floor - 1) as LuxuryMallFloor) : 2, 'Grand Atrium Escalator'),
      },
      {
        id: 'digital-kiosk',
        label: 'Digital Mall Guide & Directory (12 Luxury Stores)',
        x: 1600,
        y: 800,
        radius: 100,
        onActivate: () => setModalTab('directory'),
      },
    ],
    [floorStores, floor, enterStore, changeFloor]
  );

  const nearestStation = useMemo(() => {
    let best: (typeof stations)[number] | null = null;
    let bestD = Infinity;
    for (const s of stations) {
      const d = Math.hypot(playerX - s.x, playerY - s.y);
      if (d <= s.radius && d < bestD) {
        best = s;
        bestD = d;
      }
    }
    return best;
  }, [stations, playerX, playerY]);

  // Keyboard Listeners (inactive while inside store interior or directory modal)
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.key === 'Escape') setModalTab(null);
        return;
      }
      if (enteredStore) return;
      if (e.key === 'Escape') {
        setModalTab(null);
        setActiveNpc(null);
        return;
      }
      if (modalTab !== null) return;
      if (e.key === 'Shift') shiftRef.current = true;
      const norm = normalizeMovementKey(e);
      if (norm) {
        releaseTrappedFocus();
        keysRef.current.add(norm);
        targetRef.current = null;
        e.preventDefault();
        return;
      }
      if (e.key === 'e' || e.key === 'E' || e.key === ' ') {
        e.preventDefault();
        if (nearestStation) nearestStation.onActivate();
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
  }, [enteredStore, modalTab, nearestStation]);

  // Concourse Movement & NPC Loop
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setShimmerTick((t) => t + dt * 2.4);

      if (!enteredStore && modalTab === null) {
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
        const mv = computeCharacterMovement({ vx, vy, running: shiftRef.current, customSpeed: WALK_SPEED_WORLD * 1.12 }, dt);
        if (mv.moving) {
          const colls = floor === 1 ? ATRIUM_COLLIDERS_F1 : ATRIUM_COLLIDERS_UPPER;
          const res = resolveCharacterCollision(
            posRef.current.x,
            posRef.current.y,
            mv.dx,
            mv.dy,
            CONCOURSE_BOUNDS,
            colls,
            APARTMENT_FOOT_SPEC
          );
          posRef.current = { x: res.x, y: res.y };
          setPlayerX(res.x);
          setPlayerY(res.y);
          if (mv.direction) setFacing(mv.direction);
        }
        const desired: CharacterAnimState = mv.moving
          ? bag.length > 0 && !shiftRef.current
            ? 'CARRYING_BAGS'
            : mv.animState
          : 'IDLE';
        const out = animCtrlRef.current.update(dt * 1000, desired);
        setAnim(desired);
        setFrame(out.frame);
        setBlinking(out.blinking);

        setNpcs((prev) =>
          prev.map((n) => {
            if (n.floor !== floor || n.waypoints.length <= 1) return n;
            if (n.pause > 0) return { ...n, pause: Math.max(0, n.pause - dt) };
            const tgt = n.waypoints[n.wpIdx];
            const dx = tgt.x - n.x;
            const dy = tgt.y - n.y;
            const d = Math.hypot(dx, dy);
            if (d < 8) return { ...n, wpIdx: (n.wpIdx + 1) % n.waypoints.length, pause: 3 };
            const sp = 60 * dt;
            return { ...n, x: n.x + (dx / d) * sp, y: n.y + (dy / d) * sp };
          })
        );
      }

      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [enteredStore, modalTab, floor, bag.length]);

  // Unified Shopping Handlers — syncs purchases across Wardrobe, Beauty Studio, Kitchen Pantry, Library & Apartment Editor!
  const syncPurchasedProduct = useCallback(
    (product: LuxuryMallProduct, colorHex: string, qty: number) => {
      const storeMeta = LUXURY_MALL_STORES.find((s) => s.id === product.storeId);
      const storeLabel = storeMeta?.name ?? 'Dreamlight Luxury Mall';
      collectCityItem(product.name, storeLabel);

      if (product.linkedHomeCatalogId) {
        addItemToHome(product.linkedHomeCatalogId, colorHex);
      }
      if (product.wardrobeOutfitId) {
        setOutfit(product.wardrobeOutfitId);
        saveCurrentOutfit(`${product.name}`);
      }
      if (product.wardrobeShoeId) {
        setShoes(product.wardrobeShoeId);
        applyAppearance({
          ...appearance,
          shoes: product.wardrobeShoeId,
          layered: { ...(appearance.layered ?? {}), shoeColor: colorHex },
        });
      }
      if (product.storeId === 'handbags' || product.tryOnKind === 'bag') {
        applyAppearance({
          ...appearance,
          accessory: 'handbag',
          layered: { ...(appearance.layered ?? {}), bagColor: colorHex },
        });
      }
      if (product.beautyProductId) {
        refillProduct(product.beautyProductId);
        if (product.tryOnKind === 'perfume') spritzPerfume(product.beautyProductId);
        else applyMakeupProduct(product.beautyProductId);
      }
      if (product.storeId === 'beauty' || product.storeId === 'perfume') {
        collectCosmetic(product.name);
      }
      if (product.storeId === 'decor') {
        const lower = product.name.toLowerCase();
        if (
          lower.includes('bouquet') ||
          lower.includes('rose') ||
          lower.includes('floral') ||
          lower.includes('vase') ||
          lower.includes('orchid') ||
          lower.includes('plant')
        ) {
          collectBouquet(product.name);
        }
      }
      if (product.storeId === 'dining' || product.storeId === 'icecream') {
        const lower = product.name.toLowerCase();
        const restockQty = Math.max(1, qty);
        if (lower.includes('strawberry') || lower.includes('berry') || lower.includes('fruit') || lower.includes('mango')) {
          addGroceryToKitchen('strawberries', restockQty);
          addGroceryToKitchen('apples', restockQty);
        } else if (lower.includes('gelato') || lower.includes('vanilla') || lower.includes('kulfi') || lower.includes('milkshake') || lower.includes('paneer')) {
          addGroceryToKitchen('milk', restockQty);
          addGroceryToKitchen('cheese', restockQty);
        } else if (lower.includes('pasta') || lower.includes('pizza') || lower.includes('risotto') || lower.includes('biryani')) {
          addGroceryToKitchen('pasta', restockQty);
          addGroceryToKitchen('rice', restockQty);
        } else if (lower.includes('chocolate') || lower.includes('brownie') || lower.includes('tiramisu') || lower.includes('biscoff')) {
          addGroceryToKitchen('chocolate', restockQty);
          addGroceryToKitchen('butter', restockQty);
        } else {
          addGroceryToKitchen('tomatoes', restockQty);
          addGroceryToKitchen('spices', restockQty);
        }
      }
    },
    [
      collectCityItem,
      addItemToHome,
      setOutfit,
      saveCurrentOutfit,
      setShoes,
      applyAppearance,
      appearance,
      refillProduct,
      spritzPerfume,
      applyMakeupProduct,
      collectCosmetic,
      collectBouquet,
      addGroceryToKitchen,
    ]
  );

  const handleToggleFavorite = (productId: string) => {
    commitMall((prev) => ({
      ...prev,
      favoriteProductIds: prev.favoriteProductIds.includes(productId)
        ? prev.favoriteProductIds.filter((id) => id !== productId)
        : [...prev.favoriteProductIds, productId],
    }));
  };

  const handleAddToBag = (
    product: LuxuryMallProduct,
    colorLabel: string,
    colorHex: string,
    size: string,
    qty: number
  ) => {
    const key = `${product.id}__${colorLabel}__${size}`;
    setBag((prev) => {
      const exists = prev.find((i) => i.key === key);
      if (exists) return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i));
      return [...prev, { key, product, colorLabel, colorHex, size, qty }];
    });
    setCarryingShoppingBags(true);
    playChime(740);
    pushToast('🛍️', `Added ${qty}× ${product.name} (${colorLabel}) to your Dreamlight Mall Bag ♡`);
  };

  const executeMallPurchase = (entries: MallCartEntry[]): boolean => {
    if (entries.length === 0) return false;
    const itemCount = entries.reduce((s, e) => s + e.qty, 0);
    const receiptNo = `DM-${String(Math.floor(10000 + Math.random() * 89999))}`;
    const summary = entries.map((e) => `${e.qty}× ${e.product.name}`).join(', ');
    commitMall((prev) => {
      const rec: MallReceiptRecord = {
        id: `mr-${Date.now()}`,
        receiptNo,
        dateISO: new Date().toISOString(),
        summary,
        itemCount,
        totalCoins: 0,
        balanceAfter: prev.coins,
      };
      const added = entries.map((e, idx) => ({
        id: `mo-${Date.now()}-${idx}`,
        productId: e.product.id,
        storeId: e.product.storeId,
        name: e.product.name,
        colorLabel: e.colorLabel,
        colorHex: e.colorHex,
        size: e.size,
        qty: e.qty,
        purchasedAt: new Date().toISOString(),
      }));
      return {
        ...prev,
        ownedItems: [...added, ...prev.ownedItems],
        purchaseHistory: [rec, ...prev.purchaseHistory],
      };
    });
    entries.forEach((e) => syncPurchasedProduct(e.product, e.colorHex, e.qty));
    completeCityQuest('q-mall');
    playChime(980);
    logWorldActivity(`Collected luxury items at Dreamlight Mall (${receiptNo}, ${itemCount} items) 🛍️`);
    pushToast('🧾', `Collected for FREE! Receipt ${receiptNo} saved & synced to your Apartment ♡`);
    return true;
  };

  const handleBuyNow = (
    product: LuxuryMallProduct,
    colorLabel: string,
    colorHex: string,
    size: string,
    qty: number
  ) => executeMallPurchase([{ key: `now-${product.id}`, product, colorLabel, colorHex, size, qty }]);

  const handleConfirmBagCheckout = () => {
    const ok = executeMallPurchase(bag);
    if (ok) setBag([]);
    return ok;
  };

  const handleTryOn = (product: LuxuryMallProduct, colorHex: string) => {
    playChime(840);
    if (product.tryOnKind === 'shoes') {
      if (product.wardrobeShoeId) setShoes(product.wardrobeShoeId);
      applyAppearance({
        ...appearance,
        shoes: product.wardrobeShoeId ?? appearance.shoes,
        layered: { ...(appearance.layered ?? {}), shoeColor: colorHex },
      });
      pushToast('👟', `Tried on ${product.name} — look at Sriya’s sneakers update live! JUST DO IT ♡`);
    } else if (product.tryOnKind === 'perfume') {
      spritzPerfume(product.beautyProductId ?? product.name);
      pushToast('✨', `Spritzed ${product.name} — dreamy notes floating around Sriya ♡`);
    } else if (product.tryOnKind === 'makeup') {
      if (product.beautyProductId) applyMakeupProduct(product.beautyProductId);
      pushToast('💄', `Tested ${product.name} live at the SEPHORA illuminated vanity mirror ♡`);
    } else if (product.tryOnKind === 'bag') {
      applyAppearance({
        ...appearance,
        accessory: 'handbag',
        layered: { ...(appearance.layered ?? {}), bagColor: colorHex },
      });
      pushToast('👜', `Styled ${product.name} with Sriya’s boutique outfit ♡`);
    } else {
      if (product.wardrobeOutfitId) setOutfit(product.wardrobeOutfitId);
      applyAppearance({
        ...appearance,
        outfit: product.wardrobeOutfitId ?? appearance.outfit,
        layered: {
          ...(appearance.layered ?? {}),
          ...(product.tryOnKind === 'dress' ? { dressColor: colorHex } : { topColor: colorHex }),
        },
      });
      pushToast('👗', `Tried on ${product.name} in SRIYA BOUTIQUE ♡ Fitting Room — looks gorgeous! ♡`);
    }
  };

  const bagCount = bag.reduce((s, i) => s + i.qty, 0);

  // If Sriya stepped inside one of the 18 luxury store interiors, render its dedicated full-screen interior!
  if (enteredStore) {
    return (
      <>
        <LuxuryStoreInteriorView
          key={enteredStore.id}
          store={enteredStore}
          coins={mallState.coins}
          bagCount={bagCount}
          favoriteProductIds={mallState.favoriteProductIds}
          initialSectionFilter={storeSectionMemory[enteredStore.id] ?? 'All'}
          onSectionFilterChange={(sec) =>
            setStoreSectionMemory((prev) => ({ ...prev, [enteredStore.id]: sec }))
          }
          onToggleFavorite={handleToggleFavorite}
          onAddToBag={handleAddToBag}
          onBuyNow={handleBuyNow}
          onTryOnProduct={handleTryOn}
          onOpenBag={() => setModalTab('bag')}
          onExitStore={() => setEnteredStore(null)}
        />
        {modalTab && (
          <MallDirectoryAndBagModal
            initialTab={modalTab}
            currentFloor={floor}
            state={mallState}
            bag={bag}
            onGuideToStore={(st) => {
              setEnteredStore(null);
              setGuidedStore(st);
              setModalTab(null);
              pushToast('🧭', `Guided route set to ${st.name} on Floor ${st.floor}! Follow the gold path ♡`);
            }}
            onEnterStore={(st) => {
              setFloor(st.floor);
              setModalTab(null);
              enterStore(st);
            }}
            onUpdateBagQty={(key, delta) =>
              setBag((p) => p.map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i)).filter((i) => i.qty > 0))
            }
            onRemoveBagItem={(key) => setBag((p) => p.filter((i) => i.key !== key))}
            onConfirmCheckout={handleConfirmBagCheckout}
            onSetEvent={(ev: MallEventId) => commitMall((p) => ({ ...p, activeEvent: ev }))}
            onClaimDailyAllowance={() => {}}
            onSnapPhoto={(spot, caption, accent) => {
              snapApartmentPhoto({ roomName: `Dreamlight Mall · ${spot}`, timeOfDay: aptState.timeOfDay, weather: aptState.weather, caption, accent });
              commitMall((p) => ({ ...p, photosTaken: p.photosTaken + 1 }));
              pushToast('📸', 'Saved Dreamlight Mall photo to Sriya’s Blue iPhone 15 Gallery ♡');
            }}
            onClose={() => setModalTab(null)}
          />
        )}
      </>
    );
  }

  const cameraX = Math.max(0, Math.min(WORLD_W - viewportW, playerX - viewportW * 0.5));
  const skyThemes: Record<TimeOfDay, { top: string; bot: string; tint: string; op: number }> = {
    morning: { top: '#D9F1FF', bot: '#FFF4F8', tint: '#FFF6E6', op: 0.08 },
    evening: { top: '#FFC4D8', bot: '#FFE0B5', tint: '#FFD19C', op: 0.16 },
    night: { top: '#1E274E', bot: '#3E3A70', tint: '#20224E', op: 0.24 },
  };
  const sky = skyThemes[aptState.timeOfDay];

  // Wayfinding guide target (either escalator/elevator if on another floor, or store doorway on current floor!)
  const guideTargetX = guidedStore
    ? guidedStore.floor === floor
      ? guidedStore.x + guidedStore.w / 2
      : 1600
    : null;

  const visibleNpcs = npcs.filter((n) => n.floor === floor);
  const depthEntities = [
    ...visibleNpcs.map((n) => ({
      key: n.id,
      y: n.y,
      render: () => (
        <g key={n.id} transform={`translate(${n.x}, ${n.y})`} className="cursor-pointer" onClick={() => setActiveNpc(n)}>
          <ellipse cx={0} cy={4} rx={20} ry={7} fill="#263052" opacity="0.16" />
          <rect x={-15} y={-48} width={30} height={40} rx={8} fill={n.outfit} stroke="#263052" strokeWidth="1.8" />
          <circle cx={0} cy={-64} r={16} fill={n.hair} stroke="#263052" strokeWidth="1.8" />
          <rect x={-11} y={-70} width={22} height={20} rx={7} fill={n.skin} />
          <circle cx={-4.5} cy={-61} r={2} fill="#263052" />
          <circle cx={4.5} cy={-61} r={2} fill="#263052" />
          {n.carryingBag && (
            <rect x={14} y={-34} width={12} height={16} rx={3} fill="#FF9FCB" stroke="#DFC088" strokeWidth="1.4" />
          )}
          <rect x={-32} y={-98} width={64} height={15} rx={6} fill="#FFFDF9" stroke="#DFC088" strokeWidth="1.2" />
          <text x={0} y={-88} textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="6.5">
            {n.name.toUpperCase()}
          </text>
        </g>
      ),
    })),
    ...(shoppingWithFriend
      ? [
          {
            key: 'friend-companion',
            y: playerY - 4,
            render: () => (
              <g key="friend-companion" transform={`translate(${playerX - 66}, ${playerY - 4})`}>
                <ellipse cx={0} cy={4} rx={18} ry={6} fill="#263052" opacity="0.18" />
                <rect x={-14} y={-46} width={28} height={38} rx={8} fill="#FF9FCB" stroke="#263052" strokeWidth="1.8" />
                <circle cx={0} cy={-62} r={15} fill="#3B2520" stroke="#263052" strokeWidth="1.8" />
                <rect x={-10} y={-68} width={20} height={19} rx={6} fill="#F5D2BA" />
                <circle cx={-4} cy={-59} r={2} fill="#263052" />
                <circle cx={4} cy={-59} r={2} fill="#263052" />
                <rect x={-34} y={-96} width={68} height={15} rx={6} fill="#FFF0F7" stroke="#FF6FAD" strokeWidth="1.2" />
                <text x={0} y={-86} textAnchor="middle" fill="#C8437C" fontFamily="'Silkscreen', monospace" fontSize="6">
                  RIYA ♡
                </text>
              </g>
            ),
          },
        ]
      : []),
    {
      key: 'player-sriya',
      y: playerY,
      render: () => (
        <CharacterSpriteSvg
          key="player-sriya"
          x={playerX}
          y={playerY}
          appearance={appearance}
          animState={anim}
          direction={facing}
          frame={frame}
          blinking={blinking}
          scale={3}
        />
      ),
    },
  ].sort((a, b) => a.y - b.y);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#FFF9F4] select-none text-[#263052]">
      {/* Luxury Dreamlight Mall Top Bar */}
      <div className="fixed top-2.5 left-2.5 right-2.5 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 bg-[#FFFDF9]/95 backdrop-blur-md px-3 py-1.5 rounded-2xl border-2 border-[#DFC088] shadow-lg">
          <button type="button" onClick={onExitToCity} className="px-2.5 py-1.5 rounded-xl bg-[#263052] text-white font-pixel text-[9px] flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> CITY
          </button>
          <div>
            <p className="font-pixel text-[10px] leading-tight">🏛️ DREAMLIGHT LUXURY MALL · FLOOR {floor}</p>
            <p className="text-[10px] text-[#6A739C] leading-tight">
              {floor === 1
                ? 'SRIYA BOUTIQUE ♡, NIKE, Handbags & Fine Jewellery (4)'
                : floor === 2
                  ? 'SEPHORA, Perfumes, ROLEX & Lumina Tech Studio (4)'
                  : 'Maison Home Decor, Toys & Plush, Fine Dining & Gelato (4)'}{' '}
              · {mallState.activeEvent.replace('-', ' ')}
            </p>
          </div>
          <div className="px-2.5 py-1 rounded-full bg-[#EDFFF4] border border-[#8ADAB0] text-[#2F855A] flex items-center gap-1 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-[#58C482]" /> 100% FREE ♡
          </div>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-[#FFFDF9]/95 backdrop-blur-md px-2.5 py-1.5 rounded-2xl border-2 border-[#DFC088] shadow-lg">
          {([1, 2, 3] as LuxuryMallFloor[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => changeFloor(f, 'Glass Panorama Elevator')}
              className={`px-2 py-1.5 rounded-xl font-pixel text-[8px] ${
                floor === f ? 'bg-[#DFB06E] text-white' : 'bg-[#FFF7EC] border border-[#EFE0C6] text-[#6E5329]'
              }`}
            >
              F{f}
            </button>
          ))}
          <button type="button" onClick={() => setModalTab('directory')} className="px-2.5 py-1.5 rounded-xl bg-[#263052] text-white font-pixel text-[8px] flex items-center gap-1">
            <Compass className="w-3.5 h-3.5" /> Directory
          </button>
          <button type="button" onClick={() => setModalTab('bag')} className="px-2.5 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[8px] flex items-center gap-1">
            <ShoppingBag className="w-3.5 h-3.5" /> Bag ({bagCount})
          </button>
          <button
            type="button"
            onClick={() => {
              setShoppingWithFriend((v) => !v);
              pushToast('👭', !shoppingWithFriend ? 'Riya joined you to shop across Dreamlight Mall ♡' : 'Riya headed back to browse SRIYA BOUTIQUE ♡!');
            }}
            className={`px-2.5 py-1.5 rounded-xl font-pixel text-[8px] flex items-center gap-1 ${shoppingWithFriend ? 'bg-[#8F70DB] text-white' : 'bg-[#F5F0FF] border border-[#CDBBFF] text-[#6E53B8]'}`}
          >
            <Users className="w-3.5 h-3.5" /> Friend
          </button>
          <button type="button" onClick={() => setModalTab('photo')} className="px-2 py-1.5 rounded-xl bg-[#58C482] text-white font-pixel text-[8px] flex items-center gap-1">
            <Camera className="w-3.5 h-3.5" /> Photo
          </button>
          {/* Separate Music & SFX Controls */}
          <button
            type="button"
            onClick={() => setMallMusicOn((v) => !v)}
            title="Toggle Luxury Mall Background Music"
            className={`p-1.5 rounded-xl border ${mallMusicOn ? 'bg-[#FFF0F7] border-[#FF6FAD] text-[#E8669E]' : 'bg-white border-[#E5DCE4] text-[#7A82A3]'}`}
          >
            <Music className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setSfxOn((v) => !v)}
            title="Toggle Mall Sound Effects"
            className={`p-1.5 rounded-xl border ${sfxOn ? 'bg-[#EDFFF4] border-[#58C482] text-[#3B9762]' : 'bg-white border-[#E5DCE4] text-[#7A82A3]'}`}
          >
            {sfxOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Compact Floor Store Quick-Access Bar (All 6 Stores on Current Floor 1-Click Accessible!) */}
      <div className="fixed top-[62px] left-1/2 -translate-x-1/2 z-20 max-w-[96vw] pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl bg-[#FFFDF9]/94 backdrop-blur-md border border-[#DFC088] shadow-md overflow-x-auto">
          <span className="font-pixel text-[7px] text-[#9E7835] whitespace-nowrap pr-1">
            F{floor} SHOPS:
          </span>
          {floorStores.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => enterStore(st)}
              className="px-2.5 py-1 rounded-xl bg-white hover:bg-[#FFF0F7] border border-[#EFE0EC] hover:border-[#FF6FAD] text-[10px] font-bold text-[#263052] whitespace-nowrap flex items-center gap-1 transition shadow-xs"
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: st.accent }}
              />
              {st.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Wayfinding Banner when Guided from Digital Directory */}
      {guidedStore && (
        <div className="fixed top-[106px] left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 rounded-full bg-[#263052]/95 border-2 border-[#DFC088] text-white text-xs font-bold flex items-center gap-2 shadow-xl">
          <Sparkles className="w-3.5 h-3.5 text-[#FFE082]" />
          <span>
            Guided to <strong>{guidedStore.name}</strong> (Floor {guidedStore.floor}) —{' '}
            {guidedStore.floor === floor ? 'Follow the glowing golden beacon!' : `Take the Atrium Elevator/Escalator to Floor ${guidedStore.floor}!`}
          </span>
          <button type="button" onClick={() => setGuidedStore(null)} className="ml-1 p-0.5 rounded bg-white/15"><X className="w-3 h-3" /></button>
        </div>
      )}

      {/* Panoramic Grand Dubai × Seoul × Paris 3-Floor Mall Architecture SVG */}
      <svg
        viewBox={`${cameraX} 0 ${viewportW} ${WORLD_H}`}
        preserveAspectRatio="xMidYMid slice"
        style={{ touchAction: 'none' }}
        onPointerMove={(e) => {
          if (e.buttons === 0 && e.pointerType === 'mouse') return;
          if (enteredStore || modalTab !== null) return;
          const r = e.currentTarget.getBoundingClientRect();
          const wx = cameraX + ((e.clientX - r.left) / r.width) * viewportW;
          const wy = ((e.clientY - r.top) / r.height) * WORLD_H;
          targetRef.current = {
            x: Math.max(CONCOURSE_BOUNDS.minX, Math.min(CONCOURSE_BOUNDS.maxX, wx)),
            y: Math.max(CONCOURSE_BOUNDS.minY, Math.min(CONCOURSE_BOUNDS.maxY, wy)),
          };
        }}
        className="w-full h-full block pixel-crisp"
      >
        <defs>
          <pattern id="mallWhiteMarble" width="96" height="96" patternUnits="userSpaceOnUse">
            <rect width="96" height="96" fill="#FFFDF9" />
            <rect width="48" height="48" fill="#FAF6F0" opacity="0.7" />
            <rect x="48" y="48" width="48" height="48" fill="#F8F1F6" opacity="0.6" />
            <path d="M 8 22 Q 44 12 86 30" stroke="#E5D5BE" strokeWidth="1.1" fill="none" opacity="0.65" />
            <line x1="0" y1="0" x2="96" y2="0" stroke="#EFE4D6" strokeWidth="1" />
          </pattern>
          <linearGradient id="mallSkylight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={sky.top} />
            <stop offset="100%" stopColor={sky.bot} />
          </linearGradient>
        </defs>

        {/* Tall Grand Skylight Dome & Ivory Wall Architecture */}
        <rect x="0" y="0" width={WORLD_W} height="558" fill="#FCF7F4" />
        {/* Huge Arched Glass Skylights */}
        <path d="M 1260 220 A 340 165 0 0 1 1940 220 Z" fill="url(#mallSkylight)" stroke="#DFC088" strokeWidth="5" />
        {[1360, 1480, 1600, 1720, 1840].map((gx) => (
          <line key={gx} x1={gx} y1="60" x2={gx} y2="220" stroke="#DFC088" strokeWidth="2.5" opacity="0.8" />
        ))}

        {/* Champagne-Gold Crown & Pillars */}
        <rect x="0" y="0" width={WORLD_W} height="18" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2.5" />
        {[64, 488, 888, 1298, 1898, 2308, 2708, 3118].map((px) => (
          <rect key={px} x={px} y="18" width="22" height="540" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2.2" />
        ))}

        {/* Grand Central Crystal Chandelier & Seasonal / Event Atrium Decorations */}
        <g transform="translate(1600, 96)">
          <line x1="0" y1="-78" x2="0" y2="28" stroke="#DFC088" strokeWidth="4" />
          <ellipse cx="0" cy="36" rx="92" ry="18" fill="#FFF8E2" stroke="#DFC088" strokeWidth="3" />
          <ellipse cx="0" cy="56" rx="64" ry="14" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2.5" />
          <ellipse cx="0" cy="74" rx="36" ry="10" fill="#FFE8A3" stroke="#DFC088" strokeWidth="2" />
          <circle cx="0" cy="54" r="98" fill="#FFE8A3" opacity={0.14 + Math.sin(shimmerTick) * 0.04} />
        </g>

        {/* Active Mall Event Banner & Festive Garlands Across Grand Atrium */}
        {mallState.activeEvent !== 'grand-atrium' && (
          <g pointerEvents="none">
            <path d="M 1290 218 Q 1600 264 1910 218" fill="none" stroke="#DFC088" strokeWidth="3" />
            {[1340, 1410, 1480, 1550, 1650, 1720, 1790, 1860].map((fx, idx) => (
              <circle
                key={fx}
                cx={fx}
                cy={232 + Math.sin(idx * 0.9) * 8}
                r="7"
                fill={
                  mallState.activeEvent === 'seasonal-festival'
                    ? '#FF9FCB'
                    : mallState.activeEvent === 'birthday-gala'
                      ? idx % 2 === 0 ? '#FF85B8' : '#75BDF5'
                      : mallState.activeEvent === 'fashion-show'
                        ? '#FFE082'
                        : '#CDBBFF'
                }
                opacity="0.9"
              />
            ))}
            <rect x="1450" y="192" width="300" height="24" rx="10" fill="#263052" stroke="#DFC088" strokeWidth="2" />
            <text x="1600" y="208" textAnchor="middle" fill="#FFE082" fontFamily="'Silkscreen', monospace" fontSize="7">
              ✨ {mallState.activeEvent.replace('-', ' ').toUpperCase()} LIVE ✨
            </text>
          </g>
        )}

        {/* Subtle Drifting Champagne-Gold Shimmer Particles in Grand Atrium */}
        {[1360, 1470, 1560, 1650, 1740, 1840].map((sx, idx) => (
          <circle
            key={sx}
            cx={sx + Math.sin(shimmerTick + idx) * 14}
            cy={150 + ((shimmerTick * 14 + idx * 45) % 210)}
            r={idx % 2 === 0 ? 3 : 2.2}
            fill={idx % 2 === 0 ? '#FFE8A3' : '#FFAED4'}
            opacity={0.45 + Math.sin(shimmerTick + idx * 1.3) * 0.25}
            pointerEvents="none"
          />
        ))}

        {/* Central Open Atrium Glass Elevator & Golden Escalators (x = 1320..1880) */}
        <g>
          <rect x="1324" y="220" width="552" height="338" rx="18" fill="#F2F8FF" stroke="#DFC088" strokeWidth="3.5" opacity="0.82" />
          {/* Left Golden Escalator */}
          <g className="cursor-pointer" onClick={() => changeFloor(floor < 3 ? ((floor + 1) as LuxuryMallFloor) : 2, 'Golden Escalator')}>
            <rect x="1346" y="340" width="96" height="212" rx="10" fill="#FFF6EB" stroke="#DFC088" strokeWidth="2.5" />
            {[0, 1, 2, 3, 4, 5, 6].map((st) => (
              <line key={st} x1="1354" y1={374 + st * 24} x2="1434" y2={374 + st * 24} stroke="#DFC088" strokeWidth="3" />
            ))}
            <text x="1394" y="362" textAnchor="middle" fill="#9E7835" fontFamily="'Silkscreen', monospace" fontSize="6.5">
              ESCALATOR ↑
            </text>
          </g>

          {/* Center Glass Panorama Elevator */}
          <g className="cursor-pointer" onClick={() => changeFloor(((floor % 3) + 1) as LuxuryMallFloor, 'Glass Panorama Elevator')}>
            <rect x="1536" y="250" width="128" height="304" rx="14" fill="#E3F2FF" stroke="#DFC088" strokeWidth="3.5" />
            <rect x="1550" y="340" width="100" height="196" rx="10" fill="#FFFDF9" stroke="#75BDF5" strokeWidth="2.5" opacity="0.88" />
            <line x1="1600" y1="340" x2="1600" y2="536" stroke="#DFC088" strokeWidth="2" />
            <rect x="1552" y="264" width="96" height="24" rx="6" fill="#263052" />
            <text x="1600" y="280" textAnchor="middle" fill="#FFE082" fontFamily="'Silkscreen', monospace" fontSize="7.5">
              FLOOR {floor} ELEVATOR
            </text>
          </g>

          {/* Right Marble Staircase & Escalator */}
          <g className="cursor-pointer" onClick={() => changeFloor(floor > 1 ? ((floor - 1) as LuxuryMallFloor) : 2, 'Grand Atrium Escalator')}>
            <rect x="1758" y="340" width="96" height="212" rx="10" fill="#FFF6EB" stroke="#DFC088" strokeWidth="2.5" />
            {[0, 1, 2, 3, 4, 5, 6].map((st) => (
              <line key={st} x1="1766" y1={374 + st * 24} x2="1846" y2={374 + st * 24} stroke="#DFC088" strokeWidth="3" />
            ))}
            <text x="1806" y="362" textAnchor="middle" fill="#9E7835" fontFamily="'Silkscreen', monospace" fontSize="6.5">
              STAIRS / ↓
            </text>
          </g>
        </g>

        {/* Luxury Marble Floral Planters & Illuminated Pillars Between Flagship Storefronts */}
        {[680, 2520].map((px) => (
          <g key={px} pointerEvents="none">
            <rect x={px - 22} y="246" width="44" height="310" rx="12" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2.4" />
            <rect x={px - 10} y="264" width="20" height="190" rx="8" fill="#FFF5E2" opacity="0.85" />
            <circle cx={px} cy="480" r="22" fill="#6BD490" stroke="#263052" strokeWidth="1.4" />
            <circle cx={px - 8} cy="472" r="7" fill="#FF9FCB" />
            <circle cx={px + 9} cy="476" r="6" fill="#FFE082" />
            <rect x={px - 18} y="498" width="36" height="54" rx="6" fill="#FFF6EB" stroke="#DFC088" strokeWidth="2" />
          </g>
        ))}

        {/* Luxury Branded Storefronts on Current Floor (4 Spacious Flagship Facades Per Floor!) */}
        {floorStores.map((st) => {
          const isGuided = guidedStore?.id === st.id;
          const isNikeFace = st.id === 'shoes';
          const isSephoraFace = st.id === 'beauty';
          const isBoutiqueFace = st.id === 'fashion';
          const isRolexFace = st.id === 'watches';
          return (
            <g
              key={st.id}
              role="button"
              tabIndex={0}
              aria-label={`Enter ${st.name}`}
              className="cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                enterStore(st);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  enterStore(st);
                }
              }}
            >
              <rect
                x={st.x}
                y="230"
                width={st.w}
                height="326"
                rx="16"
                fill={isNikeFace ? '#14161D' : isRolexFace ? '#0B3B2B' : isSephoraFace ? '#FFFFFF' : st.wallTint}
                stroke={isGuided ? '#FF6FAD' : isNikeFace ? '#E11D2E' : isSephoraFace ? '#14151A' : '#DFC088'}
                strokeWidth={isGuided ? 5 : 3.2}
              />
              {/* Signature SEPHORA Black-and-White Vertical Stripes Framing Storefront */}
              {isSephoraFace && (
                <g opacity="0.92">
                  {[0, 18, 36, st.w - 54, st.w - 36, st.w - 18].map((sx, idx) => (
                    <rect key={sx} x={st.x + sx} y="232" width="18" height="322" fill={idx % 2 === 0 ? '#14151A' : '#FFFFFF'} />
                  ))}
                </g>
              )}
              {/* Branded Fascia Signboard */}
              <rect
                x={st.x + 16}
                y="244"
                width={st.w - 32}
                height="42"
                rx="10"
                fill={isNikeFace ? '#0E1016' : isRolexFace ? '#072219' : isSephoraFace ? '#14151A' : isBoutiqueFace ? '#FFFDF9' : '#263052'}
                stroke={isNikeFace ? '#E11D2E' : isSephoraFace ? '#FFFFFF' : '#DFC088'}
                strokeWidth="2.4"
              />
              {isNikeFace && (
                <NikeSwooshPath fill="#E11D2E" transform={`translate(${st.x + 34}, 248) scale(0.8)`} />
              )}
              {isRolexFace && (
                <path
                  d={`M ${st.x + 42} 270 L ${st.x + 46} 258 L ${st.x + 51} 266 L ${st.x + 56} 254 L ${st.x + 61} 266 L ${st.x + 66} 258 L ${st.x + 70} 270 Z`}
                  fill="#DFC088"
                />
              )}
              <text
                x={st.x + st.w / 2 + (isNikeFace || isRolexFace ? 14 : 0)}
                y="270"
                textAnchor="middle"
                fill={isBoutiqueFace ? '#263052' : isRolexFace ? '#F3D695' : isSephoraFace || isNikeFace ? '#FFFFFF' : '#FFE6F2'}
                fontFamily="'Silkscreen', monospace"
                fontSize={isSephoraFace ? '12' : '9.2'}
                letterSpacing={isSephoraFace ? '4' : '0.5'}
              >
                {st.shortName}
              </text>
              {/* Glass Showcase Windows Flanking Entrance with Actual Recognizable Flagship Products! */}
              <rect
                x={st.x + 22}
                y="302"
                width={st.w * 0.29}
                height="176"
                rx="12"
                fill={isNikeFace ? '#202430' : isRolexFace ? '#0F4634' : isSephoraFace ? '#FAF9FC' : '#FFF7FC'}
                stroke={isNikeFace ? '#E11D2E' : isSephoraFace ? '#14151A' : '#DFC088'}
                strokeWidth="2"
              />
              <g transform={`translate(${st.x + 22 + st.w * 0.145 - 42}, 344) scale(1.38)`}>
                {isBoutiqueFace ? (
                  <FlagshipProductArtGroup artKey="dress-gown" colorHex="#FF9FCB" secondaryHex="#FFF4FA" />
                ) : isNikeFace ? (
                  <FlagshipProductArtGroup artKey="nike-jordan1" colorHex="#E11D2E" secondaryHex="#18191F" />
                ) : isSephoraFace ? (
                  <FlagshipProductArtGroup artKey="seph-lipstick" colorHex="#D94A78" />
                ) : (
                  <PixelMallProductArtGroup storeId={st.id} colorHex={st.accent} />
                )}
              </g>
              <rect
                x={st.x + st.w - 22 - st.w * 0.29}
                y="302"
                width={st.w * 0.29}
                height="176"
                rx="12"
                fill={isNikeFace ? '#202430' : isRolexFace ? '#0F4634' : isSephoraFace ? '#FAF9FC' : '#FFF7FC'}
                stroke={isNikeFace ? '#FFFFFF' : isSephoraFace ? '#14151A' : '#DFC088'}
                strokeWidth="2"
              />
              <g transform={`translate(${st.x + st.w - 22 - st.w * 0.145 - 42}, 344) scale(1.38)`}>
                {isBoutiqueFace ? (
                  <FlagshipProductArtGroup artKey="outer-jacket" colorHex="#FFF4E6" secondaryHex="#DFC088" />
                ) : isNikeFace ? (
                  <FlagshipProductArtGroup artKey="nike-airmax" colorHex="#FFFFFF" secondaryHex="#E11D2E" />
                ) : isSephoraFace ? (
                  <FlagshipProductArtGroup artKey="seph-perfume-rose" colorHex="#FFC7E0" />
                ) : (
                  <PixelMallProductArtGroup storeId={st.id} colorHex="#DFC088" />
                )}
              </g>
              {/* Welcoming Arched Boutique Doorway */}
              <path
                d={`M ${st.x + st.w / 2 - 48} 556 V 364 A 48 38 0 0 1 ${st.x + st.w / 2 + 48} 364 V 556 Z`}
                fill={isNikeFace ? '#101218' : isRolexFace ? '#072219' : '#FFFDF9'}
                stroke={isNikeFace ? '#E11D2E' : isSephoraFace ? '#14151A' : '#DFC088'}
                strokeWidth="3.2"
              />
              <rect
                x={st.x + st.w / 2 - 42}
                y="514"
                width="84"
                height="22"
                rx="7"
                fill={isNikeFace ? '#E11D2E' : isRolexFace ? '#DFC088' : isSephoraFace ? '#14151A' : st.accent}
              />
              <text x={st.x + st.w / 2} y="528" textAnchor="middle" fill={isRolexFace ? '#072219' : '#FFFFFF'} fontFamily="'Silkscreen', monospace" fontSize="6.8">
                SHOP ♡
              </text>
              {/* Full-storefront transparent hit target so every pixel of the facade opens the store */}
              <rect
                x={st.x}
                y="230"
                width={st.w}
                height="326"
                rx="16"
                fill="transparent"
                pointerEvents="all"
              />
            </g>
          );
        })}

        {/* White & Cream Marble Concourse Floor */}
        <rect
          x="0"
          y="556"
          width={WORLD_W}
          height={WORLD_H - 556}
          fill="url(#mallWhiteMarble)"
          style={{ cursor: 'pointer' }}
          onClick={(e) => {
            const svg = e.currentTarget.ownerSVGElement;
            if (!svg) return;
            const r = svg.getBoundingClientRect();
            const wx = cameraX + ((e.clientX - r.left) / r.width) * viewportW;
            const wy = ((e.clientY - r.top) / r.height) * WORLD_H;
            targetRef.current = {
              x: Math.max(CONCOURSE_BOUNDS.minX, Math.min(CONCOURSE_BOUNDS.maxX, wx)),
              y: Math.max(CONCOURSE_BOUNDS.minY, Math.min(CONCOURSE_BOUNDS.maxY, wy)),
            };
          }}
        />

        {/* Animated Golden Guidance Line from Sriya to Guided Store Entrance */}
        {guideTargetX !== null && (
          <line
            x1={playerX}
            y1={playerY}
            x2={guideTargetX}
            y2={582}
            stroke="#FF6FAD"
            strokeWidth="4"
            strokeDasharray="10 8"
            opacity="0.85"
            pointerEvents="none"
          />
        )}

        {/* Indoor Trees, Floral Arrangements & Plush Lounge Benches */}
        {[1090, 1990].map((bx) => (
          <g key={bx}>
            <rect x={bx} y="740" width="120" height="36" rx="12" fill="#FFD4E7" stroke="#DFC088" strokeWidth="2.5" />
            <circle cx={bx - 36} cy="730" r="24" fill="#58C482" stroke="#263052" strokeWidth="1.5" />
            <rect x={bx - 48} y="748" width="24" height="24" rx="5" fill="#FFFDF9" stroke="#DFC088" strokeWidth="1.8" />
          </g>
        ))}

        {/* Spectacular Central Atrium Feature: Illuminated Fountain on F1, Curved Glass Balcony on F2/F3 */}
        {floor === 1 ? (
          <g>
            <ellipse cx="1600" cy="732" rx="128" ry="44" fill="#CBEBFF" stroke="#DFC088" strokeWidth="4" />
            <ellipse cx="1600" cy="726" rx="74" ry="24" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2.5" />
            {/* Animated Fountain Water Plumes */}
            <path
              d={`M 1600 718 Q ${1565 - Math.sin(shimmerTick) * 6} 668 1538 724`}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="4"
              opacity="0.85"
            />
            <path
              d={`M 1600 718 Q ${1635 + Math.sin(shimmerTick) * 6} 668 1662 724`}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="4"
              opacity="0.85"
            />
            <circle cx="1600" cy={676 + Math.sin(shimmerTick * 1.6) * 5} r="10" fill="#FFE8A3" opacity="0.85" />
          </g>
        ) : (
          <g>
            <rect x="1420" y="694" width="360" height="68" rx="28" fill="#DDF0FF" fillOpacity="0.65" stroke="#DFC088" strokeWidth="4" />
            <text x="1600" y="734" textAnchor="middle" fill="#4E668A" fontFamily="'Silkscreen', monospace" fontSize="8">
              ✨ GLASS BALCONY OVERLOOKING GRAND ATRIUM ✨
            </text>
          </g>
        )}

        {/* Digital Information Kiosk (Center Forefront) */}
        <g className="cursor-pointer" onClick={() => setModalTab('directory')}>
          <rect x="1548" y="806" width="104" height="44" rx="10" fill="#263052" stroke="#DFC088" strokeWidth="2.5" />
          <text x="1600" y="832" textAnchor="middle" fill="#FFE082" fontFamily="'Silkscreen', monospace" fontSize="7">
            🗺️ DIRECTORY
          </text>
        </g>

        {/* Depth-Sorted Sriya + Mall NPCs */}
        {depthEntities.map((d) => d.render())}

        {/* Dynamic Time-of-Day Ambient Lighting Overlay */}
        <rect x="0" y="0" width={WORLD_W} height={WORLD_H} fill={sky.tint} opacity={sky.op} pointerEvents="none" />
      </svg>

      {/* Proximity Action Prompt */}
      {modalTab === null && !activeNpc && nearestStation && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30">
          <button
            type="button"
            onClick={nearestStation.onActivate}
            className="px-4 py-2 rounded-2xl bg-[#FFFDF9]/95 border-2 border-[#DFC088] shadow-xl flex items-center gap-2"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF6FAD] shrink-0" />
            <span className="text-xs font-bold">{nearestStation.label}</span>
          </button>
        </div>
      )}

      {/* Mall NPC Conversation Card */}
      {activeNpc && modalTab === null && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[92vw] max-w-md rounded-3xl bg-[#FFFDF9] border-2 border-[#DFC088] shadow-2xl p-4">
          <div className="flex items-center justify-between">
            <p className="font-pixel text-[10px] flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-[#FF6FAD]" /> {activeNpc.name.toUpperCase()} · {activeNpc.role}
            </p>
            <button type="button" onClick={() => setActiveNpc(null)} className="p-1 rounded-lg bg-[#FFF0F7]"><X className="w-3.5 h-3.5" /></button>
          </div>
          <p className="text-xs mt-2">“{activeNpc.greeting}”</p>
        </div>
      )}

      {/* Mobile Touch Controls */}
      {shouldShowTouchControls && modalTab === null && (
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
              onInteract={() => nearestStation?.onActivate()}
              onAction={() => setModalTab('directory')}
              onRunChange={(r) => { shiftRef.current = r; }}
              onOpenPhone={() => setActivePanel(activePanel === 'iphone' ? null : 'iphone')}
              onOpenInventory={() => setModalTab('bag')}
            />
          </div>
        </div>
      )}

      {/* Digital Directory, Unified Shopping Bag, Events & Photo Mode Modal */}
      {modalTab && (
        <MallDirectoryAndBagModal
          initialTab={modalTab}
          currentFloor={floor}
          state={mallState}
          bag={bag}
          onGuideToStore={(st) => {
            setGuidedStore(st);
            setModalTab(null);
            pushToast('🧭', `Guidance set to ${st.name} (Floor ${st.floor})! Walk toward the glowing beacon ♡`);
          }}
          onEnterStore={(st) => {
            setFloor(st.floor);
            setModalTab(null);
            enterStore(st);
          }}
          onUpdateBagQty={(key, delta) =>
            setBag((p) => p.map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i)).filter((i) => i.qty > 0))
          }
          onRemoveBagItem={(key) => setBag((p) => p.filter((i) => i.key !== key))}
          onConfirmCheckout={handleConfirmBagCheckout}
          onSetEvent={(ev: MallEventId) => {
            commitMall((p) => ({ ...p, activeEvent: ev }));
            pushToast('✨', `Dreamlight Mall Event updated: ${ev.replace('-', ' ')} ♡`);
          }}
          onClaimDailyAllowance={() => {}}
          onSnapPhoto={(spot, caption, accent) => {
            snapApartmentPhoto({ roomName: `Dreamlight Mall · ${spot}`, timeOfDay: aptState.timeOfDay, weather: aptState.weather, caption, accent });
            commitMall((p) => ({ ...p, photosTaken: p.photosTaken + 1 }));
            pushToast('📸', 'Saved Dreamlight Mall photo to Sriya’s Blue iPhone 15 Gallery ♡');
          }}
          onClose={() => setModalTab(null)}
        />
      )}
    </div>
  );
};
