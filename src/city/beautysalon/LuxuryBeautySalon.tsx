import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  Droplets,
  MessageCircle,
  Music,
  Palette,
  Scissors,
  ShoppingBag,
  Sparkles,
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
import {
  CharacterAnimState,
  CharacterDirection,
  CharacterMakeupState,
  HairColorId,
  HairstyleId,
} from '../../character/characterTypes';
import { useApartment } from '../../context/ApartmentContext';
import { RectCollider } from '../../engine/collisionSystem';
import { MobileActionControls } from '../../mobile/MobileActionControls';
import { useMobile } from '../../mobile/MobileContext';
import { VirtualJoystick } from '../../mobile/VirtualJoystick';
import { useWorld } from '../../world/WorldContext';
import { useCity } from '../CityContext';
import { useFullViewportWidth } from '../useFullViewportWidth';
import { PixelBeautyArtGroup } from './PixelBeautyArt';
import { SalonModalTab, SalonStationModals } from './SalonStationModals';
import {
  SALON_BOUTIQUE_PRODUCTS,
  SalonPurchaseRecord,
  SalonServiceDef,
  SalonStationId,
  SavedSalonMakeupLook,
  SavedSalonNailStyle,
  VelvetSalonPersistedState,
  loadVelvetSalonState,
  saveVelvetSalonState,
} from './beautySalonData';

interface LuxuryBeautySalonProps {
  onExitToCity: () => void;
}

const WORLD_W = 3200;
const WORLD_H = 900;
const SALON_BOUNDS = { minX: 60, maxX: WORLD_W - 60, minY: 562, maxY: 852 };

const STATION_COORDS: Record<SalonStationId, { x: number; y: number; seatX: number; seatY: number; facing: CharacterDirection }> = {
  reception: { x: 240, y: 604, seatX: 430, seatY: 734, facing: 'front' },
  'hair-wash': { x: 690, y: 600, seatX: 690, seatY: 590, facing: 'front' },
  'hair-styling': { x: 1030, y: 600, seatX: 1030, seatY: 590, facing: 'front' },
  'makeup-studio': { x: 1520, y: 600, seatX: 1520, seatY: 590, facing: 'front' },
  'skincare-spa': { x: 2030, y: 610, seatX: 2030, seatY: 596, facing: 'front' },
  'nail-lounge': { x: 2520, y: 678, seatX: 2520, seatY: 726, facing: 'front' },
  'product-boutique': { x: 2950, y: 600, seatX: 2950, seatY: 600, facing: 'back' },
};

const SALON_COLLIDERS: RectCollider[] = [
  { id: 'vs-reception', label: 'Marble Reception Desk', x: 74, y: 492, w: 310, h: 66 },
  { id: 'vs-lounge-sofa', label: 'Velvet Waiting Sofa', x: 356, y: 720, w: 180, h: 48 },
  { id: 'vs-hair-back', label: 'Hair Wash & Styling Mirrors', x: 580, y: 492, w: 660, h: 58 },
  { id: 'vs-makeup-back', label: 'Hollywood Makeup Vanities', x: 1280, y: 492, w: 480, h: 58 },
  { id: 'vs-spa-back', label: 'Skincare Spa Bed & Steamer', x: 1800, y: 492, w: 460, h: 64 },
  { id: 'vs-nail-table', label: 'Manicure & Pedicure Lounge', x: 2330, y: 716, w: 370, h: 56 },
  { id: 'vs-boutique-shelf', label: 'Beauty Product Boutique', x: 2780, y: 492, w: 340, h: 58 },
];

interface SalonNpc {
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
  greeting: string;
  tab: SalonModalTab;
  actionLabel: string;
}

function createSalonNpcs(): SalonNpc[] {
  return [
    { id: 'sn-sofia', name: 'Sofia', role: 'Receptionist', hair: '#4D3226', outfit: '#FF9FCB', skin: '#F6D4BE', x: 226, y: 472, waypoints: [{ x: 226, y: 472 }], wpIdx: 0, pause: 99, greeting: 'Welcome to LUXURY SALON ♡ May I offer you a complimentary rose latte and book your five-star ritual?', tab: 'reception', actionLabel: 'Open Luxury Salon Menu' },
    { id: 'sn-elena', name: 'Elena', role: 'Master Hairstylist', hair: '#2B2233', outfit: '#FFF4E6', skin: '#F8DEC9', x: 960, y: 518, waypoints: [{ x: 860, y: 518 }, { x: 1120, y: 518 }], wpIdx: 0, pause: 3.5, greeting: 'Ready for a voluminous blowout, glass-silk straightening, Korean curls or pastel gloss coloring? Everything is complimentary ♡', tab: 'hair', actionLabel: 'Open Hair Styling Studio' },
    { id: 'sn-sora', name: 'Sora', role: 'Makeup Artist', hair: '#242336', outfit: '#CDBBFF', skin: '#FAE3D0', x: 1520, y: 518, waypoints: [{ x: 1410, y: 518 }, { x: 1620, y: 518 }], wpIdx: 0, pause: 3.5, greeting: 'Step up to our Hollywood mirrors! Every lipstick, blush, shadow & liner updates live on Sriya ♡', tab: 'makeup', actionLabel: 'Open Makeup Vanity Studio' },
    { id: 'sn-meera', name: 'Meera', role: 'Skincare Specialist', hair: '#3B2520', outfit: '#CBEBD6', skin: '#EBC0A2', x: 1960, y: 522, waypoints: [{ x: 1910, y: 522 }, { x: 2110, y: 522 }], wpIdx: 0, pause: 4, greeting: 'Our nano-mist facial steamer, collagen sheet masks & chilled jade rollers are prepared for your glow ritual.', tab: 'skincare', actionLabel: 'Begin 7-Step Facial Spa' },
    { id: 'sn-hana', name: 'Hana', role: 'Nail Technician', hair: '#462C29', outfit: '#FFD4E7', skin: '#F6D5BE', x: 2520, y: 688, waypoints: [{ x: 2420, y: 688 }, { x: 2610, y: 688 }], wpIdx: 0, pause: 3.5, greeting: 'Pick your favorite gel polish shade & nail art design — our UV lamps give mirror-shine finishes!', tab: 'nails', actionLabel: 'Open Nail Art Lounge' },
    { id: 'sn-riya', name: 'Riya', role: 'Salon Client', hair: '#3E2723', outfit: '#FFE0EE', skin: '#F3C7AA', x: 480, y: 650, waypoints: [{ x: 460, y: 650 }, { x: 1210, y: 642 }, { x: 2860, y: 644 }], wpIdx: 0, pause: 4, greeting: 'The camellia hair spa & rose-petal pedicure here feel like a five-star retreat in Seoul & Paris!', tab: 'boutique', actionLabel: 'Browse Luxury Beauty Shelf' },
    { id: 'sn-clara', name: 'Clara', role: 'Beauty Guest', hair: '#6A4735', outfit: '#E4D8FF', skin: '#F9DEC9', x: 2820, y: 632, waypoints: [{ x: 2820, y: 632 }, { x: 2300, y: 638 }], wpIdx: 0, pause: 3.5, greeting: 'Just collected the Luxury Salon Rose Eau de Parfum and Sakura Overnight Lip Mask for free!', tab: 'boutique', actionLabel: 'Collect Luxury Beauty Products' },
  ];
}

interface ActiveTreatmentRun {
  service: SalonServiceDef;
  phase: 'walking' | 'treating';
  progress: number; // 0..1
  customHair?: { hairstyle: HairstyleId; hairColor: HairColorId };
}

export const LuxuryBeautySalon: React.FC<LuxuryBeautySalonProps> = ({ onExitToCity }) => {
  const { activePanel, setActivePanel, pushToast } = useApartment();
  const { appearance, applyAppearance } = useCharacterState();
  const { applyNailPolish, markHairWashedInBathroom } = useBeautyStudio();
  const { collectCityItem, completeCityQuest } = useCity();
  const { logWorldActivity } = useWorld();
  const { shouldShowTouchControls, settings: mobileSettings } = useMobile();

  const [state, setState] = useState<VelvetSalonPersistedState>(() => loadVelvetSalonState());
  const [basket, setBasket] = useState<Record<string, number>>({}); // Strictly EMPTY on start!
  const [modalTab, setModalTab] = useState<SalonModalTab | null>(null);
  const [activeNpc, setActiveNpc] = useState<SalonNpc | null>(null);
  const [activeTreatment, setActiveTreatment] = useState<ActiveTreatmentRun | null>(null);

  // Separate Luxury Spa Music & Ambient SFX Controls
  const [spaMusicOn, setSpaMusicOn] = useState(false);
  const [sfxOn, setSfxOn] = useState(true);
  const musicCtxRef = useRef<AudioContext | null>(null);

  const playSpaChime = useCallback(
    (freq = 660) => {
      if (!sfxOn) return;
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.035, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.34);
        window.setTimeout(() => ctx.close().catch(() => {}), 420);
      } catch {
        // ignore audio errors
      }
    },
    [sfxOn]
  );

  useEffect(() => {
    if (!spaMusicOn) {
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
    const spaNotes = [440, 523.25, 659.25, 783.99, 659.25, 587.33];
    let i = 0;
    const id = window.setInterval(() => {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = spaNotes[i % spaNotes.length];
      i++;
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.02, ctx.currentTime + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0006, ctx.currentTime + 1.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.5);
    }, 1500);
    return () => {
      window.clearInterval(id);
      ctx.close().catch(() => {});
      musicCtxRef.current = null;
    };
  }, [spaMusicOn]);

  const commitState = useCallback(
    (updater: (prev: VelvetSalonPersistedState) => VelvetSalonPersistedState) => {
      setState((prev) => {
        const next = updater(prev);
        saveVelvetSalonState(next);
        return next;
      });
    },
    []
  );

  // Player Movement, Animation, Camera & NPCs
  const [playerX, setPlayerX] = useState(430);
  const [playerY, setPlayerY] = useState(694);
  const [facing, setFacing] = useState<CharacterDirection>('front');
  const [anim, setAnim] = useState<CharacterAnimState>('IDLE');
  const [frame, setFrame] = useState(0);
  const [blinking, setBlinking] = useState(false);
  const [transientAnim, setTransientAnim] = useState<CharacterAnimState | null>(null);
  const [npcs, setNpcs] = useState<SalonNpc[]>(() => createSalonNpcs());
  const [sparkleTick, setSparkleTick] = useState(0);

  const posRef = useRef({ x: 430, y: 694 });
  const targetRef = useRef<{ x: number; y: number } | null>(null);
  const keysRef = useRef<Set<NormalizedMoveKey>>(new Set());
  const shiftRef = useRef(false);
  const joyRef = useRef({ x: 0, y: 0 });
  const animCtrlRef = useRef(new CharacterAnimationController());
  const treatmentRef = useRef<ActiveTreatmentRun | null>(null);
  treatmentRef.current = activeTreatment;

  const stations = useMemo(
    () => [
      { id: 'reception', label: 'LUXURY SALON ♡ Reception & Service Booking', x: 240, y: 584, radius: 145, onActivate: () => setModalTab('reception') },
      { id: 'hair-wash', label: 'Reclining Hair Wash & Hair Spa Basins', x: 690, y: 584, radius: 135, onActivate: () => setModalTab('hair') },
      { id: 'hair-styling', label: 'Illuminated Hair Styling & Coloring Mirrors', x: 1030, y: 584, radius: 155, onActivate: () => setModalTab('hair') },
      { id: 'makeup-studio', label: 'Hollywood Vanity Makeup Studio', x: 1520, y: 584, radius: 155, onActivate: () => setModalTab('makeup') },
      { id: 'skincare-spa', label: 'Skincare & Facial Spa Treatment Bed', x: 2030, y: 590, radius: 160, onActivate: () => setModalTab('skincare') },
      { id: 'nail-lounge', label: 'Nail Art, Manicure & Pedicure Lounge', x: 2520, y: 678, radius: 155, onActivate: () => setModalTab('nails') },
      { id: 'product-boutique', label: 'LUXURY SALON ♡ Beauty Product Shelf (Free Collection)', x: 2950, y: 584, radius: 150, onActivate: () => setModalTab('boutique') },
    ],
    []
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

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.key === 'Escape') setModalTab(null);
        return;
      }
      if (e.key === 'Escape') {
        setModalTab(null);
        setActiveNpc(null);
        return;
      }
      if (modalTab !== null || activeTreatment !== null) return;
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
  }, [modalTab, activeTreatment, nearestStation]);

  // Complete a live treatment once progress hits 100%
  const finishTreatment = useCallback(
    (run: ActiveTreatmentRun) => {
      playSpaChime(940);
      if (run.service.stationId === 'hair-wash') markHairWashedInBathroom();
      if (run.customHair) {
        applyAppearance({
          ...appearance,
          hairstyle: run.customHair.hairstyle,
          hairColor: run.customHair.hairColor,
        });
      } else if (run.service.resultHairstyle) {
        applyAppearance({
          ...appearance,
          hairstyle: run.service.resultHairstyle,
          hairColor: run.service.resultHairColor ?? appearance.hairColor,
        });
      } else if (run.service.category === 'Makeup Services') {
        applyAppearance({
          ...appearance,
          makeup: {
            ...(appearance.makeup ?? {}),
            foundationGlow: true,
            concealer: true,
            blushColor: '#FFA8CC',
            highlighterColor: '#FFF3D1',
            lipColor: run.service.id === 'sv-mk-paris' ? '#D64172' : '#FF78AC',
            lipGloss: true,
            eyelinerStyle: run.service.id === 'sv-mk-paris' ? 'winged' : 'classic',
            mascara: true,
          },
        });
      }
      commitState((prev) => ({
        ...prev,
        completedTreatments: [
          { id: `tr-${Date.now()}`, serviceName: run.service.name, category: run.service.category, dateISO: new Date().toISOString() },
          ...prev.completedTreatments,
        ],
      }));
      completeCityQuest('q-salon');
      logWorldActivity(`Completed "${run.service.name}" at LUXURY SALON ♡ ✨`);
      pushToast('✨', `"${run.service.name}" complete! Sriya looks radiant ♡`);
      setActiveTreatment(null);
    },
    [appearance, applyAppearance, commitState, completeCityQuest, logWorldActivity, markHairWashedInBathroom, playSpaChime, pushToast]
  );

  // Main Animation, Physical Walk-to-Station & NPC Loop
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setSparkleTick((t) => t + dt * 2.2);

      const curRun = treatmentRef.current;
      if (curRun) {
        const dest = STATION_COORDS[curRun.service.stationId];
        if (curRun.phase === 'walking') {
          const dx = dest.seatX - posRef.current.x;
          const dy = dest.seatY - posRef.current.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 14) {
            posRef.current = { x: dest.seatX, y: dest.seatY };
            setPlayerX(dest.seatX);
            setPlayerY(dest.seatY);
            setFacing(dest.facing);
            playSpaChime(740);
            setActiveTreatment({ ...curRun, phase: 'treating', progress: 0 });
          } else {
            const sp = WALK_SPEED_WORLD * 1.35 * dt;
            const nx = posRef.current.x + (dx / dist) * sp;
            const ny = posRef.current.y + (dy / dist) * sp;
            posRef.current = { x: nx, y: ny };
            setPlayerX(nx);
            setPlayerY(ny);
            setFacing(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'front' : 'back');
            const out = animCtrlRef.current.update(dt * 1000, 'WALKING');
            setAnim('WALKING');
            setFrame(out.frame);
            setBlinking(out.blinking);
          }
        } else {
          const nextProg = Math.min(1, curRun.progress + dt / curRun.service.durationSec);
          const out = animCtrlRef.current.update(dt * 1000, curRun.service.anim);
          setAnim(curRun.service.anim);
          setFrame(out.frame);
          setBlinking(out.blinking);
          if (nextProg >= 1) {
            finishTreatment(curRun);
          } else {
            setActiveTreatment({ ...curRun, progress: nextProg });
          }
        }
      } else if (modalTab === null) {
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
        const mv = computeCharacterMovement({ vx, vy, running: shiftRef.current, customSpeed: WALK_SPEED_WORLD * 1.08 }, dt);
        if (mv.moving) {
          const res = resolveCharacterCollision(
            posRef.current.x,
            posRef.current.y,
            mv.dx,
            mv.dy,
            SALON_BOUNDS,
            SALON_COLLIDERS,
            APARTMENT_FOOT_SPEC
          );
          posRef.current = { x: res.x, y: res.y };
          setPlayerX(res.x);
          setPlayerY(res.y);
          if (mv.direction) setFacing(mv.direction);
        }
        const desired: CharacterAnimState = mv.moving ? mv.animState : transientAnim ?? 'IDLE';
        const out = animCtrlRef.current.update(dt * 1000, desired);
        setAnim(desired);
        setFrame(out.frame);
        setBlinking(out.blinking);

        setNpcs((prev) =>
          prev.map((n) => {
            if (n.waypoints.length <= 1) return n;
            if (n.pause > 0) return { ...n, pause: Math.max(0, n.pause - dt) };
            const tgt = n.waypoints[n.wpIdx];
            const dx = tgt.x - n.x;
            const dy = tgt.y - n.y;
            const d = Math.hypot(dx, dy);
            if (d < 8) return { ...n, wpIdx: (n.wpIdx + 1) % n.waypoints.length, pause: 3.5 };
            const sp = 52 * dt;
            return { ...n, x: n.x + (dx / d) * sp, y: n.y + (dy / d) * sp };
          })
        );
      }

      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [modalTab, transientAnim, finishTreatment, playSpaChime]);

  // Handlers (100% Complimentary — Zero VC/Coins!)
  const handleBookService = (
    service: SalonServiceDef,
    customHair?: { hairstyle: HairstyleId; hairColor: HairColorId }
  ): boolean => {
    const receiptNo = `LS-${String(Math.floor(10000 + Math.random() * 89999))}`;
    commitState((prev) => {
      const rec: SalonPurchaseRecord = {
        id: `vr-${Date.now()}`,
        receiptNo,
        dateISO: new Date().toISOString(),
        summary: `Salon Service: ${service.name}`,
        itemCount: 1,
        totalCoins: 0,
        balanceAfter: 0,
      };
      return { ...prev, purchaseHistory: [rec, ...prev.purchaseHistory] };
    });
    playSpaChime(820);
    setActiveTreatment({ service, phase: 'walking', progress: 0, customHair });
    pushToast('💆‍♀️', `Booked ${service.name} (${receiptNo})! Walking to your luxury station ♡`);
    return true;
  };

  const handleApplyMakeup = (
    makeup: CharacterMakeupState,
    saveLook?: Omit<SavedSalonMakeupLook, 'id' | 'createdAt'>
  ) => {
    applyAppearance({ ...appearance, makeup: { ...(appearance.makeup ?? {}), ...makeup } });
    if (saveLook) {
      commitState((prev) => ({
        ...prev,
        savedMakeupLooks: [
          { ...saveLook, id: `ml-${Date.now()}`, createdAt: new Date().toISOString() },
          ...prev.savedMakeupLooks,
        ],
      }));
    }
    setTransientAnim('APPLYING_MAKEUP');
    window.setTimeout(() => setTransientAnim(null), 1800);
    playSpaChime(860);
    pushToast('💄', saveLook ? `Applied & saved "${saveLook.name}" live on Sriya ♡` : 'Removed makeup — fresh bare skin glow ♡');
  };

  const handleApplyNails = (
    polishHex: string,
    polishName: string,
    designName: string,
    treatmentType: 'Manicure' | 'Pedicure' | 'Mani + Pedi Spa',
    saveStyleName?: string
  ): boolean => {
    const receiptNo = `LS-${String(Math.floor(10000 + Math.random() * 89999))}`;
    applyNailPolish(polishHex, designName);
    applyAppearance({ ...appearance, makeup: { ...(appearance.makeup ?? {}), nailColor: polishHex } });
    commitState((prev) => {
      const rec: SalonPurchaseRecord = {
        id: `vr-${Date.now()}`,
        receiptNo,
        dateISO: new Date().toISOString(),
        summary: `${treatmentType}: ${polishName} (${designName})`,
        itemCount: 1,
        totalCoins: 0,
        balanceAfter: 0,
      };
      const saved: SavedSalonNailStyle = {
        id: `ns-${Date.now()}`,
        name: saveStyleName?.trim() || `${polishName} Gel`,
        polishHex,
        polishName,
        designName,
        treatmentType,
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        activeNailDesign: designName,
        savedNailStyles: [saved, ...prev.savedNailStyles],
        purchaseHistory: [rec, ...prev.purchaseHistory],
      };
    });
    setTransientAnim('MANICURE');
    window.setTimeout(() => setTransientAnim(null), 1800);
    playSpaChime(920);
    pushToast('💅', `Cured ${polishName} (${designName}) under UV lamp! Saved to Sriya’s Nail Styles ♡`);
    return true;
  };

  const handleConfirmBoutiqueCheckout = (): boolean => {
    const entries = Object.entries(basket)
      .filter(([, q]) => q > 0)
      .map(([id, qty]) => ({ product: SALON_BOUTIQUE_PRODUCTS.find((p) => p.id === id)!, qty }))
      .filter((e) => Boolean(e.product));
    const count = entries.reduce((s, e) => s + e.qty, 0);
    if (entries.length === 0) return false;
    const receiptNo = `LS-${String(Math.floor(10000 + Math.random() * 89999))}`;
    const summary = entries.map((e) => `${e.qty}× ${e.product.name}`).join(', ');
    commitState((prev) => {
      const rec: SalonPurchaseRecord = {
        id: `vr-${Date.now()}`,
        receiptNo,
        dateISO: new Date().toISOString(),
        summary,
        itemCount: count,
        totalCoins: 0,
        balanceAfter: 0,
      };
      const added = entries.map((e, idx) => ({
        id: `op-${Date.now()}-${idx}`,
        productId: e.product.id,
        name: e.product.name,
        qty: e.qty,
        purchasedAt: new Date().toISOString(),
      }));
      return {
        ...prev,
        ownedProducts: [...added, ...prev.ownedProducts],
        purchaseHistory: [rec, ...prev.purchaseHistory],
      };
    });
    entries.forEach((e) => collectCityItem(`${e.product.name} ×${e.qty}`, 'LUXURY SALON ♡ Boutique'));
    setBasket({});
    playSpaChime(960);
    pushToast('🛍️', `Collected ${count} luxury beauty item(s) FREE (${receiptNo})! Added to Sriya’s Inventory ♡`);
    return true;
  };

  const basketCount = Object.values(basket).reduce((s, n) => s + n, 0);
  const viewportW = useFullViewportWidth(WORLD_H, WORLD_W);
  const cameraX = Math.max(0, Math.min(WORLD_W - viewportW, playerX - viewportW * 0.5));

  const depthEntities = [
    ...npcs.map((n) => ({
      key: n.id,
      y: n.y,
      render: () => (
        <g key={n.id} transform={`translate(${n.x}, ${n.y})`} className="cursor-pointer" onClick={() => setActiveNpc(n)}>
          <ellipse cx={0} cy={4} rx={20} ry={7} fill="#263052" opacity="0.16" />
          <rect x={-15} y={-48} width={30} height={40} rx={9} fill={n.outfit} stroke="#263052" strokeWidth="1.8" />
          <circle cx={0} cy={-64} r={16} fill={n.hair} stroke="#263052" strokeWidth="1.8" />
          <rect x={-11} y={-70} width={22} height={20} rx={7} fill={n.skin} />
          <circle cx={-4.5} cy={-61} r={2} fill="#263052" />
          <circle cx={4.5} cy={-61} r={2} fill="#263052" />
          <rect x={-32} y={-98} width={64} height={15} rx={6} fill="#FFFDF9" stroke="#DFC088" strokeWidth="1.2" />
          <text x={0} y={-88} textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="6.5">
            {n.name.toUpperCase()}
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
    <div className="relative w-full h-full overflow-hidden bg-[#FFF6FA] select-none text-[#263052]">
      {/* Five-Star Salon Header HUD */}
      <div className="fixed top-2.5 left-2.5 right-2.5 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 bg-[#FFFDF9]/95 backdrop-blur-md px-3 py-1.5 rounded-2xl border-2 border-[#DFC088] shadow-lg">
          <button type="button" onClick={onExitToCity} className="px-2.5 py-1.5 rounded-xl bg-[#263052] text-white font-pixel text-[9px] flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> CITY
          </button>
          <div>
            <p className="font-pixel text-[10px] leading-tight text-[#C8437C]">✦ LUXURY SALON ♡</p>
            <p className="text-[10px] text-[#6A739C] leading-tight">Hair Studio · Makeup Vanity · Facial Spa · Nail Lounge · 100% Free</p>
          </div>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-[#FFFDF9]/95 backdrop-blur-md px-2.5 py-1.5 rounded-2xl border-2 border-[#DFC088] shadow-lg">
          <button type="button" onClick={() => setModalTab('reception')} className="px-2.5 py-1.5 rounded-xl bg-[#DFB06E] text-white font-pixel text-[8px] flex items-center gap-1">
            <CalendarCheck className="w-3.5 h-3.5" /> Book
          </button>
          <button type="button" onClick={() => setModalTab('hair')} className="px-2.5 py-1.5 rounded-xl bg-[#E8669E] text-white font-pixel text-[8px] flex items-center gap-1">
            <Scissors className="w-3.5 h-3.5" /> Hair
          </button>
          <button type="button" onClick={() => setModalTab('makeup')} className="px-2.5 py-1.5 rounded-xl bg-[#CDBBFF] text-[#263052] font-pixel text-[8px] flex items-center gap-1">
            <Palette className="w-3.5 h-3.5" /> Makeup
          </button>
          <button type="button" onClick={() => setModalTab('skincare')} className="px-2.5 py-1.5 rounded-xl bg-[#58C482] text-white font-pixel text-[8px] flex items-center gap-1">
            <Droplets className="w-3.5 h-3.5" /> Spa
          </button>
          <button type="button" onClick={() => setModalTab('nails')} className="px-2.5 py-1.5 rounded-xl bg-[#FFF0F7] border border-[#FF9FCB] text-[#C8437C] font-pixel text-[8px] flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Nails
          </button>
          <button type="button" onClick={() => setModalTab('boutique')} className="px-2.5 py-1.5 rounded-xl bg-[#263052] text-white font-pixel text-[8px] flex items-center gap-1">
            <ShoppingBag className="w-3.5 h-3.5" /> Shop ({basketCount})
          </button>
          <button
            type="button"
            onClick={() => setSpaMusicOn((v) => !v)}
            title="Toggle Soft Spa Background Music"
            className={`p-1.5 rounded-xl border ${spaMusicOn ? 'bg-[#FFF0F7] border-[#FF6FAD] text-[#E8669E]' : 'bg-white border-[#E6DCE4] text-[#7A82A3]'}`}
          >
            <Music className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setSfxOn((v) => !v)}
            title="Toggle Spa & Salon Sound Effects"
            className={`p-1.5 rounded-xl border ${sfxOn ? 'bg-[#EDFFF4] border-[#58C482] text-[#3B9762]' : 'bg-white border-[#E6DCE4] text-[#7A82A3]'}`}
          >
            {sfxOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Live Treatment Progress Overlay */}
      {activeTreatment && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40 w-[90vw] max-w-md rounded-2xl bg-[#FFFDF9]/98 border-2 border-[#DFC088] shadow-2xl p-3 text-center">
          <p className="font-pixel text-[9px] text-[#E8669E]">
            {activeTreatment.phase === 'walking'
              ? `✨ WALKING TO ${activeTreatment.service.stationId.replace('-', ' ').toUpperCase()}...`
              : `✨ ENJOYING: ${activeTreatment.service.name.toUpperCase()}`}
          </p>
          <div className="w-full h-2.5 rounded-full bg-[#F5E7EE] overflow-hidden mt-2 border border-[#DFC088]/50">
            <div
              className="h-full bg-gradient-to-r from-[#FF6FAD] via-[#DFC088] to-[#58C482] transition-all duration-150"
              style={{ width: `${Math.round(activeTreatment.progress * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Five-Star Panoramic LUXURY SALON ♡ SVG */}
      <svg viewBox={`${cameraX} 0 ${viewportW} ${WORLD_H}`} preserveAspectRatio="xMidYMid slice" className="w-full h-full block pixel-crisp">
        <defs>
          <pattern id="velvetMarbleFloor" width="96" height="96" patternUnits="userSpaceOnUse">
            <rect width="96" height="96" fill="#FFFDF9" />
            <rect width="48" height="48" fill="#FDF5F3" opacity="0.72" />
            <rect x="48" y="48" width="48" height="48" fill="#F9F2F7" opacity="0.65" />
            <path d="M 6 24 Q 44 12 88 32" stroke="#E8D4BE" strokeWidth="1.1" fill="none" opacity="0.6" />
          </pattern>
          <pattern id="velvetWallTexture" width="60" height="60" patternUnits="userSpaceOnUse">
            <rect width="60" height="60" fill="#FDF3F6" />
            <line x1="30" y1="0" x2="30" y2="60" stroke="#F7E3EC" strokeWidth="2" />
          </pattern>
        </defs>

        {/* Textured Blush-Ivory Wall with Champagne Gold Borders & Indirect Warm LED Strip */}
        <rect x="0" y="0" width={WORLD_W} height="558" fill="url(#velvetWallTexture)" />
        <rect x="0" y="0" width={WORLD_W} height="22" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2.5" />
        <rect x="0" y="46" width={WORLD_W} height="5" fill="#FFE6B3" opacity="0.85" />
        <rect x="0" y="544" width={WORLD_W} height="14" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2.5" />

        {/* Draped Sunlit Luxury Windows */}
        {[430, 1740, 2680].map((wx) => (
          <g key={wx}>
            <rect x={wx} y="74" width="144" height="170" rx="18" fill="#EBF6FF" stroke="#DFC088" strokeWidth="4" />
            <path d={`M ${wx} 74 Q ${wx + 32} 148 ${wx + 12} 244 H ${wx} Z`} fill="#FFD4E7" opacity="0.85" />
            <path d={`M ${wx + 144} 74 Q ${wx + 112} 148 ${wx + 132} 244 H ${wx + 144} Z`} fill="#FFD4E7" opacity="0.85" />
          </g>
        ))}

        {/* Crystal Chandeliers & Recessed Ceiling Spotlights */}
        {[240, 740, 1260, 1780, 2300, 2860].map((cx) => (
          <g key={cx}>
            <line x1={cx} y1="22" x2={cx} y2="70" stroke="#DFC088" strokeWidth="2.5" />
            <ellipse cx={cx} cy="82" rx="44" ry="12" fill="#FFF8E2" stroke="#DFC088" strokeWidth="2.2" />
            <ellipse cx={cx} cy="96" rx="26" ry="8" fill="#FFFDF9" stroke="#DFC088" strokeWidth="1.8" />
            <circle cx={cx} cy="92" r="46" fill="#FFE8A3" opacity={0.14 + Math.sin(sparkleTick) * 0.03} />
          </g>
        ))}

        {/* Patterned Marble Flooring */}
        <rect
          x="0"
          y="558"
          width={WORLD_W}
          height={WORLD_H - 558}
          fill="url(#velvetMarbleFloor)"
          style={{ cursor: 'pointer' }}
          onClick={(e) => {
            if (activeTreatment) return;
            const svg = e.currentTarget.ownerSVGElement;
            if (!svg) return;
            const r = svg.getBoundingClientRect();
            const wx = cameraX + ((e.clientX - r.left) / r.width) * viewportW;
            const wy = ((e.clientY - r.top) / r.height) * WORLD_H;
            targetRef.current = {
              x: Math.max(SALON_BOUNDS.minX, Math.min(SALON_BOUNDS.maxX, wx)),
              y: Math.max(SALON_BOUNDS.minY, Math.min(SALON_BOUNDS.maxY, wy)),
            };
          }}
        />

        {/* Soft Blush & Lavender Rugs */}
        <ellipse cx="446" cy="752" rx="140" ry="44" fill="#FFE4F0" stroke="#DFC088" strokeWidth="2" opacity="0.82" pointerEvents="none" />
        <ellipse cx="2515" cy="744" rx="225" ry="56" fill="#F2EAFF" stroke="#CDBBFF" strokeWidth="2" opacity="0.82" pointerEvents="none" />

        {/* ZONE 1 — LUXURY MARBLE RECEPTION (Gold LUXURY SALON ♡ Sign, Floral Bouquet, Computer, Perfumes) */}
        <g className="cursor-pointer" onClick={() => setModalTab('reception')}>
          <rect x="86" y="132" width="286" height="66" rx="16" fill="#FFFDF9" stroke="#DFC088" strokeWidth="4" />
          <rect x="94" y="140" width="270" height="50" rx="11" fill="#FFF4F9" stroke="#F6C8DC" strokeWidth="1.5" />
          <text x="229" y="166" textAnchor="middle" fill="#C8437C" fontFamily="'Silkscreen', monospace" fontSize="12.5">
            LUXURY SALON ♡
          </text>
          <text x="229" y="183" textAnchor="middle" fill="#B9852E" fontFamily="'Silkscreen', monospace" fontSize="6.5">
            FIVE-STAR BEAUTY &amp; SPA · FREE ACCESS
          </text>
          <path d="M 74 470 Q 229 448 384 470 V 556 H 74 Z" fill="#FFFDF9" stroke="#DFC088" strokeWidth="3.5" />
          <rect x="96" y="486" width="266" height="24" rx="8" fill="#FFE4F0" />
          <text x="229" y="502" textAnchor="middle" fill="#C8437C" fontFamily="'Silkscreen', monospace" fontSize="7.5">
            RECEPTION · APPOINTMENTS · ROSE LATTE
          </text>
          {/* Booking Monitor, Rose Arrangement & Crystal Perfume Flacons on Marble Desk */}
          <rect x="108" y="434" width="48" height="32" rx="5" fill="#263052" stroke="#DFC088" strokeWidth="1.6" />
          <rect x="114" y="440" width="36" height="20" rx="2" fill="#E6F5FF" />
          <g transform="translate(274, 422) scale(1.1)">
            <PixelBeautyArtGroup kind="perfume" color="#FFB3D9" accent="#DFC088" />
          </g>
          <g transform="translate(316, 424)">
            <rect x="6" y="24" width="24" height="20" rx="5" fill="#FFF4E6" stroke="#DFC088" strokeWidth="1.6" />
            <circle cx="12" cy="18" r="8" fill="#FF85B8" stroke="#263052" strokeWidth="1.2" />
            <circle cx="24" cy="18" r="8" fill="#FFD4E7" stroke="#263052" strokeWidth="1.2" />
            <circle cx="18" cy="12" r="8.5" fill="#FF6FAD" stroke="#263052" strokeWidth="1.2" />
          </g>
        </g>

        {/* Waiting Lounge Velvet Sofa, Magazine Coffee Table & Potted Olive Plant */}
        <g className="cursor-pointer" onClick={() => setModalTab('reception')}>
          <rect x="356" y="714" width="184" height="54" rx="18" fill="#FFD4E7" stroke="#DFC088" strokeWidth="2.8" />
          <rect x="370" y="722" width="156" height="22" rx="9" fill="#FFB3D9" />
          <rect x="406" y="772" width="84" height="22" rx="8" fill="#FFFDF9" stroke="#DFC088" strokeWidth="1.8" />
          <rect x="420" y="777" width="18" height="12" rx="2" fill="#FFE0EE" stroke="#E8669E" strokeWidth="1" />
          <circle cx="466" cy="783" r="5" fill="#F3D282" stroke="#263052" strokeWidth="1" />
          <text x="448" y="810" textAnchor="middle" fill="#9E7835" fontFamily="'Silkscreen', monospace" fontSize="6.5">
            VELVET WAITING LOUNGE
          </text>
        </g>

        {/* ZONE 2 — PREMIUM HAIR WASH BASINS & ILLUMINATED HAIR STYLING STUDIO */}
        <g className="cursor-pointer" onClick={() => setModalTab('hair')}>
          {/* Hair Wash Basins + Shampoo & Mask Wall Shelf */}
          <rect x="580" y="254" width="220" height="298" rx="16" fill="#FFF9F6" stroke="#DFC088" strokeWidth="3" />
          <rect x="596" y="268" width="188" height="24" rx="7" fill="#75BDF5" />
          <text x="690" y="284" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="7.5">
            HAIR WASH &amp; SPA BASINS
          </text>
          {/* Shampoo, Conditioner & Hair Mask Shelf above Wash Basins */}
          <rect x="598" y="362" width="184" height="8" rx="3" fill="#DFC088" />
          <g transform="translate(604, 316) scale(1.12)"><PixelBeautyArtGroup kind="shampoo" color="#FFD4E7" accent="#DFC088" /></g>
          <g transform="translate(648, 316) scale(1.12)"><PixelBeautyArtGroup kind="shampoo" color="#A8D8FF" accent="#DFC088" /></g>
          <g transform="translate(692, 318) scale(1.1)"><PixelBeautyArtGroup kind="hair-mask" color="#FFF4E6" accent="#FF9FCB" /></g>
          <g transform="translate(736, 316) scale(1.12)"><PixelBeautyArtGroup kind="hair-oil" color="#F3D282" accent="#DFC088" /></g>
          {[636, 744].map((bx) => (
            <g key={bx}>
              <ellipse cx={bx} cy="454" rx="34" ry="18" fill="#FFFDF9" stroke="#75BDF5" strokeWidth="2.5" />
              <rect x={bx - 24} y="476" width="48" height="54" rx="12" fill="#FFD4E7" stroke="#DFC088" strokeWidth="2" />
            </g>
          ))}
          {/* 3 Floor-to-Ceiling Gold Mirrors + Hydraulic Styling Chairs + Styling Trolleys with Real Dryers & Oils */}
          <rect x="820" y="254" width="420" height="298" rx="16" fill="#FFFDF9" stroke="#DFC088" strokeWidth="3" />
          <rect x="838" y="268" width="384" height="24" rx="7" fill="#E8669E" />
          <text x="1030" y="284" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="7.5">
            HAIR STYLING · BLOW-DRY · COLOR STUDIO
          </text>
          {[892, 1030, 1168].map((mx, idx) => (
            <g key={mx}>
              <path d={`M ${mx - 44} 466 V 336 A 44 34 0 0 1 ${mx + 44} 336 V 466 Z`} fill="#EDF7FF" stroke="#DFC088" strokeWidth="3.5" />
              <line x1={mx - 26} y1="346" x2={mx + 12} y2="394" stroke="#FFFFFF" strokeWidth="3.5" opacity="0.7" />
              {/* Real Styling Tools on Mirror Counter */}
              <rect x={mx - 48} y="454" width="96" height="14" rx="4" fill="#FFFDF9" stroke="#DFC088" strokeWidth="1.6" />
              <g transform={`translate(${mx - 44}, 418) scale(0.95)`}>
                <PixelBeautyArtGroup kind="styling-tool" color={idx === 1 ? '#FF85B8' : '#DFC088'} accent="#263052" />
              </g>
              <g transform={`translate(${mx + 6}, 418) scale(0.95)`}>
                <PixelBeautyArtGroup kind={idx === 0 ? 'hair-oil' : idx === 1 ? 'brush' : 'hair-accessory'} color="#F3D282" accent="#FF6FAD" />
              </g>
              {/* Hydraulic Blush Velvet Chair */}
              <rect x={mx - 24} y="482" width="48" height="44" rx="12" fill="#FF9FCB" stroke="#DFC088" strokeWidth="2" />
              <rect x={mx - 6} y="526" width="12" height="18" fill="#DFC088" />
            </g>
          ))}
        </g>

        {/* ZONE 3 — LUXURY HOLLYWOOD MAKEUP STUDIO (Real Lipsticks, Foundations, Palettes & Brushes) */}
        <g className="cursor-pointer" onClick={() => setModalTab('makeup')}>
          <rect x="1280" y="254" width="480" height="298" rx="16" fill="#FFF5FA" stroke="#DFC088" strokeWidth="3" />
          <rect x="1300" y="268" width="440" height="24" rx="7" fill="#CDBBFF" />
          <text x="1520" y="284" textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="7.5">
            💡 HOLLYWOOD MAKEUP VANITY STUDIO
          </text>
          {[1388, 1520, 1652].map((vx, idx) => (
            <g key={vx}>
              <rect x={vx - 48} y="314" width="96" height="128" rx="12" fill="#EBF7FF" stroke="#DFC088" strokeWidth="3.5" />
              {[-36, -12, 12, 36].map((dx) => (
                <circle key={dx} cx={vx + dx} cy="322" r="4" fill="#FFF3B0" />
              ))}
              {/* Counter + Actual Recognizable Lipsticks, Eyeshadow Palettes, Foundations & Brushes */}
              <rect x={vx - 54} y="446" width="108" height="40" rx="8" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2" />
              <g transform={`translate(${vx - 52}, 418) scale(0.95)`}>
                <PixelBeautyArtGroup kind="lipstick" color={['#FF6FAD', '#D64172', '#D93452'][idx]} accent="#DFC088" />
              </g>
              <g transform={`translate(${vx - 19}, 420) scale(0.95)`}>
                <PixelBeautyArtGroup kind="palette" color="#FF9FCB" accent="#CDBBFF" />
              </g>
              <g transform={`translate(${vx + 16}, 418) scale(0.95)`}>
                <PixelBeautyArtGroup kind={idx === 1 ? 'foundation' : 'brush'} color="#F5CFA8" accent="#DFC088" />
              </g>
              <ellipse cx={vx} cy="516" rx="22" ry="12" fill="#FFD4E7" stroke="#DFC088" strokeWidth="2" />
            </g>
          ))}
        </g>

        {/* ZONE 4 — SKINCARE & FACIAL SPA SUITE (Real Serums, Creams, Sunscreens, Sheet Masks & Jade Rollers) */}
        <g className="cursor-pointer" onClick={() => setModalTab('skincare')}>
          <rect x="1800" y="254" width="460" height="298" rx="16" fill="#F2FFF7" stroke="#DFC088" strokeWidth="3" />
          <rect x="1820" y="268" width="420" height="24" rx="7" fill="#58C482" />
          <text x="2030" y="284" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="7.5">
            🧖‍♀️ SKINCARE &amp; FACIAL SPA SUITE
          </text>
          {/* Apothecary Skincare Shelves with Recognizable Sprites */}
          <rect x="1822" y="352" width="176" height="8" rx="3" fill="#DFC088" />
          <g transform="translate(1824, 308) scale(1.08)"><PixelBeautyArtGroup kind="skincare" color="#FFE8F2" accent="#DFC088" /></g>
          <g transform="translate(1866, 308) scale(1.08)"><PixelBeautyArtGroup kind="hair-mask" color="#CBEBD6" accent="#DFC088" /></g>
          <g transform="translate(1908, 308) scale(1.08)"><PixelBeautyArtGroup kind="sunscreen" color="#FFF3C4" accent="#DFC088" /></g>
          <g transform="translate(1950, 308) scale(1.08)"><PixelBeautyArtGroup kind="jade-roller" color="#78C7A5" accent="#DFC088" /></g>

          <rect x="1822" y="418" width="176" height="8" rx="3" fill="#DFC088" />
          <g transform="translate(1826, 374) scale(1.08)"><PixelBeautyArtGroup kind="sheet-mask" color="#FFD4E7" accent="#E8669E" /></g>
          <g transform="translate(1870, 374) scale(1.08)"><PixelBeautyArtGroup kind="body-lotion" color="#E4F5FF" accent="#DFC088" /></g>
          <g transform="translate(1914, 374) scale(1.08)"><PixelBeautyArtGroup kind="lip-care" color="#FF85B8" accent="#FFE082" /></g>
          <g transform="translate(1956, 374) scale(1.08)"><PixelBeautyArtGroup kind="skincare" color="#CDBBFF" accent="#DFC088" /></g>

          {/* Facial Treatment Bed & Nano Steamer */}
          <rect x="2016" y="424" width="206" height="92" rx="20" fill="#FFFDF9" stroke="#DFC088" strokeWidth="3" />
          <rect x="2030" y="438" width="52" height="64" rx="14" fill="#FFE6F1" stroke="#DFC088" strokeWidth="1.8" />
          <circle cx="1992" cy="442" r="14" fill="#D9EEFF" stroke="#75BDF5" strokeWidth="2" />
          <circle cx="1992" cy={416 - Math.sin(sparkleTick) * 6} r="9" fill="#FFFFFF" opacity="0.65" />
        </g>

        {/* ZONE 6 — LUXURY SALON PRODUCT DISPLAY BOUTIQUE (Real Pixel Beauty Products Directly on Shelves!) */}
        <g className="cursor-pointer" onClick={() => setModalTab('boutique')}>
          <rect x="2768" y="254" width="364" height="298" rx="16" fill="#FFFDF9" stroke="#DFC088" strokeWidth="3.5" />
          <rect x="2786" y="268" width="328" height="24" rx="7" fill="#263052" />
          <text x="2950" y="284" textAnchor="middle" fill="#FFE082" fontFamily="'Silkscreen', monospace" fontSize="7.5">
            🛍️ LUXURY BEAUTY DISPLAY · FREE COLLECT
          </text>
          {/* Shelf 1: Perfumes, Lipsticks, Foundations & Palettes */}
          <rect x="2790" y="362" width="320" height="8" rx="3" fill="#DFC088" />
          {[
            { kind: 'perfume' as const, color: '#FFB3D9', accent: '#DFC088' },
            { kind: 'lipstick' as const, color: '#FF6FAD', accent: '#DFC088' },
            { kind: 'foundation' as const, color: '#F5CFA8', accent: '#DFC088' },
            { kind: 'palette' as const, color: '#FF9FCB', accent: '#CDBBFF' },
            { kind: 'brush' as const, color: '#E8669E', accent: '#DFC088' },
            { kind: 'perfume' as const, color: '#CDBBFF', accent: '#DFC088' },
          ].map((item, idx) => (
            <g key={`bs1-${idx}`} transform={`translate(${2794 + idx * 52}, 312) scale(1.22)`}>
              <PixelBeautyArtGroup kind={item.kind} color={item.color} accent={item.accent} />
            </g>
          ))}
          {/* Shelf 2: Shampoos, Hair Oils, Hair Masks & Dryers */}
          <rect x="2790" y="440" width="320" height="8" rx="3" fill="#DFC088" />
          {[
            { kind: 'shampoo' as const, color: '#FFD4E7', accent: '#DFC088' },
            { kind: 'hair-oil' as const, color: '#F3D282', accent: '#DFC088' },
            { kind: 'hair-mask' as const, color: '#FFF4E6', accent: '#FF9FCB' },
            { kind: 'styling-tool' as const, color: '#DFC088', accent: '#FF85B8' },
            { kind: 'hair-accessory' as const, color: '#FFD4E7', accent: '#FFFDF9' },
            { kind: 'body-lotion' as const, color: '#FFE8F2', accent: '#E8669E' },
          ].map((item, idx) => (
            <g key={`bs2-${idx}`} transform={`translate(${2794 + idx * 52}, 390) scale(1.22)`}>
              <PixelBeautyArtGroup kind={item.kind} color={item.color} accent={item.accent} />
            </g>
          ))}
          {/* Shelf 3: Skincare Serums, Sunscreens, Jade Rollers, Lip Care & Nail Polishes */}
          <rect x="2790" y="518" width="320" height="8" rx="3" fill="#DFC088" />
          {[
            { kind: 'skincare' as const, color: '#A8D8FF', accent: '#DFC088' },
            { kind: 'sunscreen' as const, color: '#FFF0B3', accent: '#DFC088' },
            { kind: 'jade-roller' as const, color: '#78C7A5', accent: '#DFC088' },
            { kind: 'lip-care' as const, color: '#FF78AC', accent: '#FFE082' },
            { kind: 'nail-polish' as const, color: '#FF9FCB', accent: '#DFC088' },
            { kind: 'nail-polish' as const, color: '#CDBBFF', accent: '#DFC088' },
          ].map((item, idx) => (
            <g key={`bs3-${idx}`} transform={`translate(${2794 + idx * 52}, 468) scale(1.22)`}>
              <PixelBeautyArtGroup kind={item.kind} color={item.color} accent={item.accent} />
            </g>
          ))}
        </g>

        {/* Depth-Sorted Sriya + 7 Salon Staff & Clients */}
        {depthEntities.map((d) => d.render())}

        {/* ZONE 5 — NAIL ART & MANICURE/PEDICURE LOUNGE (UV Lamps + Real Nail Polish Bottles!) */}
        <g className="cursor-pointer" onClick={() => setModalTab('nails')}>
          <rect x="2330" y="698" width="370" height="84" rx="20" fill="#FFFDF9" stroke="#DFC088" strokeWidth="3" />
          <rect x="2350" y="708" width="330" height="22" rx="7" fill="#FF85B8" />
          <text x="2515" y="723" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="7.5">
            💅 NAIL ART · MANICURE · UV LAMP LOUNGE
          </text>
          {[2366, 2608].map((ux) => (
            <rect key={ux} x={ux} y="742" width="44" height="24" rx="9" fill="#E4D8FF" stroke="#8F70DB" strokeWidth="2" />
          ))}
          {['#FF9FCB', '#F3DFBE', '#E8669E', '#A8D8FF', '#CDBBFF', '#8EEBC6'].map((hex, i) => (
            <g key={hex} transform={`translate(${2424 + i * 29}, 734) scale(0.95)`}>
              <PixelBeautyArtGroup kind="nail-polish" color={hex} />
            </g>
          ))}
        </g>
      </svg>

      {/* Proximity Action Prompt */}
      {modalTab === null && !activeNpc && !activeTreatment && nearestStation && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30">
          <button
            type="button"
            onClick={nearestStation.onActivate}
            className="px-4 py-2 rounded-2xl bg-[#FFFDF9]/95 border-2 border-[#DFC088] shadow-xl flex items-center gap-2"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#E8669E] shrink-0" />
            <span className="text-xs font-bold">{nearestStation.label}</span>
          </button>
        </div>
      )}

      {/* Salon Staff & Client Conversation Card */}
      {activeNpc && modalTab === null && !activeTreatment && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[92vw] max-w-md rounded-3xl bg-[#FFFDF9] border-2 border-[#DFC088] shadow-2xl p-4">
          <div className="flex items-center justify-between">
            <p className="font-pixel text-[10px] flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-[#E8669E]" /> {activeNpc.name.toUpperCase()} · {activeNpc.role}
            </p>
            <button type="button" onClick={() => setActiveNpc(null)} className="p-1 rounded-lg bg-[#FFF0F7]"><X className="w-3.5 h-3.5" /></button>
          </div>
          <p className="text-xs mt-2">“{activeNpc.greeting}”</p>
          <button
            type="button"
            onClick={() => {
              const t = activeNpc.tab;
              setActiveNpc(null);
              setModalTab(t);
            }}
            className="mt-3 w-full py-2 rounded-xl bg-[#E8669E] text-white font-pixel text-[9px]"
          >
            {activeNpc.actionLabel} →
          </button>
        </div>
      )}

      {/* Mobile Touch Controls */}
      {shouldShowTouchControls && modalTab === null && !activeTreatment && (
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
              onAction={() => setModalTab('reception')}
              onRunChange={(r) => { shiftRef.current = r; }}
              onOpenPhone={() => setActivePanel(activePanel === 'iphone' ? null : 'iphone')}
              onOpenInventory={() => setModalTab('boutique')}
            />
          </div>
        </div>
      )}

      {/* Unified Interactive Salon Studio Modal */}
      {modalTab && (
        <SalonStationModals
          initialTab={modalTab}
          appearance={appearance}
          state={state}
          basket={basket}
          onBookService={handleBookService}
          onServeLoungeDrink={(drinkName) => {
            setModalTab(null);
            setTransientAnim('DRINKING');
            window.setTimeout(() => setTransientAnim(null), 2000);
            playSpaChime(780);
            pushToast('☕', `Enjoying complimentary ${drinkName} in the LUXURY SALON ♡ Waiting Lounge ♡`);
          }}
          onApplyMakeup={handleApplyMakeup}
          onCompleteSkincareStep={(stepLabel, allDone) => {
            playSpaChime(allDone ? 960 : 720);
            if (allDone) {
              applyAppearance({ ...appearance, makeup: { ...(appearance.makeup ?? {}), foundationGlow: true } });
              completeCityQuest('q-salon');
              pushToast('✨', 'Completed all 7 Korean Facial Spa steps! Sriya’s glass-skin glow is radiant ♡');
            } else {
              pushToast('💧', `Completed ${stepLabel} ♡`);
            }
          }}
          onApplyNails={handleApplyNails}
          onAdjustBasket={(id, delta) => {
            playSpaChime(delta > 0 ? 740 : 520);
            setBasket((prev) => {
              const next = Math.max(0, Math.min(9, (prev[id] ?? 0) + delta));
              if (next === 0) {
                const copy = { ...prev };
                delete copy[id];
                return copy;
              }
              return { ...prev, [id]: next };
            });
          }}
          onConfirmBoutiqueCheckout={handleConfirmBoutiqueCheckout}
          onClose={() => setModalTab(null)}
        />
      )}
    </div>
  );
};
