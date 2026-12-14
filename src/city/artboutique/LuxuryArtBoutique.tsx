import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  MessageCircle,
  Palette,
  ShoppingBag,
  Sparkles,
  Wand2,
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
import { useCustomization } from '../../editor/CustomizationContext';
import { RectCollider } from '../../engine/collisionSystem';
import { MobileActionControls } from '../../mobile/MobileActionControls';
import { useMobile } from '../../mobile/MobileContext';
import { VirtualJoystick } from '../../mobile/VirtualJoystick';
import { usePersonal } from '../../personal/PersonalContext';
import { useCreativeStudio } from '../../studio/CreativeStudioContext';
import { CharacterFacing } from '../../types/apartment';
import { useWorld } from '../../world/WorldContext';
import { useCity } from '../CityContext';
import {
  ArtBoutiquePersistedState,
  BOUTIQUE_PRODUCTS,
  BOUTIQUE_SECTIONS,
  BoutiqueBasketEntry,
  BoutiqueProduct,
  BoutiquePurchaseRecord,
  BoutiqueSectionSpec,
  BoutiqueWorkshopDef,
  CustomStationeryCreation,
  ProductColorVariant,
  evaluateBoutiqueAchievements,
  loadArtBoutiqueState,
  saveArtBoutiqueState,
} from './artBoutiqueData';
import { useFullViewportWidth } from '../useFullViewportWidth';
import { ArtTestingStudioModal } from './ArtTestingStudioModal';
import { BoutiqueProductModal } from './BoutiqueProductModal';
import { BoutiqueWorkshopsAndBagModal } from './BoutiqueWorkshopsAndBagModal';
import { PersonalizationCounterModal } from './PersonalizationCounterModal';
import { ExtendedStationeryArtKey, StationeryPixelArtGroup } from './StationeryPixelArt';

interface LuxuryArtBoutiqueProps {
  onExitToCity: () => void;
}

const WORLD_W = 3200;
const WORLD_H = 900;
const BOUTIQUE_BOUNDS = { minX: 54, maxX: WORLD_W - 54, minY: 552, maxY: 848 };

const SPECIAL_STATIONS = {
  checkout: { id: 'checkout', name: 'Checkout Counter', x: 74, y: 468, w: 236, h: 82, standX: 192, standY: 598 },
  personalization: { id: 'personalization', name: 'Personalization Counter', x: 2368, y: 460, w: 256, h: 88, standX: 2496, standY: 598 },
  testingStudio: { id: 'testing-studio', name: 'Luxury Art Testing Studio', x: 2684, y: 668, w: 416, h: 92, standX: 2892, standY: 632 },
  workshopTable: { id: 'workshop-salon', name: 'Creative Workshops Salon', x: 1934, y: 676, w: 274, h: 82, standX: 2071, standY: 632 },
};

const BOUTIQUE_COLLIDERS: RectCollider[] = [
  { id: 'ab-col-checkout', label: 'Checkout Counter', x: 78, y: 492, w: 228, h: 56 },
  { id: 'ab-col-personalization', label: 'Personalization Counter', x: 2372, y: 490, w: 248, h: 56 },
  { id: 'ab-col-studio', label: 'Art Testing Desks', x: 2694, y: 694, w: 396, h: 54 },
  { id: 'ab-col-workshop', label: 'Workshop Salon Table', x: 1944, y: 698, w: 254, h: 50 },
  ...BOUTIQUE_SECTIONS.map((s) => ({
    id: `ab-col-${s.id}`,
    label: s.title,
    x: s.x + 6,
    y: s.row === 'back' ? 496 : s.y + 18,
    w: s.w - 12,
    h: s.row === 'back' ? 52 : 50,
  })),
];

interface BoutiqueNpc {
  id: string;
  name: string;
  role: string;
  hairColor: string;
  outfitColor: string;
  accentColor: string;
  skinTone: string;
  x: number;
  y: number;
  waypoints: { x: number; y: number }[];
  wpIdx: number;
  pauseTimer: number;
  stepPhase: number;
  greeting: string;
  actionType?: 'checkout' | 'personalize' | 'workshops' | 'studio';
  actionLabel?: string;
}

function createInitialBoutiqueNpcs(): BoutiqueNpc[] {
  return [
    {
      id: 'bn-evelyn',
      name: 'Evelyn',
      role: 'Boutique Owner',
      hairColor: '#4E312B',
      outfitColor: '#FF9FCB',
      accentColor: '#FFFBF6',
      skinTone: '#F6D1B8',
      x: 192,
      y: 494,
      waypoints: [{ x: 192, y: 494 }],
      wpIdx: 0,
      pauseTimer: 99,
      stepPhase: 0,
      greeting: 'Welcome to Pastel Palette Creative Boutique, Sriya! Bring your basket here whenever you’re ready to check out, or ask about our weekly limited editions ♡',
      actionType: 'checkout',
      actionLabel: 'Open Checkout Counter',
    },
    {
      id: 'bn-sora',
      name: 'Sora',
      role: 'Shop Assistant',
      hairColor: '#2B2233',
      outfitColor: '#CDBBFF',
      accentColor: '#FFFDF9',
      skinTone: '#F4C9B0',
      x: 2496,
      y: 494,
      waypoints: [{ x: 2496, y: 494 }],
      wpIdx: 0,
      pauseTimer: 99,
      stepPhase: 1,
      greeting: 'Hi Sriya! I can gold-foil your name onto custom journals, greeting cards, bookmarks, or luxury gift boxes right here!',
      actionType: 'personalize',
      actionLabel: 'Open Personalization Counter',
    },
    {
      id: 'bn-hana',
      name: 'Hana',
      role: 'Art Instructor',
      hairColor: '#5C3848',
      outfitColor: '#A8D8FF',
      accentColor: '#FFFBF6',
      skinTone: '#F3C7AD',
      x: 2290,
      y: 626,
      waypoints: [
        { x: 2240, y: 626 },
        { x: 2630, y: 628 },
        { x: 2060, y: 622 },
      ],
      wpIdx: 0,
      pauseTimer: 3,
      stepPhase: 0,
      greeting: 'The Art Testing Studio easels are prepped with 300gsm paper and pastel palettes! Want to paint or join today’s Calligraphy & Watercolour workshops?',
      actionType: 'workshops',
      actionLabel: 'View Creative Workshops',
    },
    {
      id: 'bn-mei',
      name: 'Mei',
      role: 'Stationery Lover',
      hairColor: '#222638',
      outfitColor: '#FFE082',
      accentColor: '#FFFDF9',
      skinTone: '#F6D3BE',
      x: 1290,
      y: 616,
      waypoints: [
        { x: 1320, y: 612 },
        { x: 1540, y: 616 },
        { x: 960, y: 614 },
      ],
      wpIdx: 0,
      pauseTimer: 3.5,
      stepPhase: 2,
      greeting: 'The Korean weekly planners and Kyoto fountain-pen paper in the glass cabinets are an absolute dream ✨',
    },
    {
      id: 'bn-leo',
      name: 'Leo',
      role: 'Visiting Artist',
      hairColor: '#3A2A22',
      outfitColor: '#7CE0B8',
      accentColor: '#E9FFF4',
      skinTone: '#E8B899',
      x: 2820,
      y: 642,
      waypoints: [
        { x: 2820, y: 642 },
        { x: 2960, y: 644 },
        { x: 2740, y: 636 },
      ],
      wpIdx: 0,
      pauseTimer: 4,
      stepPhase: 1,
      greeting: 'Testing the jelly gouache and rose-gold brushes at the studio desk — the blending is silky smooth!',
      actionType: 'studio',
      actionLabel: 'Sit & Paint in Studio',
    },
  ];
}

export const LuxuryArtBoutique: React.FC<LuxuryArtBoutiqueProps> = ({ onExitToCity }) => {
  const { activePanel, setActivePanel, pushToast } = useApartment();
  const { appearance } = useCharacterState();
  const { addItemToHome } = useCustomization();
  const { saveArtwork, addMemoryItem, addInspirationCard, addIdea } = useCreativeStudio();
  const { snapApartmentPhoto } = usePersonal();
  const { collectCityItem } = useCity();
  const { logWorldActivity } = useWorld();
  const { settings: mobileSettings, shouldShowTouchControls, mobileHubOpen } = useMobile();

  const [boutiqueState, setBoutiqueState] = useState<ArtBoutiquePersistedState>(() =>
    loadArtBoutiqueState()
  );
  useEffect(() => {
    saveArtBoutiqueState(boutiqueState);
  }, [boutiqueState]);

  const [basket, setBasket] = useState<BoutiqueBasketEntry[]>([]);
  const [openSection, setOpenSection] = useState<BoutiqueSectionSpec | null>(null);
  const [bagTab, setBagTab] = useState<'checkout' | 'inventory' | 'history' | 'workshops' | null>(null);
  const [studioCanvasOpen, setStudioCanvasOpen] = useState(false);
  const [personalizeOpen, setPersonalizeOpen] = useState(false);
  const [talkingNpc, setTalkingNpc] = useState<BoutiqueNpc | null>(null);

  // Player state
  const [pos, setPos] = useState({ x: 240, y: 790 });
  const [facing, setFacing] = useState<CharacterFacing>('back');
  const [isMoving, setIsMoving] = useState(false);
  const [isSprinting, setIsSprinting] = useState(false);
  const [walkTarget, setWalkTarget] = useState<{ x: number; y: number } | null>(null);
  const [npcs, setNpcs] = useState<BoutiqueNpc[]>(() => createInitialBoutiqueNpcs());
  const [envTick, setEnvTick] = useState(0);

  const heldKeysRef = useRef<Set<NormalizedMoveKey>>(new Set());
  const touchDirRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const touchRunRef = useRef(false);
  const posRef = useRef(pos);
  const walkTargetRef = useRef(walkTarget);

  const uiLocked =
    activePanel !== null ||
    mobileHubOpen ||
    openSection !== null ||
    bagTab !== null ||
    studioCanvasOpen ||
    personalizeOpen ||
    talkingNpc !== null;
  const uiLockedRef = useRef(uiLocked);

  posRef.current = pos;
  walkTargetRef.current = walkTarget;
  uiLockedRef.current = uiLocked;

  const animCtrlRef = useRef(new CharacterAnimationController());
  const [animTick, setAnimTick] = useState({ frame: 0, blinking: false });

  useEffect(() => {
    const id = window.setInterval(() => setEnvTick((t) => (t + 1) % 24), 300);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    heldKeysRef.current.clear();
    touchDirRef.current = { dx: 0, dy: 0 };
    touchRunRef.current = false;
    setIsMoving(false);
    setIsSprinting(false);
    if (uiLocked) setWalkTarget(null);
    else releaseTrappedFocus();
  }, [uiLocked]);

  const commitBoutiqueUpdate = useCallback(
    (updater: (prev: ArtBoutiquePersistedState) => ArtBoutiquePersistedState) => {
      setBoutiqueState((prev) => {
        const updated = updater(prev);
        const { nextState, newlyUnlocked } = evaluateBoutiqueAchievements(updated);
        for (const a of newlyUnlocked) {
          window.setTimeout(
            () => pushToast('🏆', `Unlocked Art & Stationery Badge: "${a.title}"!`),
            320
          );
        }
        return nextState;
      });
    },
    [pushToast]
  );

  const handleAddToBasket = useCallback(
    (product: BoutiqueProduct, variant: ProductColorVariant, qty: number) => {
      const key = `${product.id}::${variant.id}`;
      setBasket((prev) => {
        const idx = prev.findIndex((e) => e.key === key);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], qty: Math.min(9, next[idx].qty + qty) };
          return next;
        }
        return [...prev, { key, product, variant, qty }];
      });
      pushToast('🛍️', `Added ${qty}× ${product.name} (${variant.label}) to basket!`);
    },
    [pushToast]
  );

  const executePurchaseEntries = useCallback(
    (entries: BoutiqueBasketEntry[]): BoutiquePurchaseRecord | null => {
      if (entries.length === 0) return null;

      const receiptNo = `AS-${String(Date.now()).slice(-5)}`;
      const nowIso = new Date().toISOString();
      const summary = entries.map((e) => `${e.product.name} (${e.variant.label}) ×${e.qty}`).join(', ');
      const itemCount = entries.reduce((s, e) => s + e.qty, 0);

      const createdRecord: BoutiquePurchaseRecord = {
        id: `ab-rec-${Date.now()}`,
        dateISO: nowIso,
        receiptNo,
        itemsSummary: summary,
        itemCount,
        totalCoins: 0,
        balanceAfter: 0,
      };

      commitBoutiqueUpdate((prev) => {
        const nextInv = [...prev.inventory];
        for (const entry of entries) {
          const idx = nextInv.findIndex(
            (i) => i.productId === entry.product.id && i.variantLabel === entry.variant.label
          );
          if (idx >= 0) {
            nextInv[idx] = { ...nextInv[idx], qty: nextInv[idx].qty + entry.qty };
          } else {
            nextInv.unshift({
              id: `ab-inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              productId: entry.product.id,
              sectionId: entry.product.sectionId,
              name: entry.product.name,
              spriteKey: entry.product.spriteKey,
              variantLabel: entry.variant.label,
              variantHex: entry.variant.hex,
              qty: entry.qty,
              purchasedAt: nowIso,
            });
          }
        }
        return {
          ...prev,
          inventory: nextInv,
          purchaseHistory: [createdRecord, ...prev.purchaseHistory].slice(0, 100),
        };
      });

      for (const entry of entries) {
        collectCityItem(`${entry.product.name} (${entry.variant.label})`, 'ART & STATIONERY ♡');
        addMemoryItem({
          title: `🎨 ${entry.product.name}`,
          dateStr: new Date().toLocaleDateString(),
          tag: 'Art & Stationery',
          color: entry.variant.hex,
          note: `${entry.variant.label} · ${entry.product.description}`,
        });
        if (entry.product.linkedHomeCatalogId) {
          addItemToHome(entry.product.linkedHomeCatalogId, entry.variant.hex);
        }
      }
      logWorldActivity(`Collected ${itemCount} free item(s) at ART & STATIONERY ♡`);
      pushToast('🎨', `Collected ${itemCount} item(s) FREE (#${receiptNo}) — synced to Study Room & Art Studio ♡`);
      return createdRecord;
    },
    [commitBoutiqueUpdate, collectCityItem, addMemoryItem, addItemToHome, logWorldActivity, pushToast]
  );

  const handleConfirmBasketCheckout = useCallback((): BoutiquePurchaseRecord | null => {
    const rec = executePurchaseEntries(basket);
    if (rec) setBasket([]);
    return rec;
  }, [basket, executePurchaseEntries]);

  const handleQuickBuy = useCallback(
    (product: BoutiqueProduct, variant: ProductColorVariant, qty: number): boolean => {
      const rec = executePurchaseEntries([{ key: `${product.id}::${variant.id}`, product, variant, qty }]);
      return rec !== null;
    },
    [executePurchaseEntries]
  );

  const handleCreateCustomItem = useCallback(
    (item: Omit<CustomStationeryCreation, 'id' | 'createdAt'>): boolean => {
      const nowIso = new Date().toISOString();
      const created: CustomStationeryCreation = {
        ...item,
        price: 0,
        id: `ab-cust-${Date.now()}`,
        createdAt: nowIso,
      };
      commitBoutiqueUpdate((prev) => ({
        ...prev,
        customCreations: [created, ...prev.customCreations],
        purchaseHistory: [
          {
            id: `ab-rec-c-${Date.now()}`,
            dateISO: nowIso,
            receiptNo: `CUSTOM-${String(Date.now()).slice(-4)}`,
            itemsSummary: `Personalized ${item.customName}'s ${item.kind} (${item.coverPattern})`,
            itemCount: 1,
            totalCoins: 0,
            balanceAfter: 0,
          },
          ...prev.purchaseHistory,
        ].slice(0, 100),
      }));
      addInspirationCard({
        title: `${item.customName}'s ${item.kind}`,
        category: 'Sticky Note',
        accentColor: item.coverColor,
        content: `Custom embossed ${item.kind} (${item.coverPattern}) ${item.stickerSet.join(' ')}`,
      });
      pushToast('✨', `Crafted personalized "${item.customName}'s ${item.kind}" FREE & saved to Inventory!`);
      return true;
    },
    [commitBoutiqueUpdate, addInspirationCard, pushToast]
  );

  const handleSaveStudioArtwork = useCallback(
    ({ title, imageDataUrl }: { title: string; imageDataUrl: string }) => {
      saveArtwork({
        title,
        medium: 'Watercolor',
        imageDataUrl,
        displayOnWall: true,
        savedToPhone: true,
      });
      snapApartmentPhoto({
        roomName: 'Pastel Palette Art Testing Studio',
        timeOfDay: 'morning',
        weather: 'clear',
        caption: `Artwork: "${title}" 🎨♡`,
        accent: '#FF9FCB',
        imageDataUrl,
      });
      addIdea(`Created "${title}" at Pastel Palette Art Studio 🎨`, 'Art Studio', '#FF9FCB');
      commitBoutiqueUpdate((prev) => ({
        ...prev,
        artworksCreatedCount: prev.artworksCreatedCount + 1,
      }));
      logWorldActivity(`Painted "${title}" at Pastel Palette Art Testing Studio 🎨`);
      pushToast('🎨', `Saved "${title}" to Sriya’s Apartment Gallery (ready to display on walls) & iPhone!`);
      setStudioCanvasOpen(false);
    },
    [saveArtwork, snapApartmentPhoto, addIdea, commitBoutiqueUpdate, logWorldActivity, pushToast]
  );

  const handleCompleteWorkshop = useCallback(
    (ws: BoutiqueWorkshopDef) => {
      const already = boutiqueState.completedWorkshopIds.includes(ws.id);
      commitBoutiqueUpdate((prev) => ({
        ...prev,
        completedWorkshopIds: already
          ? prev.completedWorkshopIds
          : [...prev.completedWorkshopIds, ws.id],
      }));
      logWorldActivity(`Attended ${ws.title} at ART & STATIONERY ♡ ✨`);
      pushToast(
        '🎨',
        already
          ? `Replayed ${ws.title} with ${ws.instructor}! ♡`
          : `Completed ${ws.title} with ${ws.instructor}! ✨`
      );
    },
    [boutiqueState.completedWorkshopIds, commitBoutiqueUpdate, logWorldActivity, pushToast]
  );

  // Proximity checks
  const nearestSection = useMemo(() => {
    let best: { sec: BoutiqueSectionSpec; dist: number } | null = null;
    for (const sec of BOUTIQUE_SECTIONS) {
      const cx = sec.x + sec.w / 2;
      const cy = sec.row === 'back' ? 565 : sec.y + sec.h / 2;
      const dist = Math.hypot(pos.x - cx, pos.y - cy);
      if (dist <= 118 && (!best || dist < best.dist)) best = { sec, dist };
    }
    return best?.sec ?? null;
  }, [pos.x, pos.y]);

  const nearestSpecial = useMemo(() => {
    const list = [
      { id: 'checkout' as const, label: 'CHECKOUT COUNTER', x: SPECIAL_STATIONS.checkout.standX, y: SPECIAL_STATIONS.checkout.standY },
      { id: 'personalization' as const, label: 'PERSONALIZATION COUNTER', x: SPECIAL_STATIONS.personalization.standX, y: SPECIAL_STATIONS.personalization.standY },
      { id: 'testing-studio' as const, label: 'ART TESTING STUDIO', x: SPECIAL_STATIONS.testingStudio.standX, y: SPECIAL_STATIONS.testingStudio.standY },
      { id: 'workshop-salon' as const, label: 'CREATIVE WORKSHOPS', x: SPECIAL_STATIONS.workshopTable.standX, y: SPECIAL_STATIONS.workshopTable.standY },
    ];
    let best: { id: typeof list[number]['id']; label: string; dist: number } | null = null;
    for (const s of list) {
      const dist = Math.hypot(pos.x - s.x, pos.y - s.y);
      if (dist <= 125 && (!best || dist < best.dist)) best = { id: s.id, label: s.label, dist };
    }
    return best;
  }, [pos.x, pos.y]);

  const nearestNpc = useMemo(() => {
    let best: { npc: BoutiqueNpc; dist: number } | null = null;
    for (const n of npcs) {
      const dist = Math.hypot(pos.x - n.x, pos.y - n.y);
      if (dist <= 95 && (!best || dist < best.dist)) best = { npc: n, dist };
    }
    return best?.npc ?? null;
  }, [pos.x, pos.y, npcs]);

  const triggerInteract = useCallback(() => {
    if (nearestSpecial) {
      if (nearestSpecial.id === 'checkout') setBagTab('checkout');
      else if (nearestSpecial.id === 'personalization') setPersonalizeOpen(true);
      else if (nearestSpecial.id === 'testing-studio') setStudioCanvasOpen(true);
      else if (nearestSpecial.id === 'workshop-salon') setBagTab('workshops');
      return;
    }
    if (nearestSection) {
      setOpenSection(nearestSection);
      return;
    }
    if (nearestNpc) {
      setTalkingNpc(nearestNpc);
      return;
    }
    pushToast('🎀', 'Approach any display shelf, personalization counter, art desk, checkout or staff and click to interact!');
  }, [nearestSpecial, nearestSection, nearestNpc, pushToast]);

  // Keyboard navigation: WASD / Arrows / Shift / E / Escape
  useEffect(() => {
    const isTyping = (el: EventTarget | null) => {
      const n = el as HTMLElement | null;
      return !!n && (n.tagName === 'INPUT' || n.tagName === 'TEXTAREA' || n.tagName === 'SELECT' || n.isContentEditable);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (talkingNpc) return setTalkingNpc(null);
        if (studioCanvasOpen) return setStudioCanvasOpen(false);
        if (personalizeOpen) return setPersonalizeOpen(false);
        if (bagTab) return setBagTab(null);
        if (openSection) return setOpenSection(null);
        return;
      }
      if (isTyping(e.target) || uiLockedRef.current) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const moveKey = normalizeMovementKey(e);
      if (moveKey) {
        e.preventDefault();
        setWalkTarget(null);
        heldKeysRef.current.add(moveKey);
        return;
      }
      if (e.key === 'Shift') return setIsSprinting(true);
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
  }, [talkingNpc, studioCanvasOpen, personalizeOpen, bagTab, openSection, triggerInteract]);

  const basketQty = basket.reduce((s, e) => s + e.qty, 0);
  const currentAnimState: CharacterAnimState = isMoving
    ? basketQty > 0
      ? 'CARRYING_BAGS'
      : isSprinting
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

      setNpcs((prev) =>
        prev.map((npc) => {
          if (npc.waypoints.length <= 1) return { ...npc, stepPhase: npc.stepPhase + dtSec * 2 };
          if (npc.pauseTimer > 0) return { ...npc, pauseTimer: npc.pauseTimer - dtSec, stepPhase: npc.stepPhase + dtSec * 1.5 };
          const tgt = npc.waypoints[npc.wpIdx];
          const dx = tgt.x - npc.x;
          const dy = tgt.y - npc.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 6) return { ...npc, wpIdx: (npc.wpIdx + 1) % npc.waypoints.length, pauseTimer: 3.5 };
          const step = Math.min(dist, 50 * dtSec);
          return { ...npc, x: npc.x + (dx / dist) * step, y: npc.y + (dy / dist) * step, stepPhase: npc.stepPhase + dtSec * 6 };
        })
      );

      const nextFrame = animCtrlRef.current.update(dtMs, currentAnimRef.current);
      setAnimTick((prev) => (prev.frame === nextFrame.frame && prev.blinking === nextFrame.blinking ? prev : nextFrame));

      if (!uiLockedRef.current) {
        const held = heldKeysRef.current;
        const kbX = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
        const kbY = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0);
        const vx = kbX !== 0 ? kbX : touchDirRef.current.dx;
        const vy = kbY !== 0 ? kbY : touchDirRef.current.dy;
        const running = touchRunRef.current || held.has('shift') || isSprinting;
        const move = computeCharacterMovement(
          { vx, vy, running, customSpeed: running ? WALK_SPEED_WORLD * 1.65 : WALK_SPEED_WORLD * 1.15 },
          dtSec
        );
        if (move.moving) {
          const res = resolveCharacterCollision(posRef.current.x, posRef.current.y, move.dx, move.dy, BOUTIQUE_BOUNDS, BOUTIQUE_COLLIDERS, APARTMENT_FOOT_SPEC);
          setPos({ x: res.x, y: res.y });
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
            const res = resolveCharacterCollision(posRef.current.x, posRef.current.y, (dx / dist) * step, (dy / dist) * step, BOUTIQUE_BOUNDS, BOUTIQUE_COLLIDERS, APARTMENT_FOOT_SPEC);
            setPos({ x: res.x, y: res.y });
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

  const viewportW = useFullViewportWidth(WORLD_H, WORLD_W);
  const camX = Math.max(0, Math.min(WORLD_W - viewportW, pos.x - viewportW / 2));

  const handleFloorClick = (e: React.MouseEvent<SVGRectElement>) => {
    if (uiLocked) return;
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const wpt = pt.matrixTransform(ctm.inverse());
    setWalkTarget({
      x: Math.max(BOUTIQUE_BOUNDS.minX, Math.min(BOUTIQUE_BOUNDS.maxX, wpt.x)),
      y: Math.max(BOUTIQUE_BOUNDS.minY, Math.min(BOUTIQUE_BOUNDS.maxY, wpt.y)),
    });
  };

  return (
    <div className="fixed inset-0 z-40 bg-[#FFF8F5] flex flex-col select-none overflow-hidden">
      {/* ==================== LUXURY BOUTIQUE TOP BAR ==================== */}
      <div className="relative z-30 px-3 py-2 bg-gradient-to-r from-[#FFFBF6]/96 via-[#FFF0F7]/96 to-[#F2ECFF]/96 backdrop-blur-md border-b-2 border-[#E8D2A6] shadow-sm flex flex-wrap items-center justify-between gap-2 text-[#263052]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExitToCity}
            className="px-2.5 py-1.5 rounded-xl bg-[#1E254D] hover:bg-[#303B60] text-white font-pixel text-[8.5px] flex items-center gap-1 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Blossom City
          </button>
          <div className="hidden md:block">
            <p className="font-pixel text-[10px] text-[#1E254D] leading-tight">
              🎨 ART &amp; STATIONERY ♡
            </p>
            <p className="text-[10px] font-semibold text-[#B88B4A]">
              15 Curated Sections · Personalization Atelier · Art Testing Studio · 100% Free
            </p>
          </div>
        </div>

        {/* Quick Wing Navigation Pills */}
        <div className="flex items-center gap-1 overflow-x-auto max-w-full">
          {[
            { label: 'Free Counter', x: 192 },
            { label: 'Art Supplies', x: 780 },
            { label: 'Korean & Japanese', x: 1460 },
            { label: 'Fountain & Calligraphy', x: 1890 },
            { label: 'Personalize', x: 2496 },
            { label: 'Art Studio', x: 2890 },
          ].map((w) => (
            <button
              key={w.label}
              type="button"
              onClick={() => {
                setPos({ x: w.x, y: 616 });
                setFacing('back');
                setWalkTarget(null);
              }}
              className="px-2.5 py-1 rounded-xl bg-white border border-[#E8D2A6] hover:border-[#FF6FAD] text-[9.5px] font-bold whitespace-nowrap transition"
            >
              {w.label}
            </button>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setBagTab('checkout')}
            className="px-2.5 py-1.5 rounded-xl bg-[#FF6FAD] hover:bg-[#ef5c9c] text-white font-pixel text-[8.5px] flex items-center gap-1 shadow-sm"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Free Basket ({basketQty})
          </button>
          <button
            type="button"
            onClick={() => setPersonalizeOpen(true)}
            className="px-2.5 py-1.5 rounded-xl bg-[#DFC088] hover:bg-[#cfa96a] text-[#1E254D] font-pixel text-[8.5px] flex items-center gap-1"
          >
            <Wand2 className="w-3.5 h-3.5" /> Personalize
          </button>
          <button
            type="button"
            onClick={() => setStudioCanvasOpen(true)}
            className="px-2.5 py-1.5 rounded-xl bg-[#8E6DE0] hover:bg-[#7b5ad1] text-white font-pixel text-[8.5px] flex items-center gap-1"
          >
            <Palette className="w-3.5 h-3.5" /> Paint Studio
          </button>
        </div>
      </div>

      {/* ==================== PANORAMIC LUXURY BOUTIQUE SVG SCENE ==================== */}
      <div className="relative flex-1 w-full h-full overflow-hidden">
        <svg
          viewBox={`${camX} 0 ${viewportW} ${WORLD_H}`}
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full pixel-crisp"
        >
          <defs>
            {/* Cream Marble Floor Pattern with Subtle Gold Veins */}
            <pattern id="creamMarbleFloor" width="120" height="120" patternUnits="userSpaceOnUse">
              <rect width="120" height="120" fill="#FFFBF5" />
              <rect width="60" height="60" fill="#FFF4FA" opacity="0.55" />
              <rect x="60" y="60" width="60" height="60" fill="#F2F7FF" opacity="0.55" />
              <path d="M 0 38 Q 42 28 84 52 T 120 44" fill="none" stroke="#E8D2A6" strokeWidth="1" opacity="0.45" />
              <path d="M 16 120 Q 58 84 108 106" fill="none" stroke="#DFC088" strokeWidth="0.9" opacity="0.35" />
              <rect width="120" height="120" fill="none" stroke="#F0E2CC" strokeWidth="1" />
            </pattern>
            {/* Delicate Pastel Boutique Wallpaper */}
            <pattern id="boutiqueWallpaper" width="64" height="64" patternUnits="userSpaceOnUse">
              <rect width="64" height="64" fill="#FFF3F9" />
              <line x1="32" y1="0" x2="32" y2="64" stroke="#FFE2F0" strokeWidth="2" />
              <circle cx="16" cy="18" r="2" fill="#E8D2A6" opacity="0.6" />
              <circle cx="48" cy="48" r="2" fill="#CDBBFF" opacity="0.55" />
            </pattern>
          </defs>

          {/* Luxury Wallpaper & Recessed Ceiling Molding */}
          <rect x="0" y="0" width={WORLD_W} height="546" fill="url(#boutiqueWallpaper)" />
          <rect x="0" y="0" width={WORLD_W} height="48" fill="#FFFDF9" stroke="#E8D2A6" strokeWidth="3" />
          {/* Recessed Warm LED Ceiling Strip */}
          <rect x="24" y="42" width={WORLD_W - 48} height="7" rx="3.5" fill="#FFE8A8" opacity="0.9" />

          {/* Gold-Framed Wall Wainscoting & Mirrors */}
          {[220, 680, 1140, 1600, 2060, 2520, 2940].map((mx, i) => (
            <g key={mx}>
              {/* Ornate Champagne Gold Wall Panel / Mirror */}
              <rect
                x={mx - 86}
                y="112"
                width="172"
                height="248"
                rx={i % 2 === 0 ? 86 : 16}
                fill={i % 2 === 0 ? '#E8F4FF' : '#FFFBF6'}
                stroke="#DFC088"
                strokeWidth="4.5"
              />
              {i % 2 === 0 && (
                <polygon
                  points={`${mx - 54},148 ${mx - 20},148 ${mx - 48},346 ${mx - 74},346`}
                  fill="#FFFFFF"
                  opacity="0.45"
                />
              )}
              {i % 2 === 1 && (
                <text x={mx} y="236" textAnchor="middle" fill="#B88B4A" fontFamily="'Silkscreen', monospace" fontSize="9">
                  ATELIER ♡
                </text>
              )}
            </g>
          ))}

          {/* Warm Glowing Pendant Chandeliers */}
          {[320, 960, 1600, 2240, 2880].map((cx) => (
            <g key={cx}>
              <line x1={cx} y1="48" x2={cx} y2="108" stroke="#DFC088" strokeWidth="3" />
              <ellipse cx={cx} cy="120" rx="54" ry="18" fill="#FFE8A8" opacity={envTick % 2 === 0 ? 0.34 : 0.24} />
              <path d={`M ${cx - 42} 112 Q ${cx} 134 ${cx + 42} 112`} fill="none" stroke="#DFC088" strokeWidth="3" />
              {[-32, -14, 0, 14, 32].map((dx) => (
                <circle key={dx} cx={cx + dx} cy={112 + Math.abs(dx) * 0.25} r="5.5" fill="#FFF8DC" stroke="#DFC088" strokeWidth="1.4" />
              ))}
            </g>
          ))}

          {/* Cream Marble Walkable Floor */}
          <rect
            x="0"
            y="546"
            width={WORLD_W}
            height={WORLD_H - 546}
            fill="url(#creamMarbleFloor)"
            onClick={handleFloorClick}
            style={{ cursor: 'pointer' }}
          />
          {/* Subtle Gold Floor Border Trim */}
          <line x1="0" y1="546" x2={WORLD_W} y2="546" stroke="#DFC088" strokeWidth="4" />

          {/* Luxury Pastel Rugs under Islands & Art Studio */}
          <rect x="404" y="658" width="1444" height="122" rx="28" fill="#FFE6F2" opacity="0.42" stroke="#E8D2A6" strokeWidth="2" style={{ pointerEvents: 'none' }} />
          <rect x="2650" y="646" width="484" height="150" rx="28" fill="#EFE6FF" opacity="0.58" stroke="#CDBBFF" strokeWidth="2.5" style={{ pointerEvents: 'none' }} />

          {/* Indoor Potted Olive/Monstera Plants & Flower Arrangements */}
          {[42, 326, 2346, 2652, 3152].map((px) => (
            <g key={px}>
              <rect x={px - 14} y="502" width="28" height="40" rx="8" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2" />
              <ellipse cx={px - 10} cy="482" rx="12" ry="18" fill="#7CE0B8" stroke="#263052" strokeWidth="1.3" />
              <ellipse cx={px + 10} cy="480" rx="12" ry="18" fill="#58C482" stroke="#263052" strokeWidth="1.3" />
              <circle cx={px} cy="466" r="9" fill="#FFB3D9" stroke="#263052" strokeWidth="1.2" />
            </g>
          ))}

          {/* ==================== 1. PREMIUM CHECKOUT COUNTER (LEFT) ==================== */}
          <g onClick={() => setBagTab('checkout')} style={{ cursor: 'pointer' }}>
            <rect
              x={SPECIAL_STATIONS.checkout.x}
              y={SPECIAL_STATIONS.checkout.y}
              width={SPECIAL_STATIONS.checkout.w}
              height={SPECIAL_STATIONS.checkout.h}
              rx="12"
              fill="#FFFDF9"
              stroke={nearestSpecial?.id === 'checkout' ? '#FF6FAD' : '#DFC088'}
              strokeWidth="3"
            />
            <rect x="86" y="478" width="212" height="16" rx="6" fill="#FFE0EE" />
            {/* Boutique POS Computer & Gold Register */}
            <rect x="100" y="438" width="52" height="32" rx="5" fill="#1E254D" stroke="#DFC088" strokeWidth="2" />
            <rect x="106" y="444" width="40" height="18" rx="2" fill="#A8D8FF" />
            <rect x="236" y="444" width="44" height="26" rx="5" fill="#F7E9CF" stroke="#B88B4A" strokeWidth="1.6" />
            <text x="192" y="528" textAnchor="middle" fill="#1E254D" fontFamily="'Silkscreen', monospace" fontSize="8">
              CHECKOUT COUNTER 🎀
            </text>
            {nearestSpecial?.id === 'checkout' && (
              <g style={{ pointerEvents: 'none' }}>
                <rect x="78" y="400" width="228" height="24" rx="12" fill="#1E254D" stroke="#FF9FCB" strokeWidth="2" />
                <text x="192" y="416" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="7.4">
                  CHECKOUT ({basketQty} ITEMS)
                </text>
              </g>
            )}
          </g>

          {/* ==================== 2. BACK-WALL ART & STATIONERY SHELVES (9 SECTIONS WITH REAL SPRITES) ==================== */}
          {BOUTIQUE_SECTIONS.filter((s) => s.row === 'back').map((sec, secIdx) => {
            const cx = sec.x + sec.w / 2;
            const isNear = nearestSection?.id === sec.id;
            const isGlass = sec.displayKind === 'glass-cabinet';
            const secProducts = BOUTIQUE_PRODUCTS.filter((p) => p.sectionId === sec.id);
            const fallbackKeys: ExtendedStationeryArtKey[] = [
              'sketchbook', 'pencil', 'markers', 'watercolor',
              'brushes', 'paint-tubes', 'crayon', 'scissors',
              'washi', 'eraser', 'glue', 'stickers',
              'ruler', 'stapler', 'sticky-note', 'fountain-pen',
            ];
            return (
              <g
                key={sec.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenSection(sec);
                }}
                style={{ cursor: 'pointer' }}
              >
                {/* Cream Wood & Pastel Shelving Unit */}
                <rect
                  x={sec.x}
                  y="322"
                  width={sec.w}
                  height="224"
                  rx="12"
                  fill={isGlass ? '#EBF6FF' : '#FFFBF6'}
                  stroke={isNear ? '#FF6FAD' : '#DFC088'}
                  strokeWidth={isNear ? 3.2 : 2.6}
                />
                {/* Signage Plaque */}
                <rect x={sec.x + 10} y="330" width={sec.w - 20} height="24" rx="8" fill="#1E254D" stroke="#DFC088" strokeWidth="1.5" />
                <text x={cx} y="346" textAnchor="middle" fill="#FFE6F2" fontFamily="'Silkscreen', monospace" fontSize="7.4">
                  {sec.shortLabel}
                </text>
                {/* 3 Wooden Display Tiers Stocked with Recognizable Pixel-Art Stationery Sprites */}
                {[410, 466, 522].map((ty, rowIdx) => (
                  <g key={ty}>
                    <rect x={sec.x + 12} y={ty} width={sec.w - 24} height="6" rx="2" fill="#DFC088" />
                    {[0, 1, 2, 3].map((pIdx) => {
                      const prod = secProducts.length > 0 ? secProducts[(rowIdx * 4 + pIdx) % secProducts.length] : null;
                      const spriteKey: ExtendedStationeryArtKey =
                        rowIdx === 2
                          ? fallbackKeys[(secIdx * 4 + pIdx) % fallbackKeys.length]
                          : prod?.spriteKey ?? fallbackKeys[(secIdx * 3 + rowIdx + pIdx) % fallbackKeys.length];
                      const col = prod?.variants[pIdx % prod.variants.length]?.hex ?? [sec.accent, '#FF9FCB', '#A8D8FF', '#CDBBFF'][(pIdx + rowIdx) % 4];
                      const slotSpacing = (sec.w - 30) / 4;
                      const sx = sec.x + 14 + pIdx * slotSpacing;
                      return (
                        <g key={pIdx} transform={`translate(${sx}, ${ty - 42}) scale(1.06)`}>
                          <StationeryPixelArtGroup spriteKey={spriteKey} color={col} />
                        </g>
                      );
                    })}
                  </g>
                ))}
                {/* Glass Cabinet Glare */}
                {isGlass && (
                  <polygon
                    points={`${sec.x + 16},364 ${sec.x + 56},364 ${sec.x + 28},538 ${sec.x + 10},538`}
                    fill="#FFFFFF"
                    opacity="0.28"
                    style={{ pointerEvents: 'none' }}
                  />
                )}
                {isNear && (
                  <g style={{ pointerEvents: 'none' }}>
                    <rect x={cx - 102} y="290" width="204" height="24" rx="12" fill="#1E254D" stroke="#FF9FCB" strokeWidth="2" />
                    <text x={cx} y="305.5" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="7">
                      {sec.shortLabel}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* ==================== 3. PERSONALIZATION COUNTER ==================== */}
          <g onClick={() => setPersonalizeOpen(true)} style={{ cursor: 'pointer' }}>
            <rect
              x={SPECIAL_STATIONS.personalization.x}
              y={SPECIAL_STATIONS.personalization.y}
              width={SPECIAL_STATIONS.personalization.w}
              height={SPECIAL_STATIONS.personalization.h}
              rx="14"
              fill="#FFFDF9"
              stroke={nearestSpecial?.id === 'personalization' ? '#FF6FAD' : '#DFC088'}
              strokeWidth="3"
            />
            <rect x="2382" y="472" width="228" height="16" rx="6" fill="#F3EBFF" />
            <text x="2496" y="522" textAnchor="middle" fill="#1E254D" fontFamily="'Silkscreen', monospace" fontSize="7.8">
              ✨ PERSONALIZATION COUNTER
            </text>
            {nearestSpecial?.id === 'personalization' && (
              <g style={{ pointerEvents: 'none' }}>
                <rect x="2376" y="424" width="240" height="24" rx="12" fill="#1E254D" stroke="#DFC088" strokeWidth="2" />
                <text x="2496" y="440" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="7.2">
                  PERSONALIZE STATIONERY
                </text>
              </g>
            )}
          </g>

          {/* ==================== 4. FRONT LUXURY DISPLAY ISLANDS (6 SECTIONS WITH REAL STATIONERY ART) ==================== */}
          {BOUTIQUE_SECTIONS.filter((s) => s.row === 'front').map((sec, idx) => {
            const cx = sec.x + sec.w / 2;
            const isNear = nearestSection?.id === sec.id;
            const secProducts = BOUTIQUE_PRODUCTS.filter((p) => p.sectionId === sec.id);
            const islandKeys: ExtendedStationeryArtKey[] = ['sticky-note', 'washi', 'scissors', 'ruler', 'stapler', 'eraser', 'glue', 'crayon'];
            return (
              <g
                key={sec.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenSection(sec);
                }}
                style={{ cursor: 'pointer' }}
              >
                <ellipse cx={cx} cy={sec.y + sec.h + 4} rx={sec.w * 0.48} ry="10" fill="#1E254D" opacity="0.14" />
                <rect
                  x={sec.x}
                  y={sec.y}
                  width={sec.w}
                  height={sec.h}
                  rx="14"
                  fill="#FFFDF9"
                  stroke={isNear ? '#FF6FAD' : '#DFC088'}
                  strokeWidth={isNear ? 3 : 2.2}
                />
                <rect x={sec.x + 10} y={sec.y + 8} width={sec.w - 20} height="42" rx="8" fill={sec.accent} opacity="0.16" />
                {[0, 1, 2, 3].map((i) => {
                  const prod = secProducts[i % Math.max(1, secProducts.length)];
                  const key: ExtendedStationeryArtKey =
                    i === 3 ? islandKeys[(idx + i) % islandKeys.length] : prod?.spriteKey ?? islandKeys[(idx + i) % islandKeys.length];
                  const col = prod?.variants[i % prod.variants.length]?.hex ?? [sec.accent, '#FF9FCB', '#A8D8FF', '#FFE082'][i];
                  return (
                    <g key={i} transform={`translate(${sec.x + 12 + i * 44}, ${sec.y + 6}) scale(1.08)`}>
                      <StationeryPixelArtGroup spriteKey={key} color={col} />
                    </g>
                  );
                })}
                <rect x={cx - 72} y={sec.y + sec.h - 14} width="144" height="17" rx="8" fill="#1E254D" />
                <text x={cx} y={sec.y + sec.h - 2.5} textAnchor="middle" fill="#FFE6F2" fontFamily="'Silkscreen', monospace" fontSize="6.6">
                  {sec.shortLabel}
                </text>
                {isNear && (
                  <g style={{ pointerEvents: 'none' }}>
                    <rect x={cx - 98} y={sec.y - 30} width="196" height="23" rx="11" fill="#1E254D" stroke="#FF9FCB" strokeWidth="2" />
                    <text x={cx} y={sec.y - 15} textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="6.8">
                      {sec.shortLabel}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* ==================== 5. CREATIVE WORKSHOPS SALON TABLE ==================== */}
          <g onClick={() => setBagTab('workshops')} style={{ cursor: 'pointer' }}>
            <rect
              x={SPECIAL_STATIONS.workshopTable.x}
              y={SPECIAL_STATIONS.workshopTable.y}
              width={SPECIAL_STATIONS.workshopTable.w}
              height={SPECIAL_STATIONS.workshopTable.h}
              rx="16"
              fill="#FFFDF9"
              stroke={nearestSpecial?.id === 'workshop-salon' ? '#FF6FAD' : '#8E6DE0'}
              strokeWidth="2.8"
            />
            <rect x="1952" y="688" width="238" height="44" rx="10" fill="#F3EBFF" />
            <text x="2071" y="714" textAnchor="middle" fill="#1E254D" fontFamily="'Silkscreen', monospace" fontSize="8">
              🎨 ART &amp; CALLIGRAPHY WORKSHOPS
            </text>
            {nearestSpecial?.id === 'workshop-salon' && (
              <g style={{ pointerEvents: 'none' }}>
                <rect x="1965" y="644" width="212" height="23" rx="11" fill="#1E254D" stroke="#CDBBFF" strokeWidth="2" />
                <text x="2071" y="659" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="7">
                  JOIN WORKSHOPS
                </text>
              </g>
            )}
          </g>

          {/* ==================== 6. LUXURY ART TESTING STUDIO WING (RIGHT) ==================== */}
          <g onClick={() => setStudioCanvasOpen(true)} style={{ cursor: 'pointer' }}>
            {/* Large Artist Drawing Desk + Easels + Palettes + Task Lamps */}
            <rect
              x={SPECIAL_STATIONS.testingStudio.x}
              y={SPECIAL_STATIONS.testingStudio.y}
              width={SPECIAL_STATIONS.testingStudio.w}
              height={SPECIAL_STATIONS.testingStudio.h}
              rx="18"
              fill="#FFFDF9"
              stroke={nearestSpecial?.id === 'testing-studio' ? '#FF6FAD' : '#DFC088'}
              strokeWidth="3"
            />
            {/* Twin Easel Canvas Boards on Desk */}
            <rect x="2716" y="682" width="76" height="52" rx="6" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="2" />
            <circle cx="2744" cy="706" r="10" fill="#FF9FCB" opacity="0.7" />
            <circle cx="2764" cy="708" r="9" fill="#A8D8FF" opacity="0.7" />

            <rect x="2824" y="682" width="136" height="52" rx="8" fill="#FAF2E6" stroke="#8E6DE0" strokeWidth="2" />
            <text x="2892" y="712" textAnchor="middle" fill="#1E254D" fontFamily="'Silkscreen', monospace" fontSize="7.8">
              🖌️ ART TESTING STUDIO
            </text>

            {/* Watercolour tin, marker cup & brass task lamp */}
            <rect x="2990" y="688" width="54" height="36" rx="6" fill="#FFE6F2" stroke="#263052" strokeWidth="1.4" />
            <circle cx="3068" cy="706" r="14" fill="#FFE8A8" opacity="0.7" />
            <circle cx="3068" cy="706" r="7" fill="#DFC088" stroke="#263052" strokeWidth="1.3" />

            {nearestSpecial?.id === 'testing-studio' && (
              <g style={{ pointerEvents: 'none' }}>
                <rect x="2768" y="634" width="248" height="24" rx="12" fill="#1E254D" stroke="#FF9FCB" strokeWidth="2" />
                <text x="2892" y="650" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="7.4">
                  SIT &amp; PAINT ON CANVAS
                </text>
              </g>
            )}
          </g>

          {/* ==================== ANIMATED BOUTIQUE NPCS ==================== */}
          {npcs.map((npc) => {
            const bob = Math.floor(npc.stepPhase) % 2 === 0 ? 0 : -1.5;
            const isNear = nearestNpc?.id === npc.id;
            return (
              <g
                key={npc.id}
                transform={`translate(${npc.x}, ${npc.y})`}
                onClick={(e) => {
                  e.stopPropagation();
                  setTalkingNpc(npc);
                }}
                style={{ cursor: 'pointer' }}
              >
                <ellipse cx="0" cy="4" rx="14" ry="4.5" fill="#1E254D" opacity="0.2" />
                <rect x="-7" y="-13" width="5" height="13" rx="2" fill="#263052" />
                <rect x="2" y="-13" width="5" height="13" rx="2" fill="#263052" />
                <rect x="-10" y={-32 + bob} width="20" height="20" rx="5" fill={npc.outfitColor} stroke="#263052" strokeWidth="1.5" />
                <rect x="-4" y={-31 + bob} width="8" height="18" fill={npc.accentColor} opacity="0.75" />
                <rect x="-9" y={-50 + bob} width="18" height="18" rx="6" fill={npc.skinTone} stroke="#263052" strokeWidth="1.5" />
                <rect x="-9" y={-52 + bob} width="18" height="7" rx="3.5" fill={npc.hairColor} />
                <rect x="-4.5" y={-42 + bob} width="2.2" height="2.6" rx="1" fill="#1E254D" />
                <rect x="2.3" y={-42 + bob} width="2.2" height="2.6" rx="1" fill="#1E254D" />
                <rect x="-26" y="8" width="52" height="13" rx="6" fill="#1E254D" opacity="0.88" />
                <text x="0" y="17" textAnchor="middle" fill="#FFF8F5" fontFamily="'Silkscreen', monospace" fontSize="6">
                  {npc.name.toUpperCase()}
                </text>
                {isNear && (
                  <g style={{ pointerEvents: 'none' }}>
                    <rect x="-74" y="-76" width="148" height="21" rx="10" fill="#FF6FAD" stroke="#FFFFFF" strokeWidth="1.5" />
                    <text x="0" y="-62.5" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="6.8">
                      TALK TO {npc.name.toUpperCase()}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Walk Target Marker */}
          {walkTarget && <circle cx={walkTarget.x} cy={walkTarget.y} r="7" fill="#FF6FAD" opacity="0.45" />}

          {/* ==================== SRIYA PLAYABLE SPRITE ==================== */}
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
        </svg>

        {/* Click-to-interact enabled across all shelves, desks & staff — no keyboard guide bar */}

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
                  if (dx !== 0 || dy !== 0) setWalkTarget(null);
                  touchDirRef.current = { dx, dy };
                }}
              />
            </div>
            <div className="pointer-events-auto">
              <MobileActionControls
                onInteract={triggerInteract}
                onAction={() => setStudioCanvasOpen(true)}
                onRunChange={(running) => {
                  touchRunRef.current = running;
                  setIsSprinting(running);
                }}
                onOpenPhone={() => setActivePanel(activePanel === 'iphone' ? null : 'iphone')}
                onOpenInventory={() => setBagTab('inventory')}
              />
            </div>
          </div>
        )}
      </div>

      {/* ==================== MODALS ==================== */}
      {openSection && (
        <BoutiqueProductModal
          section={openSection}
          basketCount={basketQty}
          onAddToBasket={handleAddToBasket}
          onQuickBuy={handleQuickBuy}
          onOpenCheckout={() => setBagTab('checkout')}
          onClose={() => setOpenSection(null)}
        />
      )}

      {studioCanvasOpen && (
        <ArtTestingStudioModal
          onSaveToGallery={handleSaveStudioArtwork}
          onClose={() => setStudioCanvasOpen(false)}
        />
      )}

      {personalizeOpen && (
        <PersonalizationCounterModal
          onCreateCustomItem={handleCreateCustomItem}
          onClose={() => setPersonalizeOpen(false)}
        />
      )}

      {bagTab && (
        <BoutiqueWorkshopsAndBagModal
          initialTab={bagTab}
          boutiqueState={boutiqueState}
          basket={basket}
          onRemoveFromBasket={(key) => setBasket((prev) => prev.filter((e) => e.key !== key))}
          onClearBasket={() => setBasket([])}
          onConfirmCheckout={handleConfirmBasketCheckout}
          onCompleteWorkshop={handleCompleteWorkshop}
          onClose={() => setBagTab(null)}
        />
      )}

      {talkingNpc && (
        <div
          className="fixed inset-0 z-50 bg-[#1E254D]/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setTalkingNpc(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-gradient-to-br from-[#FFFBF6] via-[#FFF3F9] to-[#F2ECFF] border-2 border-[#E8D2A6] shadow-2xl overflow-hidden text-[#263052]"
          >
            <div className="px-5 py-3.5 bg-gradient-to-r from-[#FFE3F0] via-[#F7E9CF] to-[#E5F2FF] border-b border-[#E8D2A6] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-[#B88B4A]" />
                <div>
                  <h3 className="font-pixel text-xs">{talkingNpc.name}</h3>
                  <p className="text-[10px] font-bold text-[#6A739C]">{talkingNpc.role}</p>
                </div>
              </div>
              <button type="button" onClick={() => setTalkingNpc(null)} className="p-1.5 rounded-xl bg-white/90">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <p className="p-3.5 rounded-2xl bg-white border border-[#F2E4CE] text-xs leading-relaxed">
                &ldquo;{talkingNpc.greeting}&rdquo;
              </p>
              {talkingNpc.actionType && talkingNpc.actionLabel && (
                <button
                  type="button"
                  onClick={() => {
                    const act = talkingNpc.actionType;
                    setTalkingNpc(null);
                    if (act === 'checkout') setBagTab('checkout');
                    else if (act === 'personalize') setPersonalizeOpen(true);
                    else if (act === 'workshops') setBagTab('workshops');
                    else if (act === 'studio') setStudioCanvasOpen(true);
                  }}
                  className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#B88B4A] text-white font-pixel text-[9px] flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" /> {talkingNpc.actionLabel}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
