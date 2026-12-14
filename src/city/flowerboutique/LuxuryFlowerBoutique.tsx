import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Flower2,
  Gift,
  MessageCircle,
  Scissors,
  ShoppingBag,
  Sprout,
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
import { useCharacterState } from '../../character/CharacterStateManager';
import { CharacterAnimState, CharacterDirection } from '../../character/characterTypes';
import { useApartment } from '../../context/ApartmentContext';
import { useCustomization } from '../../editor/CustomizationContext';
import { RectCollider } from '../../engine/collisionSystem';
import { useBotanicalGarden } from '../../garden/GardeningInteractionSystem';
import { MobileActionControls } from '../../mobile/MobileActionControls';
import { useMobile } from '../../mobile/MobileContext';
import { VirtualJoystick } from '../../mobile/VirtualJoystick';
import { usePersonal } from '../../personal/PersonalContext';
import { useCreativeStudio } from '../../studio/CreativeStudioContext';
import { useWorld } from '../../world/WorldContext';
import { useCity } from '../CityContext';
import { useFullViewportWidth } from '../useFullViewportWidth';
import { BouquetStudioModal } from './BouquetStudioModal';
import { FloralGiftAndWorkshopModal, GiftWorkshopTab } from './FloralGiftAndWorkshopModal';
import { FlowerBoutiqueNpc, FlowerBoutiqueSceneSvg } from './FlowerBoutiqueSceneSvg';
import { FlowerShoppingAndPlantsModal } from './FlowerShoppingAndPlantsModal';
import {
  CraftedBouquetItem,
  FLOWER_DISPLAY_ZONES,
  FloralCartItem,
  FloralGiftCreation,
  FloralWorkshopDef,
  FlowerBoutiquePersistedState,
  FlowerColorOption,
  FlowerDisplayId,
  FlowerProductDef,
  FlowerPurchaseRecord,
  IndoorPlantDef,
  OwnedBoutiquePlant,
  POT_OPTIONS,
  PotStyleId,
  evaluateFlowerAchievements,
  getDailyFloristSpecialId,
  loadFlowerBoutiqueState,
  saveFlowerBoutiqueState,
} from './flowerBoutiqueData';

interface LuxuryFlowerBoutiqueProps {
  onExitToCity: () => void;
}

const WORLD_W = 3200;
const WORLD_H = 900;
const FLOOR_BOUNDS = { minX: 54, maxX: WORLD_W - 54, minY: 556, maxY: 852 };

const BOUTIQUE_COLLIDERS: RectCollider[] = [
  { id: 'fb-col-counter', label: 'Gifting Counter', x: 70, y: 492, w: 244, h: 62 },
  { id: 'fb-col-bouquet-bar', label: 'Bouquet Studio Bar', x: 826, y: 696, w: 298, h: 64 },
  { id: 'fb-col-workshop', label: 'Floral Workshop Table', x: 1466, y: 698, w: 278, h: 64 },
  { id: 'fb-col-lounge', label: 'Velvet Seating Lounge', x: 2394, y: 690, w: 266, h: 62 },
  ...FLOWER_DISPLAY_ZONES.map((z) => ({
    id: `fb-col-${z.id}`,
    label: z.title,
    x: z.x + 6,
    y: 494,
    w: z.w - 12,
    h: 54,
  })),
];

function createInitialFlowerNpcs(): FlowerBoutiqueNpc[] {
  return [
    {
      id: 'fn-priya',
      name: 'Priya',
      role: 'Head Florist',
      hairColor: '#3B2520',
      outfitColor: '#7CE0B8',
      accentColor: '#FFFDF9',
      skinTone: '#F2C6A8',
      x: 192,
      y: 470,
      waypoints: [{ x: 192, y: 470 }],
      wpIdx: 0,
      pauseTimer: 99,
      stepPhase: 0,
      greeting: 'Bonjour Sriya! Welcome to Petal & Bloom — our blush peonies & sakura arrived fresh this morning ♡',
      tip: 'Try pairing Juliet Peach Roses with Silver Eucalyptus in the Bouquet Studio, or craft a Velvet Gift Box!',
      holdingBouquet: true,
      actionType: 'gifting',
      actionLabel: 'Open Gifting & Checkout Counter',
    },
    {
      id: 'fn-clara',
      name: 'Clara',
      role: 'Rose Collector',
      hairColor: '#5B3E31',
      outfitColor: '#FFB3D9',
      accentColor: '#FFF5F9',
      skinTone: '#F8D8C2',
      x: 520,
      y: 616,
      waypoints: [
        { x: 460, y: 608 },
        { x: 740, y: 612 },
        { x: 1180, y: 620 },
      ],
      wpIdx: 0,
      pauseTimer: 3,
      stepPhase: 0,
      greeting: 'The Parisian Rose Atelier smells like a spring garden! I cannot decide between blush pink or lavender mist.',
      tip: 'Daily Florist Specials are 15% off inside the Flower Catalog!',
      actionType: 'bouquet',
      actionLabel: 'Open Bouquet Studio',
    },
    {
      id: 'fn-sora',
      name: 'Sora',
      role: 'Korean Floral Stylist',
      hairColor: '#262335',
      outfitColor: '#CDBBFF',
      accentColor: '#FFFDF9',
      skinTone: '#FAE1CE',
      x: 1290,
      y: 626,
      waypoints: [
        { x: 1020, y: 616 },
        { x: 1520, y: 618 },
        { x: 1760, y: 624 },
      ],
      wpIdx: 0,
      pauseTimer: 4,
      stepPhase: 0,
      greeting: 'Airy Korean pleated silk wrap makes blue hydrangeas look like floating clouds!',
      tip: 'Join the Wooden Floral Workshop table to craft & save custom floral arrangements to your Apartment Gallery.',
      actionType: 'workshop',
      actionLabel: 'Join Floral Workshop',
    },
    {
      id: 'fn-aarav',
      name: 'Aarav',
      role: 'Boutique Guest',
      hairColor: '#252630',
      outfitColor: '#A8D8FF',
      accentColor: '#FFFDF9',
      skinTone: '#E5B493',
      x: 1010,
      y: 786,
      waypoints: [
        { x: 940, y: 792 },
        { x: 1320, y: 788 },
        { x: 640, y: 786 },
      ],
      wpIdx: 0,
      pauseTimer: 3.5,
      stepPhase: 0,
      greeting: 'Just collected a birthday bouquet wrapped in champagne silk! Priya’s ribbons are gorgeous.',
      tip: 'You can even gift a freshly wrapped bouquet directly to Priya or any guest here!',
      holdingBouquet: true,
      actionType: 'bag',
      actionLabel: 'View Shopping Bag & Receipts',
    },
    {
      id: 'fn-hana',
      name: 'Hana',
      role: 'Plant Enthusiast',
      hairColor: '#362A3E',
      outfitColor: '#A7E8C2',
      accentColor: '#FFFDF9',
      skinTone: '#F5D2BA',
      x: 2040,
      y: 618,
      waypoints: [
        { x: 1960, y: 612 },
        { x: 2150, y: 618 },
        { x: 2440, y: 626 },
      ],
      wpIdx: 0,
      pauseTimer: 3.5,
      stepPhase: 0,
      greeting: 'I love watering the Monstera and Sakura Bonsai in this sunlit conservatory!',
      tip: 'Water your adopted indoor plants to grow them from Stage 1 to Stage 4 Radiant Bloom, then place them in your apartment!',
      actionType: 'plants',
      actionLabel: 'Open Indoor Plant Conservatory',
    },
  ];
}

function makeWorkshopSvgDataUrl(title: string, accent: string): string {
  const safe = title.replace(/[<>&"']/g, '').slice(0, 26);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240" viewBox="0 0 320 240"><rect width="320" height="240" fill="#FFF8F5"/><rect x="12" y="12" width="296" height="216" rx="16" fill="#FFFDF9" stroke="#DFC088" stroke-width="5"/><polygon points="116,120 204,120 176,192 144,192" fill="#FFD4E7" stroke="#263052" stroke-width="3"/><circle cx="136" cy="102" r="24" fill="${accent}" stroke="#263052" stroke-width="3"/><circle cx="184" cy="102" r="24" fill="#FF9FCB" stroke="#263052" stroke-width="3"/><circle cx="160" cy="82" r="26" fill="#FFF4E6" stroke="#263052" stroke-width="3"/><text x="160" y="216" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#263052">${safe}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const LuxuryFlowerBoutique: React.FC<LuxuryFlowerBoutiqueProps> = ({ onExitToCity }) => {
  const { state: aptState, activePanel, setActivePanel, pushToast } = useApartment();
  const { appearance } = useCharacterState();
  const { addItemToHome } = useCustomization();
  const { createBouquet, waterAllGarden } = useBotanicalGarden();
  const { saveArtwork } = useCreativeStudio();
  const { snapApartmentPhoto } = usePersonal();
  const { collectBouquet, collectCityItem, completeCityQuest } = useCity();
  const { waterRooftopFlowers, logWorldActivity } = useWorld();
  const { shouldShowTouchControls, settings: mobileSettings } = useMobile();

  const [boutiqueState, setBoutiqueState] = useState<FlowerBoutiquePersistedState>(() =>
    loadFlowerBoutiqueState()
  );
  const [cart, setCart] = useState<FloralCartItem[]>([]);

  // Modals & Interactive Dialogue
  const [bouquetStudioOpen, setBouquetStudioOpen] = useState(false);
  const [catalogModal, setCatalogModal] = useState<{
    tab: 'flowers' | 'plants';
    displayId: FlowerDisplayId | 'all';
  } | null>(null);
  const [atelierTab, setAtelierTab] = useState<GiftWorkshopTab | null>(null);
  const [activeNpc, setActiveNpc] = useState<FlowerBoutiqueNpc | null>(null);

  // Soft Ambient Boutique Music toggle (Web Audio API gentle chime arpeggio)
  const [ambientMusicOn, setAmbientMusicOn] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!ambientMusicOn) {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;
    const notes = [523.25, 659.25, 783.99, 987.77, 880.0, 659.25];
    let step = 0;
    const id = window.setInterval(() => {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = notes[step % notes.length];
      step += 1;
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.025, ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 1.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    }, 1150);

    return () => {
      window.clearInterval(id);
      ctx.close().catch(() => {});
      audioCtxRef.current = null;
    };
  }, [ambientMusicOn]);

  const dailySpecialId = useMemo(() => getDailyFloristSpecialId(), []);

  const commitState = useCallback(
    (updater: (prev: FlowerBoutiquePersistedState) => FlowerBoutiquePersistedState) => {
      setBoutiqueState((prev) => {
        const updated = updater(prev);
        const { nextState, newlyUnlocked } = evaluateFlowerAchievements(updated);
        saveFlowerBoutiqueState(nextState);
        if (newlyUnlocked.length > 0) {
          newlyUnlocked.forEach((ach) => {
            pushToast('🏆', `Floral Achievement Unlocked: ${ach.title} ♡`);
          });
        }
        return nextState;
      });
    },
    [pushToast]
  );

  // Player Movement, Animation, Camera & NPC Simulation
  const [playerX, setPlayerX] = useState(460);
  const [playerY, setPlayerY] = useState(695);
  const [playerFacing, setPlayerFacing] = useState<CharacterDirection>('front');
  const [playerAnim, setPlayerAnim] = useState<CharacterAnimState>('IDLE');
  const [playerFrame, setPlayerFrame] = useState(0);
  const [playerBlinking, setPlayerBlinking] = useState(false);
  const [transientAnim, setTransientAnim] = useState<CharacterAnimState | null>(null);
  const [npcs, setNpcs] = useState<FlowerBoutiqueNpc[]>(() => createInitialFlowerNpcs());
  const [petalTick, setPetalTick] = useState(0);

  const posRef = useRef({ x: 460, y: 695 });
  const targetRef = useRef<{ x: number; y: number } | null>(null);
  const pressedKeysRef = useRef<Set<NormalizedMoveKey>>(new Set());
  const shiftRef = useRef(false);
  const joystickRef = useRef({ x: 0, y: 0 });
  const animCtrlRef = useRef(new CharacterAnimationController());

  const anyModalOpen = bouquetStudioOpen || catalogModal !== null || atelierTab !== null;

  const triggerTransientAnim = useCallback((anim: CharacterAnimState, ms = 1600) => {
    setTransientAnim(anim);
    window.setTimeout(() => setTransientAnim((cur) => (cur === anim ? null : cur)), ms);
  }, []);

  // All interactive stations (for proximity prompts & E/Space activation)
  const stations = useMemo(
    () => [
      ...FLOWER_DISPLAY_ZONES.map((z) => ({
        id: z.id,
        label: z.title,
        x: z.x + z.w / 2,
        y: 576,
        radius: 118,
        onActivate: () =>
          setCatalogModal({
            tab: z.id === 'plant-conservatory' ? 'plants' : 'flowers',
            displayId: z.id,
          }),
      })),
      {
        id: 'gifting-counter',
        label: 'Florist Priya · Gifting & Checkout Counter',
        x: 192,
        y: 580,
        radius: 130,
        onActivate: () => setAtelierTab('gifting'),
      },
      {
        id: 'bouquet-studio',
        label: '10-Step Bouquet Wrapping & Crafting Studio',
        x: 975,
        y: 668,
        radius: 145,
        onActivate: () => setBouquetStudioOpen(true),
      },
      {
        id: 'floral-workshop',
        label: 'Wooden Floral Workshop & Arranging Challenges',
        x: 1605,
        y: 668,
        radius: 145,
        onActivate: () => setAtelierTab('workshop'),
      },
      {
        id: 'velvet-lounge',
        label: 'Sit & Relax in Pastel Velvet Lounge',
        x: 2520,
        y: 668,
        radius: 145,
        onActivate: () => {
          triggerTransientAnim('SITTING', 4000);
          pushToast('☕', 'Relaxing on the blush velvet sofa surrounded by fresh Parisian roses ♡');
        },
      },
      {
        id: 'photo-arch',
        label: 'Floral Photo Arch · Snap to Blue iPhone 15',
        x: 2934,
        y: 584,
        radius: 145,
        onActivate: () => setAtelierTab('photo'),
      },
    ],
    [pushToast, triggerTransientAnim]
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

  // Keyboard Listeners (WASD, Arrows, Shift, E/Space, Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.key === 'Escape') {
          setBouquetStudioOpen(false);
          setCatalogModal(null);
          setAtelierTab(null);
          setActiveNpc(null);
        }
        return;
      }

      if (e.key === 'Escape') {
        setBouquetStudioOpen(false);
        setCatalogModal(null);
        setAtelierTab(null);
        setActiveNpc(null);
        return;
      }
      if (anyModalOpen) return;

      if (e.key === 'Shift') shiftRef.current = true;
      const norm = normalizeMovementKey(e);
      if (norm) {
        releaseTrappedFocus();
        pressedKeysRef.current.add(norm);
        targetRef.current = null;
        if (transientAnim === 'SITTING') setTransientAnim(null);
        e.preventDefault();
        return;
      }
      if (e.key === 'e' || e.key === 'E' || e.key === ' ') {
        e.preventDefault();
        if (nearestStation) {
          nearestStation.onActivate();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Shift') shiftRef.current = false;
      const norm = normalizeMovementKey(e);
      if (norm) pressedKeysRef.current.delete(norm);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [anyModalOpen, nearestStation, transientAnim]);

  // Main RequestAnimationFrame Loop (Player + NPC Waypoints + Ambient Petals)
  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dtSec = Math.min(0.05, (now - last) / 1000);
      last = now;

      setPetalTick((t) => t + dtSec * 1.4);

      if (!anyModalOpen) {
        let vx = joystickRef.current.x;
        let vy = joystickRef.current.y;
        const keys = pressedKeysRef.current;
        if (keys.has('left')) vx -= 1;
        if (keys.has('right')) vx += 1;
        if (keys.has('up')) vy -= 1;
        if (keys.has('down')) vy += 1;

        if (vx === 0 && vy === 0 && targetRef.current) {
          const dxT = targetRef.current.x - posRef.current.x;
          const dyT = targetRef.current.y - posRef.current.y;
          const dist = Math.hypot(dxT, dyT);
          if (dist > 10) {
            vx = dxT / dist;
            vy = dyT / dist;
          } else {
            targetRef.current = null;
          }
        }

        const move = computeCharacterMovement(
          { vx, vy, running: shiftRef.current, customSpeed: WALK_SPEED_WORLD * 1.05 },
          dtSec
        );

        if (move.moving) {
          const resolved = resolveCharacterCollision(
            posRef.current.x,
            posRef.current.y,
            move.dx,
            move.dy,
            FLOOR_BOUNDS,
            BOUTIQUE_COLLIDERS,
            APARTMENT_FOOT_SPEC
          );
          posRef.current = { x: resolved.x, y: resolved.y };
          setPlayerX(resolved.x);
          setPlayerY(resolved.y);
          if (move.direction) setPlayerFacing(move.direction);
        }

        const desiredAnim: CharacterAnimState = move.moving
          ? move.animState
          : transientAnim ?? 'IDLE';
        const animOut = animCtrlRef.current.update(dtSec * 1000, desiredAnim);
        setPlayerAnim(desiredAnim);
        setPlayerFrame(animOut.frame);
        setPlayerBlinking(animOut.blinking);

        // Animate Boutique Customer NPCs smoothly
        setNpcs((prev) =>
          prev.map((npc) => {
            if (npc.waypoints.length <= 1) return npc;
            if (npc.pauseTimer > 0) {
              return { ...npc, pauseTimer: Math.max(0, npc.pauseTimer - dtSec) };
            }
            const target = npc.waypoints[npc.wpIdx];
            const dx = target.x - npc.x;
            const dy = target.y - npc.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 8) {
              return {
                ...npc,
                wpIdx: (npc.wpIdx + 1) % npc.waypoints.length,
                pauseTimer: 2.8 + (npc.id.length % 3),
              };
            }
            const spd = 62 * dtSec;
            return {
              ...npc,
              x: npc.x + (dx / dist) * spd,
              y: npc.y + (dy / dist) * spd,
              stepPhase: npc.stepPhase + dtSec * 4,
            };
          })
        );
      }

      raf = window.requestAnimationFrame(frame);
    };

    raf = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(raf);
  }, [anyModalOpen, transientAnim]);

  const viewportW = useFullViewportWidth(WORLD_H, WORLD_W);
  const cameraX = Math.max(0, Math.min(WORLD_W - viewportW, playerX - viewportW * 0.5));

  // Handlers for Purchasing, Crafting, Plant Care, Gifting, Workshops & Photography
  const handleAddToCart = (
    product: FlowerProductDef,
    color: FlowerColorOption,
    qty: number
  ) => {
    const key = `${product.id}__${color.id}`;
    setCart((prev) => {
      const exists = prev.find((i) => i.key === key);
      if (exists) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i));
      }
      return [...prev, { key, product, color, qty }];
    });
    pushToast('🛍️', `Added ${qty}× ${product.name} (${color.label}) to your Free Flower Bag ♡`);
  };

  const handleBuyProductNow = (
    product: FlowerProductDef,
    color: FlowerColorOption,
    qty: number,
  ): boolean => {
    const receiptNo = `PB-${String(Math.floor(10000 + Math.random() * 89999))}`;
    commitState((prev) => {
      const record: FlowerPurchaseRecord = {
        id: `rec-${Date.now()}`,
        dateISO: new Date().toISOString(),
        receiptNo,
        summary: `${qty}× ${product.name} (${color.label})`,
        itemCount: qty,
        totalCoins: 0,
        balanceAfter: 0,
      };
      return {
        ...prev,
        ownedFlowers: [
          {
            id: `of-${Date.now()}`,
            productId: product.id,
            name: product.name,
            spriteType: product.spriteType,
            colorLabel: color.label,
            colorHex: color.hex,
            qty,
            purchasedAt: new Date().toISOString(),
          },
          ...prev.ownedFlowers,
        ],
        purchaseHistory: [record, ...prev.purchaseHistory],
      };
    });
    if (product.linkedHomeCatalogId) {
      addItemToHome(product.linkedHomeCatalogId, color.hex);
    }
    collectCityItem(product.name, 'Petal & Bloom Boutique');
    logWorldActivity(`Collected ${qty}× ${product.name} FREE at Petal & Bloom Boutique (${receiptNo}) 🌸`);
    pushToast('🌸', `Collected ${qty}× ${product.name} FREE! Saved to Inventory ♡`);
    return true;
  };

  const handleConfirmCartCheckout = (): boolean => {
    if (cart.length === 0) return false;
    const itemCount = cart.reduce((s, i) => s + i.qty, 0);
    const receiptNo = `PB-${String(Math.floor(10000 + Math.random() * 89999))}`;
    const summary = cart.map((i) => `${i.qty}× ${i.product.name}`).join(', ');

    commitState((prev) => {
      const record: FlowerPurchaseRecord = {
        id: `rec-${Date.now()}`,
        dateISO: new Date().toISOString(),
        receiptNo,
        summary,
        itemCount,
        totalCoins: 0,
        balanceAfter: 0,
      };
      const addedFlowers = cart.map((item, idx) => ({
        id: `of-${Date.now()}-${idx}`,
        productId: item.product.id,
        name: item.product.name,
        spriteType: item.product.spriteType,
        colorLabel: item.color.label,
        colorHex: item.color.hex,
        qty: item.qty,
        purchasedAt: new Date().toISOString(),
      }));
      return {
        ...prev,
        ownedFlowers: [...addedFlowers, ...prev.ownedFlowers],
        purchaseHistory: [record, ...prev.purchaseHistory],
      };
    });

    cart.forEach((item) => {
      collectCityItem(item.product.name, 'Petal & Bloom Boutique');
      if (item.product.linkedHomeCatalogId) {
        addItemToHome(item.product.linkedHomeCatalogId, item.color.hex);
      }
    });
    setCart([]);
    logWorldActivity(`Collected ${itemCount} free blooms at Petal & Bloom (${receiptNo}) 💐`);
    pushToast('💐', `Collected ${itemCount} floral items FREE (${receiptNo}) ♡`);
    return true;
  };

  const handleCraftBouquet = (bouquet: CraftedBouquetItem): boolean => {
    const receiptNo = `PB-${String(Math.floor(10000 + Math.random() * 89999))}`;
    commitState((prev) => {
      const record: FlowerPurchaseRecord = {
        id: `rec-${Date.now()}`,
        dateISO: new Date().toISOString(),
        receiptNo,
        summary: `Custom Bouquet: ${bouquet.name}`,
        itemCount: 1,
        totalCoins: 0,
        balanceAfter: 0,
      };
      return {
        ...prev,
        craftedBouquets: [{ ...bouquet, price: 0 }, ...prev.craftedBouquets],
        purchaseHistory: [record, ...prev.purchaseHistory],
      };
    });
    createBouquet(
      bouquet.name,
      bouquet.stems.map((s) => s.spriteType),
      'pastel-wrap',
      bouquet.wrapPaperHex
    );
    collectBouquet(bouquet.name);
    completeCityQuest('q-flowers');
    logWorldActivity(`Hand-crafted "${bouquet.name}" at Petal & Bloom Bouquet Studio 💐`);
    pushToast('💐', `Wrapped "${bouquet.name}" FREE! Added to your Inventory & Indoor Garden ♡`);
    return true;
  };

  const handleAdoptPlant = (
    plant: IndoorPlantDef,
    potStyle: PotStyleId,
    potColor: string
  ): boolean => {
    const receiptNo = `PB-${String(Math.floor(10000 + Math.random() * 89999))}`;
    const newPlant: OwnedBoutiquePlant = {
      id: `pl-${Date.now()}`,
      speciesId: plant.id,
      name: plant.name,
      potStyle,
      potColor,
      growthStage: 1,
      waterCount: 0,
      lastWateredISO: null,
      rotationDeg: 0,
      decorCharm: 'none',
      placedInApartment: false,
      purchasedAt: new Date().toISOString(),
    };
    commitState((prev) => {
      const record: FlowerPurchaseRecord = {
        id: `rec-${Date.now()}`,
        dateISO: new Date().toISOString(),
        receiptNo,
        summary: `Indoor Plant: ${plant.name} (${potStyle} pot)`,
        itemCount: 1,
        totalCoins: 0,
        balanceAfter: 0,
      };
      return {
        ...prev,
        ownedPlants: [newPlant, ...prev.ownedPlants],
        purchaseHistory: [record, ...prev.purchaseHistory],
      };
    });
    collectCityItem(plant.name, 'Petal & Bloom Conservatory');
    pushToast('🪴', `Adopted ${plant.name} FREE! Water it to nurture growth up to Radiant Bloom ♡`);
    return true;
  };

  const handleWaterPlant = (plantId: string) => {
    triggerTransientAnim('WATERING', 1500);
    waterAllGarden();
    waterRooftopFlowers();
    commitState((prev) => ({
      ...prev,
      ownedPlants: prev.ownedPlants.map((p) => {
        if (p.id !== plantId) return p;
        const nextWater = p.waterCount + 1;
        const nextStage = Math.min(4, 1 + Math.floor(nextWater / 1)) as 1 | 2 | 3 | 4;
        return {
          ...p,
          waterCount: nextWater,
          growthStage: nextStage,
          lastWateredISO: new Date().toISOString(),
        };
      }),
    }));
    pushToast('💧', 'Watered your indoor plant — healthy pastel foliage is thriving! 🌿');
  };

  const handleRepotPlant = (plantId: string) => {
    commitState((prev) => ({
      ...prev,
      ownedPlants: prev.ownedPlants.map((p) => {
        if (p.id !== plantId) return p;
        const idx = POT_OPTIONS.findIndex((o) => o.id === p.potStyle);
        const nextPot = POT_OPTIONS[(idx + 1) % POT_OPTIONS.length];
        return { ...p, potStyle: nextPot.id, potColor: nextPot.defaultColor };
      }),
    }));
    pushToast('🏺', 'Repotted into a fresh designer vessel ♡');
  };

  const handleRotatePlant = (plantId: string) => {
    commitState((prev) => ({
      ...prev,
      ownedPlants: prev.ownedPlants.map((p) =>
        p.id === plantId ? { ...p, rotationDeg: (p.rotationDeg + 90) % 360 } : p
      ),
    }));
  };

  const handleDecoratePlant = (plantId: string) => {
    const charms: OwnedBoutiquePlant['decorCharm'][] = [
      'none',
      'gold-ribbon',
      'pearl-pins',
      'fairy-lights',
    ];
    commitState((prev) => ({
      ...prev,
      ownedPlants: prev.ownedPlants.map((p) => {
        if (p.id !== plantId) return p;
        const idx = charms.indexOf(p.decorCharm);
        return { ...p, decorCharm: charms[(idx + 1) % charms.length] };
      }),
    }));
    pushToast('✨', 'Updated decorative botanical charm on your potted plant ♡');
  };

  const handlePlacePlantInApartment = (plantId: string) => {
    const found = boutiqueState.ownedPlants.find((p) => p.id === plantId);
    if (!found) return;
    const catMap: Record<OwnedBoutiquePlant['speciesId'], string> = {
      monstera: 'cat-monstera',
      'money-plant': 'cat-plant',
      'peace-lily': 'cat-plant',
      'snake-plant': 'cat-plant',
      pothos: 'cat-hangingplant',
      bonsai: 'cat-plant',
      succulents: 'cat-plant',
      cactus: 'cat-plant',
      'indoor-palm': 'cat-monstera',
      'flowering-plant': 'cat-plant',
    };
    addItemToHome(catMap[found.speciesId], found.potColor);
    commitState((prev) => ({
      ...prev,
      ownedPlants: prev.ownedPlants.map((p) =>
        p.id === plantId ? { ...p, placedInApartment: true } : p
      ),
    }));
    pushToast('🏠', `Placed ${found.name} into Sriya’s Apartment Edit Room Inventory ♡`);
  };

  const handleCreateGift = (gift: FloralGiftCreation): boolean => {
    const receiptNo = `PB-${String(Math.floor(10000 + Math.random() * 89999))}`;
    commitState((prev) => {
      const record: FlowerPurchaseRecord = {
        id: `rec-${Date.now()}`,
        dateISO: new Date().toISOString(),
        receiptNo,
        summary: `${gift.occasion} for ${gift.recipientName}`,
        itemCount: 1,
        totalCoins: 0,
        balanceAfter: 0,
      };
      return {
        ...prev,
        floralGifts: [{ ...gift, price: 0 }, ...prev.floralGifts],
        purchaseHistory: [record, ...prev.purchaseHistory],
      };
    });
    if (gift.giftedToNpc) {
      pushToast(
        '💝',
        `${gift.giftedToNpc} beamed with joy: "Thank you so much Sriya! This ${gift.occasion} is breathtaking!" ♡`
      );
    } else {
      pushToast('🎁', `Wrapped ${gift.occasion} for ${gift.recipientName} FREE & saved to your Gift Inventory ♡`);
    }
    return true;
  };

  const handleCompleteWorkshop = (workshop: FloralWorkshopDef, customTitle: string) => {
    const imgUrl = makeWorkshopSvgDataUrl(customTitle, workshop.accentColor);
    saveArtwork({
      title: `Floral Studio: ${customTitle}`,
      medium: 'Watercolor',
      imageDataUrl: imgUrl,
      displayOnWall: true,
    });
    commitState((prev) => ({
      ...prev,
      workshopGallery: [
        {
          id: `wg-${Date.now()}`,
          title: customTitle,
          workshopId: workshop.id,
          accentColor: workshop.accentColor,
          createdAt: new Date().toISOString(),
        },
        ...prev.workshopGallery,
      ],
    }));
    logWorldActivity(`Completed "${workshop.title}" & hung creation in Apartment Gallery 🌸`);
    pushToast(
      '🎨',
      `Workshop Complete! Saved "${customTitle}" to your Apartment Gallery ♡`
    );
  };

  const handleSnapFloralPhoto = (backdropLabel: string, caption: string, accent: string) => {
    snapApartmentPhoto({
      roomName: `Petal & Bloom · ${backdropLabel}`,
      timeOfDay: aptState.timeOfDay,
      weather: aptState.weather,
      caption,
      accent,
    });
    commitState((prev) => ({
      ...prev,
      photosTaken: prev.photosTaken + 1,
    }));
    pushToast('📸', 'Saved boutique photo to Sriya’s Blue iPhone 15 Gallery ♡');
  };

  const totalCartItems = cart.reduce((sum, i) => sum + i.qty, 0);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#FFF6FA] select-none text-[#263052]">
      {/* Top Luxury Parisian × Korean Boutique Header Bar */}
      <div className="fixed top-2.5 left-2.5 right-2.5 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 bg-[#FFFDF9]/95 backdrop-blur-md px-3 py-1.5 rounded-2xl border-2 border-[#DFC088] shadow-md">
          <button
            type="button"
            onClick={onExitToCity}
            className="px-2.5 py-1.5 rounded-xl bg-[#263052] text-white font-pixel text-[8.5px] flex items-center gap-1 hover:bg-[#344270]"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> BACK TO CITY
          </button>
          <div>
            <p className="font-pixel text-[10px] leading-tight">💐 PETAL &amp; BLOOM FLOWER SHOP</p>
            <p className="text-[10px] text-[#6A739C] leading-tight">
              Parisian Floral Atelier · 100% Free Collection
            </p>
          </div>
        </div>

        {/* Compact Top Navigation Bar: FLOWERS · PLANTS · BOUQUETS · GIFTS · MY COLLECTION */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-[#FFFDF9]/95 backdrop-blur-md px-2.5 py-1.5 rounded-2xl border-2 border-[#DFC088] shadow-md">
          <button
            type="button"
            onClick={() => setCatalogModal({ tab: 'flowers', displayId: 'all' })}
            className="px-2.5 py-1.5 rounded-xl bg-[#FFF0F7] border border-[#F5B7D3] text-[#C8437C] font-pixel text-[8px]"
          >
            🌹 FLOWERS
          </button>
          <button
            type="button"
            onClick={() => setCatalogModal({ tab: 'plants', displayId: 'plant-conservatory' })}
            className="px-2.5 py-1.5 rounded-xl bg-[#58C482] text-white font-pixel text-[8px] flex items-center gap-1"
          >
            <Sprout className="w-3.5 h-3.5" /> PLANTS
          </button>
          <button
            type="button"
            onClick={() => setBouquetStudioOpen(true)}
            className="px-2.5 py-1.5 rounded-xl bg-[#E8669E] text-white font-pixel text-[8px] flex items-center gap-1"
          >
            <Flower2 className="w-3.5 h-3.5" /> BOUQUETS
          </button>
          <button
            type="button"
            onClick={() => setAtelierTab('gifting')}
            className="px-2.5 py-1.5 rounded-xl bg-[#FFF6EB] border border-[#DFC088] text-[#9E7835] font-pixel text-[8px] flex items-center gap-1"
          >
            <Gift className="w-3.5 h-3.5" /> GIFTS
          </button>
          <button
            type="button"
            onClick={() => setAtelierTab('bag')}
            className="px-2.5 py-1.5 rounded-xl bg-[#263052] text-white font-pixel text-[8px] flex items-center gap-1"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> MY COLLECTION ({totalCartItems + boutiqueState.craftedBouquets.length + boutiqueState.ownedPlants.length})
          </button>
          <button
            type="button"
            onClick={() => setAtelierTab('workshop')}
            className="px-2 py-1.5 rounded-xl bg-[#F5F0FF] border border-[#CDBBFF] text-[#6E53B8] font-pixel text-[8px] flex items-center gap-1"
            title="Floral Arranging Workshop"
          >
            <Scissors className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setAtelierTab('photo')}
            className="px-2 py-1.5 rounded-xl bg-[#EDFFF4] border border-[#8EEBC6] text-[#2F8B58] font-pixel text-[8px] flex items-center gap-1"
            title="Boutique Photo Corner"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setAmbientMusicOn((v) => !v)}
            className="p-1.5 rounded-xl bg-white border border-[#E5D5E0] text-[#5B6488]"
            title={ambientMusicOn ? 'Mute soft boutique ambience' : 'Play soft instrumental boutique ambience'}
            aria-label="Toggle boutique ambient music"
          >
            {ambientMusicOn ? <Volume2 className="w-3.5 h-3.5 text-[#E8669E]" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Panoramic Luxury Flower Boutique SVG World */}
      <FlowerBoutiqueSceneSvg
        worldW={WORLD_W}
        worldH={WORLD_H}
        cameraX={cameraX}
        viewportW={viewportW}
        timeOfDay={aptState.timeOfDay}
        weather={aptState.weather}
        petalTick={petalTick}
        playerX={playerX}
        playerY={playerY}
        playerFacing={playerFacing}
        playerAnim={playerAnim}
        playerFrame={playerFrame}
        playerBlinking={playerBlinking}
        appearance={appearance}
        npcs={npcs}
        activeStationId={nearestStation?.id ?? null}
        onFloorClick={(wx, wy) => {
          if (transientAnim === 'SITTING') setTransientAnim(null);
          targetRef.current = {
            x: Math.max(FLOOR_BOUNDS.minX, Math.min(FLOOR_BOUNDS.maxX, wx)),
            y: Math.max(FLOOR_BOUNDS.minY, Math.min(FLOOR_BOUNDS.maxY, wy)),
          };
        }}
        onOpenDisplay={(displayId) =>
          setCatalogModal({
            tab: displayId === 'plant-conservatory' ? 'plants' : 'flowers',
            displayId,
          })
        }
        onOpenBouquetStudio={() => setBouquetStudioOpen(true)}
        onOpenGifting={() => setAtelierTab('gifting')}
        onOpenWorkshop={() => setAtelierTab('workshop')}
        onOpenPhotoMode={() => setAtelierTab('photo')}
        onSitLounge={() => {
          triggerTransientAnim('SITTING', 4000);
          pushToast('☕', 'Relaxing on the blush velvet sofa surrounded by fresh Parisian roses ♡');
        }}
        onSelectNpc={(npc) => setActiveNpc(npc)}
      />

      {/* Contextual Proximity Interaction Pill */}
      {!anyModalOpen && nearestStation && !activeNpc && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-30">
          <button
            type="button"
            onClick={nearestStation.onActivate}
            className="px-4 py-2 rounded-2xl bg-[#FFFDF9]/95 border-2 border-[#DFC088] shadow-xl flex items-center gap-2 hover:scale-[1.02] transition"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#E8669E] shrink-0" />
            <span className="text-xs font-bold">{nearestStation.label}</span>
          </button>
        </div>
      )}

      {/* Florist Priya & Boutique NPC Conversation Card */}
      {activeNpc && !anyModalOpen && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[92vw] max-w-lg rounded-3xl bg-[#FFFDF9]/98 border-2 border-[#DFC088] shadow-2xl p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div
                className="w-9 h-9 rounded-2xl border-2 border-[#263052] flex items-center justify-center text-sm font-bold text-[#263052]"
                style={{ backgroundColor: activeNpc.outfitColor }}
              >
                {activeNpc.name[0]}
              </div>
              <div>
                <p className="font-pixel text-[10px]">
                  {activeNpc.name.toUpperCase()} · {activeNpc.role}
                </p>
                <p className="text-[11px] text-[#5B6488] flex items-center gap-1">
                  <MessageCircle className="w-3 h-3 text-[#E8669E]" /> Petal &amp; Bloom Boutique
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveNpc(null)}
              className="p-1.5 rounded-xl bg-[#FFF0F7]"
              aria-label="Close dialogue"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs font-medium mt-2.5 leading-relaxed">“{activeNpc.greeting}”</p>
          <p className="text-[11px] text-[#6A739C] mt-1.5 bg-[#FFF6EB] px-3 py-1.5 rounded-xl border border-[#EFE2CA]">
            💡 {activeNpc.tip}
          </p>

          {activeNpc.actionType && activeNpc.actionLabel && (
            <button
              type="button"
              onClick={() => {
                const act = activeNpc.actionType;
                setActiveNpc(null);
                if (act === 'bouquet') setBouquetStudioOpen(true);
                else if (act === 'plants') setCatalogModal({ tab: 'plants', displayId: 'plant-conservatory' });
                else if (act === 'gifting') setAtelierTab('gifting');
                else if (act === 'workshop') setAtelierTab('workshop');
                else if (act === 'bag') setAtelierTab('bag');
              }}
              className="mt-3 w-full py-2 rounded-xl bg-[#E8669E] text-white font-pixel text-[9px]"
            >
              {activeNpc.actionLabel} →
            </button>
          )}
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
                if (dx !== 0 || dy !== 0) targetRef.current = null;
                joystickRef.current = { x: dx, y: dy };
              }}
            />
          </div>
          <div className="pointer-events-auto">
            <MobileActionControls
              onInteract={() => nearestStation?.onActivate()}
              onAction={() => setBouquetStudioOpen(true)}
              onRunChange={(running) => {
                shiftRef.current = running;
              }}
              onOpenPhone={() => setActivePanel(activePanel === 'iphone' ? null : 'iphone')}
              onOpenInventory={() => setAtelierTab('bag')}
            />
          </div>
        </div>
      )}

      {/* Modals */}
      {bouquetStudioOpen && (
        <BouquetStudioModal
          craftedBouquets={boutiqueState.craftedBouquets}
          onCraftBouquet={handleCraftBouquet}
          onClose={() => setBouquetStudioOpen(false)}
        />
      )}

      {catalogModal && (
        <FlowerShoppingAndPlantsModal
          initialTab={catalogModal.tab}
          initialDisplayId={catalogModal.displayId}
          dailySpecialId={dailySpecialId}
          ownedPlants={boutiqueState.ownedPlants}
          onAddToCart={handleAddToCart}
          onBuyProductNow={handleBuyProductNow}
          onAdoptPlant={handleAdoptPlant}
          onWaterPlant={handleWaterPlant}
          onRepotPlant={handleRepotPlant}
          onRotatePlant={handleRotatePlant}
          onDecoratePlant={handleDecoratePlant}
          onPlacePlantInApartment={handlePlacePlantInApartment}
          onClose={() => setCatalogModal(null)}
        />
      )}

      {atelierTab && (
        <FloralGiftAndWorkshopModal
          initialTab={atelierTab}
          state={boutiqueState}
          cart={cart}
          npcNames={npcs.map((n) => n.name)}
          onCreateGift={handleCreateGift}
          onCompleteWorkshop={handleCompleteWorkshop}
          onUpdateCartQty={(key, delta) =>
            setCart((prev) =>
              prev
                .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
                .filter((i) => i.qty > 0)
            )
          }
          onRemoveCartItem={(key) => setCart((prev) => prev.filter((i) => i.key !== key))}
          onConfirmCartCheckout={handleConfirmCartCheckout}
          onSnapFloralPhoto={handleSnapFloralPhoto}
          onClose={() => setAtelierTab(null)}
        />
      )}
    </div>
  );
};
