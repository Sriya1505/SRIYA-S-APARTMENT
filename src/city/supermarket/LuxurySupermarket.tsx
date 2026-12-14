import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CupSoda,
  MessageCircle,
  Music,
  ShoppingBasket,
  ShoppingCart,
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
import { useKitchen } from '../../kitchen/CookingController';
import { MobileActionControls } from '../../mobile/MobileActionControls';
import { useMobile } from '../../mobile/MobileContext';
import { VirtualJoystick } from '../../mobile/VirtualJoystick';
import { useWorld } from '../../world/WorldContext';
import { useCity } from '../CityContext';
import { useFullViewportWidth } from '../useFullViewportWidth';
import { PixelGroceryArtGroup } from './PixelGroceryArt';
import { SupermarketModalMode, SupermarketModals } from './SupermarketModals';
import {
  JuiceBarDrink,
  SUPERMARKET_DEPARTMENTS,
  SUPERMARKET_PRODUCTS,
  SupermarketDeptSpec,
  SupermarketPersistedState,
  SupermarketReceipt,
  loadSupermarketState,
  saveSupermarketState,
} from './supermarketData';

interface LuxurySupermarketProps {
  onExitToCity: () => void;
}

const WORLD_W = 3200;
const WORLD_H = 900;
const MARKET_BOUNDS = { minX: 60, maxX: WORLD_W - 60, minY: 562, maxY: 852 };

const MARKET_COLLIDERS: RectCollider[] = [
  { id: 'sm-col-checkout', label: 'Marble Checkout Counter', x: 64, y: 492, w: 256, h: 64 },
  { id: 'sm-col-juice', label: 'Organic Juice Bar', x: 2480, y: 696, w: 320, h: 62 },
  ...SUPERMARKET_DEPARTMENTS.map((d) => ({
    id: `sm-col-${d.id}`,
    label: d.title,
    x: d.x + 8,
    y: d.row === 'back' ? 494 : 696,
    w: d.w - 16,
    h: 56,
  })),
];

interface MarketNpc {
  id: string;
  name: string;
  role: string;
  hair: string;
  outfit: string;
  skin: string;
  hasTrolley?: boolean;
  x: number;
  y: number;
  waypoints: { x: number; y: number }[];
  wpIdx: number;
  pause: number;
  greeting: string;
  openMode?: SupermarketModalMode;
  actionLabel?: string;
}

function createMarketNpcs(): MarketNpc[] {
  return [
    {
      id: 'mk-aarav',
      name: 'Aarav',
      role: 'Checkout Cashier',
      hair: '#222431',
      outfit: '#58C482',
      skin: '#E5B493',
      x: 192,
      y: 470,
      waypoints: [{ x: 192, y: 470 }],
      wpIdx: 0,
      pause: 99,
      greeting: 'Welcome to Blossom Fresh Organic Market! Bring your full trolley or basket right here for express barcode checkout ♡',
      openMode: { type: 'checkout' },
      actionLabel: 'Open Marble Checkout Lane',
    },
    {
      id: 'mk-mei',
      name: 'Mei',
      role: 'Organic Juice Barista',
      hair: '#2B2240',
      outfit: '#FF9FCB',
      skin: '#FAE1CE',
      x: 2640,
      y: 678,
      waypoints: [{ x: 2640, y: 678 }],
      wpIdx: 0,
      pause: 99,
      greeting: 'Pressing fresh Valencia orange, chilled watermelon & Alphonso mango smoothies right now!',
      openMode: { type: 'juicebar' },
      actionLabel: 'Order at Organic Juice Bar',
    },
    {
      id: 'mk-maya',
      name: 'Maya',
      role: 'Organic Shopper',
      hair: '#4D3226',
      outfit: '#FFD4E7',
      skin: '#F5D2BA',
      hasTrolley: true,
      x: 560,
      y: 626,
      waypoints: [
        { x: 480, y: 618 },
        { x: 1120, y: 624 },
        { x: 320, y: 622 },
      ],
      wpIdx: 0,
      pause: 3,
      greeting: 'The fresh strawberries and warm Parisian croissants smell divine today! I weighed mine on the produce scale.',
    },
    {
      id: 'mk-lucas',
      name: 'Lucas',
      role: 'Home Chef',
      hair: '#3E2723',
      outfit: '#A8D8FF',
      skin: '#F2C6A8',
      hasTrolley: true,
      x: 1620,
      y: 628,
      waypoints: [
        { x: 1480, y: 620 },
        { x: 2120, y: 626 },
        { x: 1760, y: 622 },
      ],
      wpIdx: 0,
      pause: 3.5,
      greeting: 'Stocking Kashmiri saffron, pure ghee, aged cheddar & fresh basil for dinner tonight!',
    },
    {
      id: 'mk-riya',
      name: 'Riya',
      role: 'Family Shopper',
      hair: '#36263A',
      outfit: '#CDBBFF',
      skin: '#F6D3BC',
      hasTrolley: true,
      x: 345,
      y: 632,
      waypoints: [
        { x: 345, y: 632 },
        { x: 780, y: 624 },
      ],
      wpIdx: 0,
      pause: 4,
      greeting: 'Everything I buy here delivers straight into my apartment fridge & pantry — so convenient!',
    },
  ];
}

export const LuxurySupermarket: React.FC<LuxurySupermarketProps> = ({ onExitToCity }) => {
  const { activePanel, setActivePanel, pushToast } = useApartment();
  const { appearance } = useCharacterState();
  const { addGroceryToKitchen } = useKitchen();
  const { setCarryingShoppingBags, collectCityItem, completeCityQuest } = useCity();
  const { logWorldActivity } = useWorld();
  const { shouldShowTouchControls, settings: mobileSettings } = useMobile();

  const [state, setState] = useState<SupermarketPersistedState>(() => loadSupermarketState());
  const [basket, setBasket] = useState<Record<string, number>>({}); // Strictly EMPTY on start!
  const [modalMode, setModalMode] = useState<SupermarketModalMode | null>(null);
  const [activeNpc, setActiveNpc] = useState<MarketNpc | null>(null);

  // Separate Music & Sound Effects controls
  const [musicOn, setMusicOn] = useState(false);
  const [sfxOn, setSfxOn] = useState(true);
  const musicCtxRef = useRef<AudioContext | null>(null);

  const playBeep = useCallback(
    (freq = 880) => {
      if (!sfxOn) return;
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.045, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.17);
        window.setTimeout(() => ctx.close().catch(() => {}), 260);
      } catch {
        // ignore audio errors
      }
    },
    [sfxOn]
  );

  useEffect(() => {
    if (!musicOn) {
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
    const notes = [392.0, 493.88, 587.33, 783.99, 659.25, 587.33];
    let idx = 0;
    const id = window.setInterval(() => {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = notes[idx % notes.length];
      idx++;
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.018, ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0006, ctx.currentTime + 1.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.15);
    }, 1200);
    return () => {
      window.clearInterval(id);
      ctx.close().catch(() => {});
      musicCtxRef.current = null;
    };
  }, [musicOn]);

  const commitState = useCallback(
    (updater: (prev: SupermarketPersistedState) => SupermarketPersistedState) => {
      setState((prev) => {
        const next = updater(prev);
        saveSupermarketState(next);
        return next;
      });
    },
    []
  );

  // Player Movement, Animation, Camera & NPCs
  const [playerX, setPlayerX] = useState(500);
  const [playerY, setPlayerY] = useState(808);
  const [facing, setFacing] = useState<CharacterDirection>('back');
  const [anim, setAnim] = useState<CharacterAnimState>('IDLE');
  const [frame, setFrame] = useState(0);
  const [blinking, setBlinking] = useState(false);
  const [transientAnim, setTransientAnim] = useState<CharacterAnimState | null>(null);
  const [npcs, setNpcs] = useState<MarketNpc[]>(() => createMarketNpcs());

  const posRef = useRef({ x: 500, y: 808 });
  const targetRef = useRef<{ x: number; y: number } | null>(null);
  const keysRef = useRef<Set<NormalizedMoveKey>>(new Set());
  const shiftRef = useRef(false);
  const joyRef = useRef({ x: 0, y: 0 });
  const animCtrlRef = useRef(new CharacterAnimationController());

  const basketEntries = useMemo(
    () =>
      Object.entries(basket)
        .filter(([, q]) => q > 0)
        .map(([id, qty]) => ({ product: SUPERMARKET_PRODUCTS.find((p) => p.id === id)!, qty }))
        .filter((e) => Boolean(e.product)),
    [basket]
  );
  const basketCount = basketEntries.reduce((s, e) => s + e.qty, 0);

  const stations = useMemo(
    () => [
      {
        id: 'checkout-counter',
        label: `Marble Checkout Counter (${basketCount} free items)`,
        x: 192,
        y: 580,
        radius: 140,
        onActivate: () => setModalMode({ type: 'checkout' }),
      },
      {
        id: 'organic-juice-bar',
        label: 'Organic Fresh Juice & Smoothie Bar (6 Fresh Drinks)',
        x: 2640,
        y: 676,
        radius: 145,
        onActivate: () => setModalMode({ type: 'juicebar' }),
      },
      ...SUPERMARKET_DEPARTMENTS.map((d) => ({
        id: `dept-${d.id}`,
        label: `Browse ${d.title}`,
        x: d.x + d.w / 2,
        y: d.row === 'back' ? 580 : 676,
        radius: 122,
        onActivate: () => setModalMode({ type: 'aisle', deptId: d.id }),
      })),
    ],
    [basketCount]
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
      if (e.key === 'Escape') {
        setModalMode(null);
        setActiveNpc(null);
        return;
      }
      if (modalMode !== null) return;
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
  }, [modalMode, nearestStation]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (modalMode === null) {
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
        const mv = computeCharacterMovement({ vx, vy, running: shiftRef.current, customSpeed: WALK_SPEED_WORLD * 1.1 }, dt);
        if (mv.moving) {
          const res = resolveCharacterCollision(
            posRef.current.x,
            posRef.current.y,
            mv.dx,
            mv.dy,
            MARKET_BOUNDS,
            MARKET_COLLIDERS,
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
            if (d < 8) return { ...n, wpIdx: (n.wpIdx + 1) % n.waypoints.length, pause: 3 };
            const sp = 58 * dt;
            return { ...n, x: n.x + (dx / d) * sp, y: n.y + (dy / d) * sp };
          })
        );
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [modalMode, transientAnim]);

  const handleAdjustBasket = (productId: string, delta: number) => {
    playBeep(delta > 0 ? 740 : 520);
    setBasket((prev) => {
      const next = Math.max(0, Math.min(12, (prev[productId] ?? 0) + delta));
      if (next === 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: next };
    });
  };

  const handleConfirmCheckout = useCallback((): SupermarketReceipt | null => {
    if (basketEntries.length === 0) return null;
    playBeep(1040);
    const receiptNo = `BF-${String(Math.floor(10000 + Math.random() * 89999))}`;
    const summary = basketEntries.map((e) => `${e.qty}× ${e.product.name}`).join(', ');
    const rec: SupermarketReceipt = {
      id: `sr-${Date.now()}`,
      receiptNo,
      dateISO: new Date().toISOString(),
      summary,
      itemCount: basketCount,
      totalCoins: 0,
      balanceAfter: 0,
    };

    basketEntries.forEach(({ product, qty }) => {
      addGroceryToKitchen(product.kitchenIngredientId, qty);
      collectCityItem(`${product.name} ×${qty}`, 'Blossom Fresh Organic Market');
    });

    commitState((prev) => ({
      ...prev,
      totalItemsBought: prev.totalItemsBought + basketCount,
      purchaseHistory: [rec, ...prev.purchaseHistory],
    }));

    setBasket({});
    setCarryingShoppingBags(true);
    completeCityQuest('q-grocery');
    logWorldActivity(`Stocked ${basketCount} FREE organic groceries at Blossom Fresh Market (${receiptNo}) 🛒`);
    pushToast('🧾', `Packed ${basketCount} FREE organic groceries straight into Sriya’s Apartment Fridge & Pantry ♡`);
    return rec;
  }, [
    basketEntries,
    basketCount,
    playBeep,
    addGroceryToKitchen,
    collectCityItem,
    commitState,
    setCarryingShoppingBags,
    completeCityQuest,
    logWorldActivity,
    pushToast,
  ]);

  const handleOrderJuice = (drink: JuiceBarDrink): boolean => {
    playBeep(920);
    const receiptNo = `BF-${String(Math.floor(10000 + Math.random() * 89999))}`;
    commitState((prev) => {
      const rec: SupermarketReceipt = {
        id: `sr-${Date.now()}`,
        receiptNo,
        dateISO: new Date().toISOString(),
        summary: `Organic Juice Bar: ${drink.name} (FREE)`,
        itemCount: 1,
        totalCoins: 0,
        balanceAfter: 0,
      };
      return {
        ...prev,
        drinksEnjoyed: prev.drinksEnjoyed + 1,
        purchaseHistory: [rec, ...prev.purchaseHistory],
      };
    });
    setModalMode(null);
    setTransientAnim('DRINKING');
    window.setTimeout(() => setTransientAnim((c) => (c === 'DRINKING' ? null : c)), 2400);
    pushToast('🍹', `Sipping freshly pressed ${drink.name} (FREE)! Refreshing & delicious ♡`);
    return true;
  };

  const viewportW = useFullViewportWidth(WORLD_H, WORLD_W);
  const cameraX = Math.max(0, Math.min(WORLD_W - viewportW, playerX - viewportW * 0.5));

  const renderDepartmentAisle = (d: SupermarketDeptSpec) => {
    const isBack = d.row === 'back';
    const y = isBack ? 216 : 676;
    const h = isBack ? 336 : 92;
    const deptItems = SUPERMARKET_PRODUCTS.filter((p) => p.deptId === d.id);

    return (
      <g key={d.id} className="cursor-pointer" onClick={() => setModalMode({ type: 'aisle', deptId: d.id })}>
        {/* Pastel Baby-Blue Shelving Unit with Soft Pink Section Header ABOVE Products */}
        <rect
          x={d.x}
          y={y}
          width={d.w}
          height={h}
          rx={isBack ? 16 : 14}
          fill={d.displayStyle === 'wood-produce' ? '#FFF8EE' : '#EBF6FF'}
          stroke="#A8D8FF"
          strokeWidth="3.2"
        />
        {/* Soft Pink Section Header Banner cleanly above products */}
        <rect x={d.x + 10} y={y + 8} width={d.w - 20} height="26" rx="8" fill="#FF85B8" stroke="#FFFDF9" strokeWidth="1.4" />
        <text
          x={d.x + d.w / 2}
          y={y + 25}
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="'Silkscreen', monospace"
          fontSize="7.4"
        >
          {d.shortLabel} · FREE
        </text>
        {isBack ? (
          <>
            {/* Two Spacious Illuminated Shelves Displaying ACTUAL Recognizable Pixel-Art Products! */}
            {[y + 52, y + 184].map((sy, rIdx) => {
              const rowProds = deptItems.slice(rIdx * 3, rIdx * 3 + 3);
              const displayRow = rowProds.length > 0 ? rowProds : deptItems.slice(0, 3);
              return (
                <g key={sy}>
                  {/* Baby-blue / warm oak shelf ledge */}
                  <rect
                    x={d.x + 14}
                    y={sy + 94}
                    width={d.w - 28}
                    height="10"
                    rx="4"
                    fill={d.displayStyle === 'wood-produce' ? '#DFBA88' : '#A8D8FF'}
                    stroke="#7EB6E8"
                    strokeWidth="1.2"
                  />
                  {displayRow.map((prod, cIdx) => {
                    const count = displayRow.length;
                    const px =
                      count === 1
                        ? d.x + d.w / 2
                        : d.x + 56 + (cIdx * (d.w - 112)) / Math.max(1, count - 1);
                    const inBasket = (basket[prod.id] ?? 0) > 0;
                    return (
                      <g
                        key={`${prod.id}-${rIdx}-${cIdx}`}
                        onClick={(ev) => {
                          ev.stopPropagation();
                          handleAdjustBasket(prod.id, 1);
                          pushToast('🛒', `Added ${prod.name} (FREE) to your ${state.carrierMode} ♡`);
                        }}
                      >
                        <rect
                          x={px - 36}
                          y={sy + 2}
                          width="72"
                          height="90"
                          rx="10"
                          fill={inBasket ? '#EDFFF4' : '#FFFDF9'}
                          stroke={inBasket ? '#58C482' : '#D4E9FC'}
                          strokeWidth={inBasket ? 2.4 : 1.4}
                        />
                        <g transform={`translate(${px - 28}, ${sy + 8}) scale(1.4)`}>
                          <PixelGroceryArtGroup kind={prod.sprite} color={prod.colorHex} />
                        </g>
                        <text
                          x={px}
                          y={sy + 78}
                          textAnchor="middle"
                          fill="#263052"
                          fontFamily="'Silkscreen', monospace"
                          fontSize="5.4"
                        >
                          {prod.name.split(' ')[0].slice(0, 10).toUpperCase()}
                        </text>
                        <text
                          x={px}
                          y={sy + 88}
                          textAnchor="middle"
                          fill="#46A86E"
                          fontFamily="'Silkscreen', monospace"
                          fontSize="5"
                        >
                          FREE
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </>
        ) : (
          /* Foreground Specialty Boutique Island Displaying Recognizable Products */
          <g>
            {deptItems.slice(0, 3).map((prod, i, arr) => {
              const px =
                arr.length === 1
                  ? d.x + d.w / 2
                  : d.x + 48 + (i * (d.w - 96)) / Math.max(1, arr.length - 1);
              return (
                <g
                  key={prod.id}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    handleAdjustBasket(prod.id, 1);
                    pushToast('🛒', `Added ${prod.name} (FREE) to your ${state.carrierMode} ♡`);
                  }}
                >
                  <rect x={px - 26} y={y + 38} width="52" height="48" rx="8" fill="#FFFDF9" stroke="#D4E9FC" strokeWidth="1.2" />
                  <g transform={`translate(${px - 20}, ${y + 40}) scale(1.05)`}>
                    <PixelGroceryArtGroup kind={prod.sprite} color={prod.colorHex} />
                  </g>
                </g>
              );
            })}
          </g>
        )}
      </g>
    );
  };

  const depthEntities = [
    ...npcs.map((n) => ({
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
          {n.hasTrolley && (
            <g transform="translate(22, -26)">
              <rect x="0" y="0" width="28" height="18" rx="4" fill="#FFFDF9" fillOpacity="0.7" stroke="#DFC088" strokeWidth="2" />
              <circle cx="8" cy="6" r="5" fill="#FF6FAD" />
              <circle cx="18" cy="6" r="5" fill="#58C482" />
              <circle cx="6" cy="22" r="3" fill="#263052" />
              <circle cx="22" cy="22" r="3" fill="#263052" />
            </g>
          )}
          <rect x={-30} y={-98} width={60} height={15} rx={6} fill="#FFFDF9" stroke="#DFC088" strokeWidth="1.2" />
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
        <g key="player-sriya">
          <CharacterSpriteSvg
            x={playerX}
            y={playerY}
            appearance={appearance}
            animState={anim}
            direction={facing}
            frame={frame}
            blinking={blinking}
            scale={3}
          />
          {/* Live Visual Shopping Trolley / Handheld Basket showing picked groceries! */}
          <g transform={`translate(${playerX + (facing === 'left' ? -56 : 26)}, ${playerY - 34})`}>
            {state.carrierMode === 'trolley' ? (
              <>
                <rect x="0" y="0" width="34" height="22" rx="5" fill="#FFFDF9" fillOpacity="0.82" stroke="#DFC088" strokeWidth="2.4" />
                <line x1="0" y1="7" x2="34" y2="7" stroke="#DFC088" strokeWidth="1.4" />
                <line x1="0" y1="14" x2="34" y2="14" stroke="#DFC088" strokeWidth="1.4" />
                <circle cx="7" cy="26" r="3.5" fill="#263052" />
                <circle cx="27" cy="26" r="3.5" fill="#263052" />
              </>
            ) : (
              <>
                <rect x="4" y="6" width="26" height="16" rx="5" fill="#FFD4E7" stroke="#DFC088" strokeWidth="2" />
                <path d="M 9 6 Q 17 -6 25 6" fill="none" stroke="#263052" strokeWidth="2" />
              </>
            )}
            {basketEntries.slice(0, 3).map((e, i) => (
              <g key={e.product.id} transform={`translate(${2 + i * 10}, ${state.carrierMode === 'trolley' ? -6 : -4}) scale(0.42)`}>
                <PixelGroceryArtGroup kind={e.product.sprite} color={e.product.colorHex} />
              </g>
            ))}
          </g>
        </g>
      ),
    },
  ].sort((a, b) => a.y - b.y);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#F7FFF9] select-none text-[#263052]">
      {/* Luxury Organic Supermarket HUD */}
      <div className="fixed top-2.5 left-2.5 right-2.5 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 bg-[#FFFDF9]/95 backdrop-blur-md px-3 py-1.5 rounded-2xl border-2 border-[#DFC088] shadow-lg">
          <button type="button" onClick={onExitToCity} className="px-2.5 py-1.5 rounded-xl bg-[#263052] text-white font-pixel text-[9px] flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> CITY
          </button>
          <div>
            <p className="font-pixel text-[10px] leading-tight">🌿 BLOSSOM FRESH ORGANIC MARKET</p>
            <p className="text-[10px] text-[#5B6488] leading-tight">
              100% Free Luxury Organic Market · 14 Stocked Aisles · Fresh Juice Bar ♡
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-[#FFFDF9]/95 backdrop-blur-md px-2.5 py-1.5 rounded-2xl border-2 border-[#DFC088] shadow-lg">
          <button
            type="button"
            onClick={() =>
              commitState((p) => ({ ...p, carrierMode: p.carrierMode === 'trolley' ? 'basket' : 'trolley' }))
            }
            className="px-2.5 py-1.5 rounded-xl bg-[#FFF6EB] border border-[#DFC088] text-[#8E6524] font-pixel text-[8px] flex items-center gap-1"
          >
            {state.carrierMode === 'trolley' ? <ShoppingCart className="w-3.5 h-3.5" /> : <ShoppingBasket className="w-3.5 h-3.5" />}
            {state.carrierMode === 'trolley' ? 'Trolley' : 'Basket'}
          </button>
          <button type="button" onClick={() => setModalMode({ type: 'aisle', deptId: 'produce' })} className="px-2.5 py-1.5 rounded-xl bg-[#58C482] text-white font-pixel text-[8px]">
            🥬 Aisles (14)
          </button>
          <button type="button" onClick={() => setModalMode({ type: 'juicebar' })} className="px-2.5 py-1.5 rounded-xl bg-[#FF85B8] text-white font-pixel text-[8px] flex items-center gap-1">
            <CupSoda className="w-3.5 h-3.5" /> Juice Bar
          </button>
          <button type="button" onClick={() => setModalMode({ type: 'checkout' })} className="px-2.5 py-1.5 rounded-xl bg-[#263052] text-white font-pixel text-[8px]">
            🧾 Checkout ({basketCount})
          </button>
          {/* Separate Music & Sound FX Controls */}
          <button
            type="button"
            onClick={() => setMusicOn((v) => !v)}
            title="Toggle Supermarket Instrumental Music"
            className={`p-1.5 rounded-xl border ${musicOn ? 'bg-[#FFF0F7] border-[#FF6FAD] text-[#E8669E]' : 'bg-white border-[#E4EDE7] text-[#7A82A3]'}`}
          >
            <Music className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setSfxOn((v) => !v)}
            title="Toggle Checkout & Trolley Sound Effects"
            className={`p-1.5 rounded-xl border ${sfxOn ? 'bg-[#EDFFF4] border-[#58C482] text-[#3B9762]' : 'bg-white border-[#E4EDE7] text-[#7A82A3]'}`}
          >
            {sfxOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Panoramic Organic Luxury Supermarket SVG (nearest-neighbor pixel-crisp, zero cropping) */}
      <svg viewBox={`${cameraX} 0 ${viewportW} ${WORLD_H}`} preserveAspectRatio="xMidYMid slice" className="w-full h-full block pixel-crisp">
        <defs>
          <pattern id="marketMarble" width="96" height="96" patternUnits="userSpaceOnUse">
            <rect width="96" height="96" fill="#FFFDF9" />
            <rect width="48" height="48" fill="#F4FBF6" opacity="0.72" />
            <rect x="48" y="48" width="48" height="48" fill="#FFF6FA" opacity="0.65" />
            <path d="M 8 20 Q 42 32 86 14" stroke="#E8DEC8" strokeWidth="1" fill="none" opacity="0.55" />
          </pattern>
        </defs>

        {/* Sage-Cream Luxury Wall & Champagne Trim */}
        <rect x="0" y="0" width={WORLD_W} height="558" fill="#F5FBF6" />
        <rect x="0" y="0" width={WORLD_W} height="22" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2.5" />
        <rect x="0" y="544" width={WORLD_W} height="14" fill="#FFFDF9" stroke="#DFC088" strokeWidth="2.5" />

        {/* Warm Pendant Lamps & Hanging Indoor Plants */}
        {[260, 620, 980, 1340, 1700, 2060, 2420, 2780].map((lx, i) => (
          <g key={lx}>
            <line x1={lx} y1="22" x2={lx} y2="74" stroke="#DFC088" strokeWidth="2.5" />
            {i % 2 === 0 ? (
              <g>
                <path d={`M ${lx - 24} 90 Q ${lx} 66 ${lx + 24} 90 Z`} fill="#FFF4E0" stroke="#DFC088" strokeWidth="2" />
                <circle cx={lx} cy="94" r="24" fill="#FFE8A3" opacity="0.16" />
              </g>
            ) : (
              <g>
                <ellipse cx={lx} cy="84" rx="26" ry="14" fill="#58C482" stroke="#263052" strokeWidth="1.4" />
                <circle cx={lx - 10} cy="82" r="5" fill="#FFB3D9" />
                <circle cx={lx + 10} cy="86" r="5" fill="#FFFDF9" />
              </g>
            )}
          </g>
        ))}

        {/* Boutique Store Header Crest */}
        <rect x="1340" y="58" width="520" height="58" rx="18" fill="#FFFDF9" stroke="#DFC088" strokeWidth="3.5" />
        <text x="1600" y="86" textAnchor="middle" fill="#263052" fontFamily="'Silkscreen', monospace" fontSize="13">
          🌿 BLOSSOM FRESH SUPERMARKET 🌿
        </text>
        <text x="1600" y="104" textAnchor="middle" fill="#46A86E" fontFamily="'Silkscreen', monospace" fontSize="7.5">
          ORGANIC PRODUCE · ARTISAN BAKERY · FRESH JUICE BAR ♡
        </text>

        {/* Cream & Ivory Marble Floor */}
        <rect
          x="0"
          y="558"
          width={WORLD_W}
          height={WORLD_H - 558}
          fill="url(#marketMarble)"
          style={{ cursor: 'pointer' }}
          onClick={(e) => {
            const svg = e.currentTarget.ownerSVGElement;
            if (!svg) return;
            const r = svg.getBoundingClientRect();
            const wx = cameraX + ((e.clientX - r.left) / r.width) * viewportW;
            const wy = ((e.clientY - r.top) / r.height) * WORLD_H;
            targetRef.current = {
              x: Math.max(MARKET_BOUNDS.minX, Math.min(MARKET_BOUNDS.maxX, wx)),
              y: Math.max(MARKET_BOUNDS.minY, Math.min(MARKET_BOUNDS.maxY, wy)),
            };
          }}
        />

        {/* Premium Marble Checkout Counter (Far Left) */}
        <g className="cursor-pointer" onClick={() => setModalMode({ type: 'checkout' })}>
          <rect x="64" y="454" width="256" height="102" rx="14" fill="#FFFDF9" stroke="#DFC088" strokeWidth="3.5" />
          <rect x="82" y="470" width="220" height="24" rx="7" fill="#58C482" />
          <text x="192" y="486" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="7.5">
            🧾 MARBLE CHECKOUT LANE
          </text>
          {/* Conveyor Belt, Digital Screen & Grocery Bags */}
          <rect x="82" y="506" width="110" height="28" rx="6" fill="#263052" />
          <rect x="206" y="502" width="44" height="30" rx="5" fill="#A8D8FF" stroke="#263052" strokeWidth="1.5" />
          <rect x="262" y="504" width="32" height="32" rx="5" fill="#FFD4E7" stroke="#DFC088" strokeWidth="1.5" />
        </g>

        {/* Large Glass Entrance Doors (Far Right Back Wall) */}
        <g>
          <rect x="2960" y="256" width="190" height="296" rx="14" fill="#E6F5FF" stroke="#DFC088" strokeWidth="4" />
          <line x1="3055" y1="256" x2="3055" y2="552" stroke="#DFC088" strokeWidth="3" />
          <text x="3055" y="294" textAnchor="middle" fill="#3D729E" fontFamily="'Silkscreen', monospace" fontSize="8">
            GLASS ENTRANCE
          </text>
        </g>

        {/* Back-Wall Grocery Aisles (8 Departments) */}
        {SUPERMARKET_DEPARTMENTS.filter((d) => d.row === 'back').map(renderDepartmentAisle)}

        {/* Depth-Sorted Sriya (with visual trolley/basket!) + Supermarket NPCs */}
        {depthEntities.map((d) => d.render())}

        {/* Foreground Specialty Boutique Islands (6 Departments) */}
        {SUPERMARKET_DEPARTMENTS.filter((d) => d.row === 'island').map(renderDepartmentAisle)}

        {/* Dedicated Organic Fresh Juice & Smoothie Bar (Right Foreground) */}
        <g className="cursor-pointer" onClick={() => setModalMode({ type: 'juicebar' })}>
          <rect x="2480" y="680" width="320" height="84" rx="18" fill="#FFF4F8" stroke="#FF85B8" strokeWidth="3.5" />
          <rect x="2500" y="690" width="280" height="22" rx="7" fill="#FF6FAD" />
          <text x="2640" y="705" textAnchor="middle" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="7.5">
            🍹 ORGANIC FRESH JUICE &amp; SMOOTHIE BAR · FREE
          </text>
          {['#FFA94D', '#FF6B8B', '#FFC43D', '#FF9FCB', '#FFF0B3', '#FF8A65'].map((hex, i) => (
            <g key={hex} transform={`translate(${2502 + i * 48}, 714) scale(1.12)`}>
              <PixelGroceryArtGroup kind="juice" color={hex} />
            </g>
          ))}
        </g>
      </svg>

      {/* Proximity Action Prompt */}
      {modalMode === null && !activeNpc && nearestStation && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30">
          <button
            type="button"
            onClick={nearestStation.onActivate}
            className="px-4 py-2 rounded-2xl bg-[#FFFDF9]/95 border-2 border-[#DFC088] shadow-xl flex items-center gap-2"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#58C482] shrink-0" />
            <span className="text-xs font-bold">{nearestStation.label}</span>
          </button>
        </div>
      )}

      {/* Clean NPC Dialogue Card */}
      {activeNpc && modalMode === null && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[92vw] max-w-md rounded-3xl bg-[#FFFDF9] border-2 border-[#DFC088] shadow-2xl p-4">
          <div className="flex items-center justify-between">
            <p className="font-pixel text-[10px] flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-[#58C482]" /> {activeNpc.name.toUpperCase()} · {activeNpc.role}
            </p>
            <button type="button" onClick={() => setActiveNpc(null)} className="p-1 rounded-lg bg-[#EDFFF4]"><X className="w-3.5 h-3.5" /></button>
          </div>
          <p className="text-xs mt-2">“{activeNpc.greeting}”</p>
          {activeNpc.openMode && activeNpc.actionLabel && (
            <button
              type="button"
              onClick={() => {
                const m = activeNpc.openMode!;
                setActiveNpc(null);
                setModalMode(m);
              }}
              className="mt-3 w-full py-2 rounded-xl bg-[#58C482] text-white font-pixel text-[9px]"
            >
              {activeNpc.actionLabel} →
            </button>
          )}
        </div>
      )}

      {/* Mobile Touch Controls */}
      {shouldShowTouchControls && modalMode === null && (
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
              onAction={() => setModalMode({ type: 'aisle', deptId: 'produce' })}
              onRunChange={(r) => { shiftRef.current = r; }}
              onOpenPhone={() => setActivePanel(activePanel === 'iphone' ? null : 'iphone')}
              onOpenInventory={() => setModalMode({ type: 'checkout' })}
            />
          </div>
        </div>
      )}

      {/* Supermarket Modals (Aisles, Marble Checkout with Barcode Scanner, Organic Juice Bar) */}
      {modalMode && (
        <SupermarketModals
          mode={modalMode}
          state={state}
          basket={basket}
          onSwitchDept={(deptId) => setModalMode({ type: 'aisle', deptId })}
          onAdjustBasket={handleAdjustBasket}
          onRemoveFromBasket={(id) =>
            setBasket((p) => {
              const copy = { ...p };
              delete copy[id];
              return copy;
            })
          }
          onConfirmCheckout={handleConfirmCheckout}
          onOrderJuice={handleOrderJuice}
          onOpenCheckout={() => setModalMode({ type: 'checkout' })}
          onClose={() => setModalMode(null)}
        />
      )}
    </div>
  );
};
